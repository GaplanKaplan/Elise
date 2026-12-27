/* =========================================================
   Pour Elise — interactions
   ========================================================= */

/* ---------------------------------------------------------
   ✦ À PERSONNALISER ✦
   --------------------------------------------------------- */

// Le prénom (si tu veux le changer, change-le aussi dans index.html).
const NAME = "Elise";

// Compteur de jours « depuis le… ».
// Mets ta date au format "AAAA-MM-JJ" pour activer le compteur,
// par exemple : "2024-02-14". Laisse null pour le cacher.
const SINCE_DATE = null; // ex. "2024-02-14"

/* --------------------------------------------------------- */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   1. Pétales qui tombent
   ========================================================= */
(function petals() {
  if (prefersReduced) return;
  const layer = document.querySelector(".petals");
  if (!layer) return;

  const shapes = ["🌸", "🌷", "❀", "✿", "🌹"];
  const COUNT = window.innerWidth < 600 ? 10 : 18;

  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.textContent = shapes[Math.floor(Math.random() * shapes.length)];
    const size = 0.7 + Math.random() * 1.1;
    p.style.left = Math.random() * 100 + "vw";
    p.style.fontSize = size + "rem";
    p.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
    p.style.animationDuration = 9 + Math.random() * 10 + "s";
    p.style.animationDelay = -Math.random() * 16 + "s";
    p.style.opacity = 0.5 + Math.random() * 0.5;
    layer.appendChild(p);
  }
})();

/* =========================================================
   2. Petits cœurs qui montent dans le hero
   ========================================================= */
(function heroHearts() {
  if (prefersReduced) return;
  const layer = document.querySelector(".hero-hearts");
  if (!layer) return;

  const hearts = ["♥", "❤", "🤍", "♡"];
  const COUNT = window.innerWidth < 600 ? 8 : 14;

  for (let i = 0; i < COUNT; i++) {
    const h = document.createElement("span");
    h.className = "float-heart";
    h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    h.style.left = Math.random() * 100 + "%";
    h.style.fontSize = 0.7 + Math.random() * 1.3 + "rem";
    h.style.animationDuration = 7 + Math.random() * 7 + "s";
    h.style.animationDelay = -Math.random() * 12 + "s";
    layer.appendChild(h);
  }
})();

/* =========================================================
   3. Apparition des sections au défilement
   ========================================================= */
(function reveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || prefersReduced) {
    items.forEach((el) => el.classList.add("in-view"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );
  items.forEach((el) => io.observe(el));
})();

/* =========================================================
   4. Compteur de jours
   ========================================================= */
