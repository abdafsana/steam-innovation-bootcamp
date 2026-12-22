/* ---------- 1. Mobile menu ---------- */
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", isOpen);
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* ---------- 2. Cube movement ---------- */
const cube = document.querySelector(".hero-cube");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (cube && !reduceMotion) {
  const moveCube = (time) => {
    const seconds = time / 1000;

    const sideways = 45 + seconds * 30;               // keeps turning
   const upDown = 65 + Math.sin(seconds * 0.6) * 12; // small tilt, always shows 3 sides

    cube.cameraOrbit = `${sideways}deg ${upDown}deg auto`;
    requestAnimationFrame(moveCube);
  };

  requestAnimationFrame(moveCube);
}
// let the floating card icons glide back home instead of jumping
document.querySelectorAll('.about-card').forEach((card) => {
  const icon = card.querySelector('.about-card-icon');
  if (!icon) return;

  card.addEventListener('mouseenter', () => {
    icon.style.translate = '';
    icon.style.rotate = '';
    icon.style.animation = '';
  });

  card.addEventListener('mouseleave', () => {
    const { translate, rotate } = getComputedStyle(icon); // where it is right now
    icon.style.animation = 'none';
    icon.style.translate = translate;
    icon.style.rotate = rotate;
    icon.offsetWidth; // apply that position before easing back
    icon.style.translate = '';
    icon.style.rotate = '';
  });
});

/* ---------- 4. Infosessions from data/infosessions.json ---------- */
const infoBox = document.querySelector("[data-infosessions]");

// keeps text from the JSON as plain text, never as HTML
const safe = (text = "") =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const sessionCard = (s) => `
  <article class="info-card">
    <div class="info-date">
      <span class="info-day">${safe(s.day)}</span>
      <span class="info-month">${safe(s.month)}</span>
    </div>
    <div>
      <span class="info-status">${safe(s.status)}</span>
      <h3 class="info-school">${safe(s.school)}</h3>
      <p class="info-place">${safe(s.place)} · ${safe(s.time)}</p>
    </div>
  </article>`;

const onlineCard = (o) => `
  <article class="info-online">
    <p class="info-online-label">${safe(o.label)}</p>
    <div class="info-online-details">
      <p>Meeting ID: ${safe(o.meetingId)}</p>
      <p>Parol: ${safe(o.password)}</p>
    </div>
    <a class="btn-zoom" href="${safe(o.link)}" target="_blank" rel="noopener">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/>
      </svg>
      Zoom ilə qoşul
    </a>
  </article>`;

// cards drift slowly to the right forever; visitors can grab and drag them either way
const startSlider = (slider, track) => {
  const speed = 25;        // pixels per second while drifting
  let pos = 0;             // how far the track is moved
  let push = 0;            // extra speed left over after a drag, fades out
  let dragging = false;
  let lastX = 0;
  let lastTime = performance.now();

  // the cards are listed twice, so when one copy has passed the other fills in
  const loopWidth = () => (track.scrollWidth + 22) / 2; // + one gap between the two copies

  const wrap = () => {
    const w = loopWidth();
    if (pos > 0) pos -= w;
    if (pos < -w) pos += w;
  };

  const tick = (now) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!dragging) {
      pos += (reduceMotion ? 0 : speed * dt) + push * dt;
      push *= Math.pow(0.04, dt); // a gentle glide after letting go
    }

    wrap();
    track.style.transform = `translateX(${pos}px)`;
    requestAnimationFrame(tick);
  };

  // start with the second copy in view so there are cards on the left too
  pos = -loopWidth();

  slider.addEventListener("pointerdown", (e) => {
    dragging = true;
    push = 0;
    lastX = e.clientX;
    slider.classList.add("is-dragging");
    slider.setPointerCapture(e.pointerId);
  });

  slider.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const moved = e.clientX - lastX;
    lastX = e.clientX;
    pos += moved;
    push = moved * 60; // remember the hand speed for the glide
  });

  const release = () => {
    if (!dragging) return;
    dragging = false;
    push = Math.max(-1500, Math.min(1500, push));
    slider.classList.remove("is-dragging");
  };

  slider.addEventListener("pointerup", release);
  slider.addEventListener("pointercancel", release);

  requestAnimationFrame(tick);
};

if (infoBox) {
  fetch("data/infosessions.json")
    .then((response) => response.json())
    .then((data) => {
      const sessions = data.sessions || [];
      if (!sessions.length && !data.online) {
        infoBox.innerHTML = '<p class="info-empty">Tezliklə yeni infosessiyalar əlavə olunacaq.</p>';
        return;
      }

      // one row of cards, repeated so it is wide enough to loop without gaps
      const row = sessions.map((s) => sessionCard(s)).join("");
      const copies = Math.max(1, Math.ceil(1600 / (sessions.length * 352 || 1)));
      const half = row.repeat(copies);
      const track = half + half.replace(/<article /g, '<article aria-hidden="true" ');

      infoBox.innerHTML = `
        <div class="info-layout">
          <div class="info-slider">
            <div class="info-track">${track}</div>
          </div>
          ${data.online ? onlineCard(data.online) : ""}
        </div>`;

      if (sessions.length) {
        startSlider(infoBox.querySelector(".info-slider"), infoBox.querySelector(".info-track"));
      }
    })
    .catch(() => {
      infoBox.innerHTML = '<p class="info-empty">İnfosessiyaları yükləmək mümkün olmadı.</p>';
    });
}
