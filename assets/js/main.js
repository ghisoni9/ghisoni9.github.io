/* =========================================================
   Nicola Principi — personal site scripts
   ========================================================= */

/* ---- SETTINGS ------------------------------------------------
   ORCID_ID: put your ORCID iD here (e.g. "0000-0002-1825-0097")
   to load your publication list automatically from ORCID.
   Leave empty "" to use the hand-written list in index.html. */
const ORCID_ID = "";
const ORCID_MAX = 15; // how many papers to show from ORCID
/* -------------------------------------------------------------- */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

/* ---------- Theme picker: Space, Music, AC Milan (remembers choice) ---------- */
const THEMES = ["space", "music", "milan"];
const OLD_THEMES = { dark: "space", light: "music" }; // choices saved by the old day/night toggle
const themeBtns = [...document.querySelectorAll("[data-theme-choice]")];
let onThemeChange = () => {};   // set by the music button below
function setTheme(t, save = true) {
  t = OLD_THEMES[t] || t;
  if (!THEMES.includes(t)) t = "space";
  root.dataset.theme = t;
  if (t === "milan") document.querySelectorAll(".milan-photos img[data-src]").forEach(i => { i.src = i.dataset.src; i.removeAttribute("data-src"); });
  themeBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.themeChoice === t)));
  if (save) try { localStorage.setItem("theme", t); } catch (e) {}
  onThemeChange(t);
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
setTheme(savedTheme || "space", false);
themeBtns.forEach(b => b.addEventListener("click", () => setTheme(b.dataset.themeChoice)));

/* ---------- Music button: one track per theme ----------
   Put a track's path here to show the button in that theme; leave "" to hide it. */
const TRACKS = {
  space: { src: "assets/audio/space.mp3", name: "Star Wars, Throne Room & Finale" },
  music: { src: "assets/audio/music.mp3", name: "Tchaikovsky, Violin Concerto" },
  milan: { src: "assets/audio/milan.mp3", name: "La Curva Sud" },
};
(function music() {
  const btn = document.getElementById("audio-btn");
  if (!btn) return;
  const player = new Audio();
  player.loop = true; player.preload = "none"; player.volume = 0.6;
  let want = false;   // did the visitor ask for music?
  const track = () => TRACKS[root.dataset.theme] || {};
  function ui() {
    const playing = !player.paused;
    const name = track().name || "music";
    btn.hidden = !track().src;
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", (playing ? "Pause " : "Play ") + name);
    btn.title = (playing ? "Pause " : "Play ") + name;
  }
  function play() {
    const t = track();
    if (!t.src) { player.pause(); return ui(); }
    if (!player.src.endsWith(t.src)) player.src = t.src;
    player.play().catch(() => { want = false; ui(); });
  }
  btn.addEventListener("click", () => {
    want = player.paused;
    want ? play() : player.pause();
  });
  player.addEventListener("play", ui);
  player.addEventListener("pause", ui);
  // Switching theme while music plays switches to that theme's track.
  onThemeChange = () => { if (want) play(); else ui(); };
  ui();
})();