(function counter() {
  if (!SINCE_DATE) return;
  const box = document.getElementById("counter");
  const num = document.getElementById("counterNum");
  if (!box || !num) return;

  const start = new Date(SINCE_DATE);
  if (isNaN(start)) return;

  const today = new Date();
  const days = Math.max(0, Math.floor((today - start) / 86400000));

  box.hidden = false;

  // petite animation de comptage
  if (prefersReduced) {
    num.textContent = days.toLocaleString("fr-FR");
    return;
  }
  const duration = 1600;
  const t0 = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    num.textContent = Math.floor(eased * days).toLocaleString("fr-FR");
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* =========================================================
   5. La mélodie « Pour Elise » (Für Elise) — boîte à musique
   ========================================================= */
(function music() {
  const btn = document.getElementById("musicToggle");
  if (!btn) return;

  // Fréquences (Hz)
  const F = {
    E3: 164.81, GS3: 207.65, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    GS4: 415.3, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, DS5: 622.25, E5: 659.25,
    A2: 110.0, E2: 82.41,
  };

  const q = 0.5;   // noire
  const e = 0.25;  // croche

  // Mélodie (thème d'ouverture)
  const melody = [
    ["E5", e], ["DS5", e], ["E5", e], ["DS5", e], ["E5", e],
    ["B4", e], ["D5", e], ["C5", e], ["A4", q],
    ["C4", e], ["E4", e], ["A4", e], ["B4", q],
    ["E4", e], ["GS4", e], ["B4", e], ["C5", q],
    ["E4", e],
    ["E5", e], ["DS5", e], ["E5", e], ["DS5", e], ["E5", e],
    ["B4", e], ["D5", e], ["C5", e], ["A4", q],
    ["C4", e], ["E4", e], ["A4", e], ["B4", q],
    ["E4", e], ["C5", e], ["B4", e], ["A4", q],
  ];

  let ctx = null;
  let playing = false;
  let loopTimer = null;
  let masterGain = null;

  function noteOn(freq, start, dur) {
    // deux oscillateurs pour un timbre « boîte à musique »
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sine";
    osc2.type = "triangle";
    osc.frequency.value = freq;
    osc2.frequency.value = freq * 2;

    const peak = 0.33;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.7);

    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    osc2.connect(g2).connect(g);
    osc.connect(g).connect(masterGain);

    osc.start(start);
    osc2.start(start);
    osc.stop(start + dur * 1.9);
    osc2.stop(start + dur * 1.9);
  }

  function schedule() {
    let t = ctx.currentTime + 0.1;
    melody.forEach(([n, d]) => {
      noteOn(F[n], t, d);
      t += d;
    });
    const total = t - ctx.currentTime;
    // boucle après une petite pause
    loopTimer = setTimeout(() => {
      if (playing) schedule();
    }, (total + 1.2) * 1000);
  }

  function start() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.9;
    masterGain.connect(ctx.destination);
    playing = true;
    schedule();
    btn.classList.add("playing");
    btn.setAttribute("aria-pressed", "true");
  }

  function stop() {
    playing = false;
    clearTimeout(loopTimer);
    if (ctx) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.1);
      setTimeout(() => { if (ctx) { ctx.close(); ctx = null; } }, 400);
    }
    btn.classList.remove("playing");
    btn.setAttribute("aria-pressed", "false");
  }

  btn.addEventListener("click", () => {
    if (playing) stop();
    else start();
  });

  // on arrête si l'onglet passe en arrière-plan
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) stop();
  });
})();

/* =========================================================
   6. Bouton cœur : explosion + message secret
   ========================================================= */
(function surprise() {
  const btn = document.getElementById("heartButton");
  const modal = document.getElementById("modal");
  const close = document.getElementById("modalClose");
  if (!btn || !modal) return;

  const hearts = ["❤", "💛", "💕", "🤍", "✦", "🌸"];

  function burst(x, y) {
    if (prefersReduced) return;
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      s.className = "burst-heart";
      s.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      s.style.left = x + "px";
      s.style.top = y + "px";
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 180;
      s.style.setProperty("--bx", Math.cos(angle) * dist + "px");
      s.style.setProperty("--by", Math.sin(angle) * dist - 40 + "px");
      s.style.fontSize = 0.9 + Math.random() * 1.4 + "rem";
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1500);
    }
  }

  function openModal() {
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("show"));
  }
  function closeModal() {
    modal.classList.remove("show");
    setTimeout(() => (modal.hidden = true), 400);
  }

  btn.addEventListener("click", () => {
    const r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(openModal, 450);
  });

  close.addEventListener("click", closeModal);
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) closeModal();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !modal.hidden) closeModal();
  });
})();

/* =========================================================
   7. Petite traînée de cœurs qui suit la souris
   ========================================================= */
(function cursorTrail() {
  if (prefersReduced || window.matchMedia("(pointer: coarse)").matches) return;

  const hearts = ["♥", "❤", "🤍"];
  let last = 0;

  window.addEventListener("mousemove", (ev) => {
    const now = Date.now();
    if (now - last < 90) return; // throttle
    last = now;

    const h = document.createElement("span");
    h.className = "cursor-heart";
    h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    h.style.left = ev.clientX + "px";
    h.style.top = ev.clientY + "px";
    h.style.color = Math.random() > 0.5 ? "#d7708a" : "#e7c07a";
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1000);
  });
})();

/* petit clin d'œil dans la console 💛 */
console.log("%c💛 Pour " + NAME + " 💛", "color:#d7708a;font-size:20px;font-family:cursive;");
