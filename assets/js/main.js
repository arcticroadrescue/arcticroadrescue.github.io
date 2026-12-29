/* ============================================================================
   STEAM-LINK EN CONTACTADRES: ALLEEN DIT HOEF JE IN TE VULLEN

   Plak je Steam-link tussen de aanhalingstekens. Voorbeeld:
   const STEAM_URL = "https://store.steampowered.com/app/1234567/";

   Leeg    = elke Steam-knop toont de melding "Steam page coming soon".
   Ingevuld = elke Steam-knop op de hele website gaat naar jouw Steam-pagina.
   ============================================================================ */
const STEAM_URL = "";

/* JE CONTACTADRES: plak hier je e-mailadres voor vragen van bezoekers.
   Het komt dan vanzelf op alle pagina's te staan, ook in de privacyverklaring. */
const CONTACT_EMAIL = "ytwiipywork@outlook.com";
/* ===================== hieronder hoef je niets te veranderen ================ */

(() => {
  "use strict";
  const all = (q, from = document) => [...from.querySelectorAll(q)];
  const one = (q, from = document) => from.querySelector(q);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const thrifty = navigator.connection && navigator.connection.saveData;

  // ---- Steam
  const steam = /^https:\/\/(store\.steampowered\.com|s\.team)\//.test(STEAM_URL.trim()) ? STEAM_URL.trim() : "";
  const soon = one(".soon");
  for (const a of all("[data-steam]")) {
    if (steam) { a.href = steam; a.rel = "noopener"; continue; }
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", (e) => { if (soon && soon.showModal) { e.preventDefault(); soon.showModal(); } });
  }
  for (const d of all("dialog")) d.addEventListener("click", (e) => { if (e.target === d) d.close(); });

  // ---- contactadres
  const mail = CONTACT_EMAIL.trim();
  for (const a of all("[data-mail]")) {
    if (mail) { a.href = "mailto:" + mail; a.textContent = mail; } else if (a.parentElement.tagName === "LI") a.parentElement.hidden = true;
  }

  // ---- balk bovenaan
  const top = one(".top"), hero = one(".hero");
  if (hero) {
    const see = () => top.classList.toggle("solid", scrollY > hero.offsetHeight - 110);
    addEventListener("scroll", see, { passive: true }); see();
  }

  // ---- films: laden en spelen alleen als ze in beeld zijn
  const start = (v) => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
  const seen = new IntersectionObserver((list) => {
    for (const { target: v, isIntersecting: yes } of list) if (!v.dataset.held) yes ? start(v) : v.pause();
  }, { rootMargin: "120px" });
  for (const v of all("video[data-src]")) {
    const b = one("button", v.parentElement);
    const show = () => { if (b) { b.setAttribute("aria-pressed", String(!!v.dataset.held)); b.setAttribute("aria-label", v.dataset.held ? b.dataset.play : b.dataset.stop); } };
    if (calm || thrifty) v.dataset.held = "1";
    if (b) { b.hidden = false; b.addEventListener("click", () => {
      if (v.dataset.held) { delete v.dataset.held; start(v); } else { v.dataset.held = "1"; v.pause(); }
      show();
    }); }
    show(); seen.observe(v);
  }

  // ---- de kabel: hoe verder je leest, hoe verder hij afrolt
  const line = one(".line");
  if (line) {
    const hook = one(".hook", line), path = one(".rope path", line), meter = one(".meter", line), words = meter.dataset.words;
    let tick = false;
    const draw = () => {
      tick = false;
      const r = line.getBoundingClientRect(), tall = r.height - 70;
      const k = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / tall)), y = k * tall;
      hook.style.transform = `translateY(${y}px)`;
      meter.style.transform = `translateY(${y}px)`;
      meter.textContent = words.replace("#", Math.round(k * 30));
      const w = one(".cable", line).clientWidth / 2;
      path.setAttribute("d", `M${w} 0V${Math.max(0, y + 3)}`);
    };
    const ask = () => { if (!tick) { tick = true; requestAnimationFrame(draw); } };
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); draw();
  }

  // ---- wagens
  const tabs = all("[role=tab]");
  const pick = (t, focus) => {
    for (const x of tabs) {
      const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
    }
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(t));
    t.addEventListener("keydown", (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n !== undefined) { e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length], true); }
    });
  });

  // ---- foto's groot
  const look = one(".look"), shots = all(".strip a");
  if (look && look.showModal) {
    let at = 0; const big = one("img", look), says = one("p", look);
    const show = (i) => { at = (i + shots.length) % shots.length; big.src = shots[at].href; big.alt = one("img", shots[at]).alt; says.textContent = big.alt; };
    shots.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); show(i); look.showModal(); }));
    one("[data-next]", look).addEventListener("click", () => show(at + 1));
    one("[data-back]", look).addEventListener("click", () => show(at - 1));
    look.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
  }

  // ---- schuif zelf: een stuk weg van bovenaf, met een blad dat sneeuw echt verplaatst
  const box = one(".plough");
  if (box) plough(box);

  function plough(box) {
    const cv = one("canvas", box), cx = cv.getContext("2d"), out = one(".count output"), again = one(".count button"), say = one(".count p");
    const H = 132, small = document.createElement("canvas"), sx = small.getContext("2d");
    let W = 0, snow, road, pic, tr = { x: 0, y: 0, a: 0 }, aim = null, held = false, live = false, best = 0, load = 0;
    const noise = (x, y) => { const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return n - Math.floor(n); };
    const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
      return (noise(i, j) * (1 - a) + noise(i + 1, j) * a) * (1 - b) + (noise(i, j + 1) * (1 - a) + noise(i + 1, j + 1) * a) * b; };
    const lo = Math.round(H * 0.22), hi = Math.round(H * 0.78);

    function lay() {
      W = Math.max(150, Math.round(H * box.clientWidth / cv.clientHeight));
      small.width = W; small.height = H; pic = sx.createImageData(W, H);
      cv.width = Math.round(box.clientWidth * Math.min(2, devicePixelRatio || 1)); cv.height = Math.round(cv.clientHeight * Math.min(2, devicePixelRatio || 1));
      snow = new Float32Array(W * H); road = new Uint8ClampedArray(W * H * 3);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, on = y > lo && y < hi, g = noise(x, y) * 14 + soft(x / 9, y / 9) * 12;
        snow[i] = 1 + soft(x / 15, y / 15) * 0.35 + soft(x / 4, y / 4) * 0.1 + Math.min(1, Math.max(0, lo - y, y - hi) / 9) * (0.5 + soft(x / 22, y / 11) * 0.9);
        let c = on ? [52 + g, 56 + g, 62 + g] : [104 + g, 99 + g, 90 + g];
        const mid = Math.abs(y - H / 2) < 1.1 && x % 26 < 15, rim = Math.abs(y - lo - 3) < 0.8 || Math.abs(y - hi + 3) < 0.8;
        if (mid) c = [222, 168, 34]; else if (rim) c = [206, 210, 212];
        road.set(c, i * 3);
      }
      tr = { x: 16, y: H / 2, a: 0 }; aim = null; best = 0; load = 0; again.hidden = true; say.textContent = say.dataset.how; out.textContent = out.dataset.words.replace("#", 0); paint();
    }

    const add = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) snow[y * W + x] = Math.min(3.4, snow[y * W + x] + v); };

    function shove(dx, dy, far) {
      const n = Math.max(1, Math.ceil(far)), cs = Math.cos(tr.a), sn = Math.sin(tr.a), half = 16;
      for (let s = 0; s < n; s++) {
        tr.x += dx / n; tr.y += dy / n; let took = 0;
        for (let k = -half; k <= half; k += 0.7) {                       // het blad staat schuin: de sneeuw loopt naar rechts weg
          const fx = 15 - k * 0.32;
          for (let d = -2; d <= 1.2; d += 0.8) {
            const x = Math.round(tr.x + cs * (fx + d) - sn * k), y = Math.round(tr.y + sn * (fx + d) + cs * k);
            if (x < 0 || x >= W || y < 0 || y >= H) continue;
            const i = y * W + x, left = 0.03 + noise(x, y) * 0.05, off = snow[i] - left;
            if (off > 0) { snow[i] = left; took += off; }
          }
        }
        load = load * 0.8 + took;
        const give = load * 0.2, m = 9;
        for (let q = 0; q < m; q++) { const k = half + 1.5 + noise(q + tr.x * 7, s + tr.y) * 7, f = 9 + noise(q, tr.x * 3 + s) * 5 - k * 0.3; add(tr.x + cs * f - sn * k, tr.y + sn * f + cs * k, give / m); }
      }
      for (let r = 0; r < 2; r++) for (let y = Math.max(1, Math.floor(tr.y - 34)); y < Math.min(H - 1, tr.y + 34); y++) for (let x = Math.max(1, Math.floor(tr.x - 34)); x < Math.min(W - 1, tr.x + 34); x++) {
        const i = y * W + x;                                               // te steil: het zakt uit
        for (const j of [i - 1, i + 1, i - W, i + W]) { const t = snow[i] - snow[j] - 0.62; if (t > 0) { snow[i] -= t * 0.22; snow[j] += t * 0.22; } }
      }
    }

    function paint() {
      const p = pic.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, h = snow[i], a = snow[x ? i - 1 : i], b = snow[y ? i - W : i];
        let l = 0.86 + ((h - a) * 0.75 + (h - b) * 0.55) * 0.42; l = l < 0.42 ? 0.42 : l > 1.05 ? 1.05 : l;
        const k = Math.min(1, Math.max(0, (h - 0.05) / 0.3)), o = i * 4, q = i * 3, sh = Math.min(1, Math.max(0.55, 1 + (h - a) * 0.4));
        p[o] = road[q] * sh * (1 - k) + (118 + 130 * l * l) * k; p[o + 1] = road[q + 1] * sh * (1 - k) + (146 + 104 * l * l) * k; p[o + 2] = road[q + 2] * sh * (1 - k) + (184 + 69 * l * l) * k; p[o + 3] = 255;
      }
      sx.putImageData(pic, 0, 0); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high"; cx.drawImage(small, 0, 0, cv.width, cv.height); tractor();
    }

    function tractor() {
      const z = cv.height / H; cx.save(); cx.translate(tr.x * z, tr.y * z); cx.rotate(tr.a); cx.scale(z, z);
      const r = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
      cx.fillStyle = "rgba(10,28,52,.35)"; cx.fillRect(-14, -5, 27, 15);
      r("#10161c", -13, -9.5, 11, 4.6); r("#10161c", -13, 4.9, 11, 4.6); r("#10161c", 3, -8, 7.5, 3.4); r("#10161c", 3, 4.6, 7.5, 3.4);
      r("#1c5960", -12, -5, 24, 10); r("#2b7680", 1, -3.6, 10.5, 7.2); r("#0e2a35", -10.5, -5.6, 11, 11.2); r("#cfe0ec", -9.4, -4.5, 8.6, 9);
      r("#f6a01b", -10, -5.2, 1.8, 1.8); r("#f6a01b", -10, 3.4, 1.8, 1.8);
      cx.fillStyle = "#d9421c"; cx.beginPath(); cx.moveTo(18.5, -16); cx.lineTo(21, -16); cx.lineTo(11, 16); cx.lineTo(8.5, 16); cx.closePath(); cx.fill(); r("#7d2a16", 11, -1, 4, 2); cx.restore();
    }

    function score() {
      let c = 0, n = 0; for (let y = lo + 6; y < hi - 6; y += 2) for (let x = 3; x < W - 3; x += 2) { n++; if (snow[y * W + x] < 0.16) c++; }
      best = Math.max(best, Math.round(c / n * 100)); out.textContent = out.dataset.words.replace("#", best);
      if (best >= 80 && again.hidden) { again.hidden = false; say.textContent = say.dataset.done; }
    }

    let turn = 0;
    function run() {
      if (aim) {
        const dx = aim.x - tr.x, dy = aim.y - tr.y, far = Math.hypot(dx, dy);
        if (far > 3) {
          const want = Math.atan2(dy, dx); let d = want - tr.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          tr.a += Math.max(-0.11, Math.min(0.11, d)); const go = Math.min(3.1, far * 0.16) * Math.max(0.25, Math.cos(d));
          shove(Math.cos(tr.a) * go, Math.sin(tr.a) * go, go * 1.3); tr.x = Math.max(4, Math.min(W - 4, tr.x)); tr.y = Math.max(8, Math.min(H - 8, tr.y)); paint(); if (++turn % 12 === 0) score();
        } else if (!held) { aim = null; score(); }
      }
      live = !!aim; if (live) requestAnimationFrame(run);
    }
    const go = (x, y) => { aim = { x: Math.max(6, Math.min(W - 6, x)), y: Math.max(8, Math.min(H - 8, y)) }; if (!live) { live = true; requestAnimationFrame(run); } };
    const spot = (e) => { const r = cv.getBoundingClientRect(); go((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); };
    cv.addEventListener("pointerdown", (e) => { held = true; box.classList.add("busy"); try { cv.setPointerCapture(e.pointerId); } catch (_) {} spot(e); });
    cv.addEventListener("pointermove", (e) => { if (held) spot(e); });
    for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { held = false; box.classList.remove("busy"); });
    box.addEventListener("keydown", (e) => {
      const m = { ArrowRight: [26, 0], ArrowLeft: [-26, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]; if (m) { e.preventDefault(); go(tr.x + m[0], tr.y + m[1]); }
    });
    again.addEventListener("click", lay);
    let old = 0; addEventListener("resize", () => { if (Math.abs(innerWidth - old) > 40) { old = innerWidth; lay(); } }); old = innerWidth; lay();
  }
})();