/* ---------- Animated background: stars, music, or rossoneri stripes ---------- */
(function sky() {
  const c = document.getElementById("sky");
  const ctx = c.getContext("2d");
  let w, h, dpr, stars = [], notes = [], shooters = [];
  let mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0;
  const GLYPHS = ["♪", "♫", "♩", "♬"];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.width = innerWidth * dpr;
    h = c.height = innerHeight * dpr;
    const n = Math.round((innerWidth * innerHeight) / 2600);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.9 + 0.1,               // depth → size + parallax
      p: Math.random() * Math.PI * 2,             // twinkle phase
      hue: Math.random() < 0.15 ? 30 : Math.random() < 0.3 ? 220 : 0,
    }));
    const m = Math.round((innerWidth * innerHeight) / 40000);
    notes = Array.from({ length: m }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.7 + 0.3,
      p: Math.random() * Math.PI * 2,
      g: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      rot: (Math.random() - 0.5) * 0.6,
      sp: 0.15 + Math.random() * 0.3,
    }));
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("mousemove", e => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); });
  addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });

  const wrap = (v, m) => ((v % m) + m) % m;

  function drawSpace(t) {
    for (const s of stars) {
      const tw = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(t * 0.0015 * s.z + s.p);
      const x = s.x - mx * 40 * s.z * dpr;
      const y = wrap(s.y - my * 40 * s.z * dpr - scrollY * 0.15 * s.z * dpr, h);
      const a = 0.9 * tw * s.z;
      ctx.fillStyle = s.hue ? `hsla(${s.hue}, 90%, 75%, ${a})` : `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(x, y, s.z * 1.4 * dpr, 0, 6.283); ctx.fill();
    }
    // shooting stars
    if (!reduceMotion && Math.random() < 0.004) {
      shooters.push({ x: Math.random() * w, y: Math.random() * h * 0.5, vx: (6 + Math.random() * 6) * dpr, vy: (2 + Math.random() * 3) * dpr, life: 1 });
    }
    shooters = shooters.filter(s => s.life > 0);
    for (const s of shooters) {
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
      g.addColorStop(0, `rgba(255,220,170,${s.life})`);
      g.addColorStop(1, "rgba(255,220,170,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12); ctx.stroke();
      s.x += s.vx; s.y += s.vy; s.life -= 0.02;
    }
  }

  function drawMusic(t) {
    const tt = reduceMotion ? 0 : t;
    // faint, gently waving music staves (5 lines each)
    const gap = 9 * dpr, span = h + 160 * dpr;
    ctx.strokeStyle = "rgba(60,35,20,0.08)"; ctx.lineWidth = dpr;
    for (let k = 0; k < 4; k++) {
      const base = wrap(k * span / 4 - scrollY * 0.08 * dpr - my * 20 * dpr, span) - 80 * dpr;
      for (let l = 0; l < 5; l++) {
        ctx.beginPath();
        for (let x = 0; x <= w + 20 * dpr; x += 20 * dpr) {
          const y = base + l * gap + Math.sin(x * 0.003 / dpr + tt * 0.0004 + k) * 8 * dpr;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    }
    // floating notes drifting upwards
    const span2 = h + 100 * dpr;
    for (const n of notes) {
      if (!reduceMotion) { n.y -= n.sp * dpr; if (n.y < -50 * dpr) { n.y += span2; n.x = Math.random() * w; } }
      const x = n.x - mx * 30 * n.z * dpr + Math.sin(tt * 0.0006 + n.p) * 10 * dpr;
      const y = wrap(n.y - my * 30 * n.z * dpr - scrollY * 0.12 * n.z * dpr, span2) - 50 * dpr;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(n.rot + Math.sin(tt * 0.0008 + n.p) * 0.08);
      ctx.font = `${(16 + 22 * n.z) * dpr}px Georgia, "Times New Roman", serif`;
      ctx.fillStyle = n.z > 0.75 ? `rgba(142,31,44,${0.16 * n.z})` : `rgba(60,35,20,${0.18 * n.z})`;
      ctx.fillText(n.g, 0, 0);
      ctx.restore();
    }
  }

  function drawMilan(t) {
    // wide vertical red stripes, like the jersey
    const band = Math.max(60, innerWidth / 12) * dpr;
    const off = wrap(-mx * 25 * dpr, band * 2);
    ctx.fillStyle = "rgba(227,16,28,0.15)";
    for (let x = off - band * 2; x < w + band; x += band * 2) ctx.fillRect(x, 0, band, h);
    // dark fade at the bottom so the text stays easy to read
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(10,10,10,0)"); g.addColorStop(1, "rgba(10,10,10,0.55)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // white flashes, like camera flashes in the stands
    for (let i = 0; i < stars.length; i += 4) {
      const s = stars[i];
      const tw = reduceMotion ? 0.5 : Math.max(0, Math.sin(t * 0.002 * s.z + s.p)) ** 6;
      if (tw < 0.02) continue;
      const x = s.x - mx * 40 * s.z * dpr;
      const y = wrap(s.y - my * 40 * s.z * dpr - scrollY * 0.15 * s.z * dpr, h);
      ctx.fillStyle = `rgba(255,255,255,${0.85 * tw * s.z})`;
      ctx.beginPath(); ctx.arc(x, y, s.z * 1.6 * dpr, 0, 6.283); ctx.fill();
    }
  }

  function frame(t) {
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    ctx.clearRect(0, 0, w, h);
    const theme = root.dataset.theme;
    if (theme === "music") drawMusic(t);
    else if (theme === "milan") drawMilan(t);
    else drawSpace(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ---------- Hero "telescope coordinates" follow the mouse ---------- */
(function coords() {
  const el = document.getElementById("coords");
  if (!el) return;
  const pad = n => String(Math.floor(n)).padStart(2, "0");
  addEventListener("mousemove", e => {
    const ra = (e.clientX / innerWidth) * 24;               // hours
    const dec = 90 - (e.clientY / innerHeight) * 180;       // degrees
    const raM = (ra % 1) * 60, raS = (raM % 1) * 60;
    const d = Math.abs(dec), dM = (d % 1) * 60, dS = (dM % 1) * 60;
    el.textContent = `RA ${pad(ra)}h ${pad(raM)}m ${pad(raS)}s · Dec ${dec >= 0 ? "+" : "−"}${pad(d)}° ${pad(dM)}′ ${pad(dS)}″`;
  });
})();

/* ---------- Nav: scrolled state, active link, mobile menu ---------- */
const nav = document.querySelector(".nav");
const burger = document.querySelector(".nav__burger");
addEventListener("scroll", () => nav.classList.toggle("is-scrolled", scrollY > 40), { passive: true });
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", open);
});
document.querySelectorAll(".nav__links a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", false);
}));

const links = [...document.querySelectorAll(".nav__links a")];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* ---------- Card glow follows cursor ---------- */
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("mousemove", e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

/* ---------- Publication filter ---------- */
const filterBar = document.querySelector(".pubs__filter");
if (filterBar) filterBar.addEventListener("click", e => {
  const btn = e.target.closest("button"); if (!btn) return;
  filterBar.querySelectorAll("button").forEach(b => b.classList.toggle("is-active", b === btn));
  const f = btn.dataset.filter;
  document.querySelectorAll("#pubs li").forEach(li => li.classList.toggle("is-hidden", f !== "all" && li.dataset.type !== f));
});

/* ---------- Optional: load publications from ORCID ---------- */
async function loadOrcid() {
  if (!ORCID_ID) return;
  const status = document.getElementById("orcid-status");
  status.textContent = "Loading from ORCID…";
  try {
    const res = await fetch(`https://pub.orcid.org/v3.0/${ORCID_ID}/works`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    const works = data.group.map(g => g["work-summary"][0]).map(w => {
      const ids = (w["external-ids"]?.["external-id"]) || [];
      const doi = ids.find(i => i["external-id-type"] === "doi");
      const arxiv = ids.find(i => i["external-id-type"] === "arxiv");
      return {
        title: w.title?.title?.value || "Untitled",
        year: w["publication-date"]?.year?.value || "",
        venue: w["journal-title"]?.value || "",
        url: doi ? `https://doi.org/${doi["external-id-value"]}` : arxiv ? `https://arxiv.org/abs/${arxiv["external-id-value"].replace(/^arXiv:/i, "")}` : (w.url?.value || "#"),
        arxiv: arxiv ? arxiv["external-id-value"] : "",
      };
    }).sort((a, b) => (b.year || 0) - (a.year || 0)).slice(0, ORCID_MAX);

    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    document.getElementById("pubs").insertAdjacentHTML("afterbegin", works.map(w => `
      <li data-type="all">
        <span class="pubs__year mono">${esc(w.year)}</span>
        <div>
          <a class="pubs__title" href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title)}</a>
          <p class="pubs__venue mono">${esc(w.venue)}${w.arxiv ? " · " + esc(w.arxiv) : ""}</p>
        </div>
      </li>`).join("")); // papers go above the theses
    if (filterBar) filterBar.style.display = "none";
    status.textContent = "(auto-loaded from ORCID)";
  } catch (err) {
    status.textContent = "";
    console.warn("ORCID load failed, keeping the static list.", err);
  }
}
loadOrcid();

/* ---------- "More" icons: show description on hover or click ---------- */
(function hobbies() {
  const items = [...document.querySelectorAll(".hobby")];
  const close = keep => items.forEach(h => {
    if (h === keep) return;
    h.classList.remove("is-open");
    h.querySelector(".hobby__icon").setAttribute("aria-expanded", "false");
  });
  items.forEach(h => {
    const btn = h.querySelector(".hobby__icon");
    btn.addEventListener("click", () => {
      const open = !h.classList.contains("is-open");
      close();
      h.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
    h.addEventListener("mouseenter", () => close(h));
  });
  // Reserve room under the icons for the tallest description box.
  const wrap = document.querySelector(".hobbies");
  const fit = () => {
    if (!wrap) return;
    const h = Math.max(0, ...items.map(i => i.querySelector(".hobby__pop").offsetHeight));
    wrap.style.setProperty("--pop-h", h + "px");
  };
  fit();
  addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);
  document.addEventListener("click", e => { if (!e.target.closest(".hobby")) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
