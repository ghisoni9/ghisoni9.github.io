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

/* ---------- Theme toggle (remembers choice) ---------- */
const themeBtn = document.getElementById("theme-toggle");
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "☾" : "☀";
  try { localStorage.setItem("theme", t); } catch (e) {}
}
try {
  const saved = localStorage.getItem("theme");
  if (saved) setTheme(saved);
} catch (e) {}
themeBtn.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

/* ---------- Starfield ---------- */
(function sky() {
  const c = document.getElementById("sky");
  const ctx = c.getContext("2d");
  let w, h, dpr, stars = [], shooters = [];
  let mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0;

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
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("mousemove", e => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); });
  addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });

  function frame(t) {
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    ctx.clearRect(0, 0, w, h);
    const light = root.dataset.theme === "light";
    for (const s of stars) {
      const tw = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(t * 0.0015 * s.z + s.p);
      let x = s.x - mx * 40 * s.z * dpr;
      let y = (s.y - my * 40 * s.z * dpr - scrollY * 0.15 * s.z * dpr) % h;
      if (y < 0) y += h;
      const r = s.z * 1.4 * dpr;
      const a = (light ? 0.35 : 0.9) * tw * s.z;
      ctx.fillStyle = s.hue
        ? `hsla(${s.hue}, 90%, ${light ? 40 : 75}%, ${a})`
        : light ? `rgba(30,30,50,${a})` : `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    // shooting stars
    if (!reduceMotion && !light && Math.random() < 0.004) {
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
