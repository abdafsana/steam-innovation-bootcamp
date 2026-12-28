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

/* ---------- 5. Topic hexagons ---------- */
const topicsGrid = document.querySelector("[data-topics]");

// ---- small helpers for the hexagon click effects ----
const boardPoint = (hex) => {
  const board = hex.closest(".topics-board");
  const b = board.getBoundingClientRect();
  const h = hex.getBoundingClientRect();
  return { board, x: h.left - b.left + h.width / 2, y: h.top - b.top + h.height / 2, w: h.width };
};

// adds a temporary element to the board, animates it, then removes it
const fly = (hex, html, frames, options, extraClass = "") => {
  const { board, x, y } = boardPoint(hex);
  const el = document.createElement("span");
  el.className = `hex-fx ${extraClass}`;
  el.innerHTML = html;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  board.appendChild(el);
  el.animate(frames, { easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards", ...options }).onfinish = () => el.remove();
  return el;
};

const move = (dx, dy, extra = "") => `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) ${extra}`;
const body = (hex) => hex.querySelector(".hex-body");
const hexColor = (hex) => hex.style.getPropertyValue("--c");
const rand = (min, max) => min + Math.random() * (max - min);

// burst of things flying out in a circle
const burst = (hex, items, count, distance, duration = 1200, extraClass = "") => {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + rand(-0.2, 0.2);
    const d = distance * rand(0.7, 1.1);
    fly(hex, items[i % items.length], [
      { transform: move(0, 0, "scale(0) rotate(0deg)"), opacity: 1 },
      { transform: move(Math.cos(angle) * d * 0.75, Math.sin(angle) * d * 0.75, "scale(1) rotate(180deg)"), opacity: 1, offset: 0.6 },
      { transform: move(Math.cos(angle) * d, Math.sin(angle) * d + 25, "scale(0.5) rotate(300deg)"), opacity: 0 },
    ], { duration: duration * rand(0.85, 1.15) }, extraClass);
  }
};

const sparkBits = (colors) => colors.map((c) => `<i class="fx-hex" style="background:${c}"></i>`);

// one unique surprise per hexagon (#01 ... #20)
const hexEffects = [
  // 01 rocket launch
  (hex) => {
    body(hex).animate([{ translate: "0 0" }, { translate: "0 6px" }, { translate: "0 0" }], { duration: 400 });
    fly(hex, "🚀", [
      { transform: move(0, 0, "scale(0.5) rotate(-45deg)"), opacity: 0 },
      { transform: move(0, -20, "scale(1.2) rotate(-45deg)"), opacity: 1, offset: 0.15 },
      { transform: move(60, -260, "scale(1) rotate(-45deg)"), opacity: 0 },
    ], { duration: 1500, easing: "cubic-bezier(0.5, 0, 0.75, 0)" }, "fx-emoji");
    burst(hex, ["💨"], 5, 50, 900, "fx-emoji fx-small");
  },
  // 02 confetti party
  (hex) => burst(hex, sparkBits(["#ffc93c", "#2d9cf0", "#8b5cf6", "#2faa4a", "#e8452c", "#fff"]), 24, 150),
  // 03 shockwave rings
  (hex) => {
    for (let i = 0; i < 3; i++) {
      fly(hex, "", [
        { transform: move(0, 0, "scale(0.3)"), opacity: 0.9 },
        { transform: move(0, 0, "scale(3)"), opacity: 0 },
      ], { duration: 1200, delay: i * 180 }, "fx-ring").style.borderColor = hexColor(hex);
    }
  },
  // 04 jelly wobble
  (hex) => body(hex).animate([
    { scale: "1 1" }, { scale: "1.25 0.75" }, { scale: "0.8 1.2" }, { scale: "1.12 0.9" }, { scale: "0.95 1.05" }, { scale: "1 1" },
  ], { duration: 900, easing: "ease-out" }),
  // 05 rainbow
  (hex) => body(hex).animate([
    { filter: "hue-rotate(0deg) saturate(1)" }, { filter: "hue-rotate(360deg) saturate(2)" }, { filter: "hue-rotate(720deg) saturate(1)" },
  ], { duration: 1600, easing: "ease-in-out" }),
  // 06 falling stars
  (hex) => {
    for (let i = 0; i < 9; i++) {
      const dx = rand(-90, 90);
      fly(hex, "⭐", [
        { transform: move(dx, -160, "scale(0.4) rotate(0deg)"), opacity: 0 },
        { transform: move(dx, -60, "scale(1) rotate(90deg)"), opacity: 1, offset: 0.4 },
        { transform: move(dx * 1.2, 60, "scale(0.6) rotate(200deg)"), opacity: 0 },
      ], { duration: 1400, delay: i * 90, easing: "ease-in" }, "fx-emoji fx-small");
    }
  },
  // 07 ripple through the whole board
  (hex) => {
    const { board, x, y } = boardPoint(hex);
    const b = board.getBoundingClientRect();
    board.querySelectorAll(".hex").forEach((o) => {
      const r = o.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - b.left - x, r.top + r.height / 2 - b.top - y);
      body(o).animate([
        { scale: 1, filter: "brightness(1)" },
        { scale: 1.12, filter: `brightness(1.8) drop-shadow(0 0 10px ${hexColor(hex)})` },
        { scale: 1, filter: "brightness(1)" },
      ], { duration: 700, delay: d * 1.8 });
    });
  },
  // 08 jackpot: the lucky one spins like a slot machine and throws gold
  (hex) => {
    const mark = hex.querySelector(".hex-mark");
    const original = mark.textContent;
    const icons = ["🎲", "💡", "🔬", "🎨", "🤖", "📐", "?!"];
    let i = 0;
    const spin = setInterval(() => {
      mark.textContent = icons[i++ % icons.length];
      if (i > 12) { clearInterval(spin); mark.textContent = original; burst(hex, ["🪙", "✨"], 14, 130, 1300, "fx-emoji fx-small"); }
    }, 80);
  },
  // 09 big bounce
  (hex) => body(hex).animate([
    { translate: "0 0" }, { translate: "0 -50px" }, { translate: "0 0" }, { translate: "0 -22px" }, { translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" },
  ], { duration: 1100, easing: "ease-out" }),
  // 10 idea lightbulb
  (hex) => {
    fly(hex, "💡", [
      { transform: move(0, 0, "scale(0)"), opacity: 0 },
      { transform: move(0, -80, "scale(1.4)"), opacity: 1, offset: 0.4 },
      { transform: move(0, -90, "scale(1.3)"), opacity: 1, offset: 0.8 },
      { transform: move(0, -110, "scale(0.8)"), opacity: 0 },
    ], { duration: 1600 }, "fx-emoji fx-glow");
  },
  // 11 orbiting moons
  (hex) => {
    const { w } = boardPoint(hex);
    for (let i = 0; i < 3; i++) {
      const frames = [];
      for (let s = 0; s <= 24; s++) {
        const a = (s / 24) * Math.PI * 4 + (i * Math.PI * 2) / 3;
        frames.push({ transform: move(Math.cos(a) * w * 0.75, Math.sin(a) * w * 0.45), opacity: s > 20 ? 0 : 1 });
      }
      fly(hex, `<i class="fx-dot" style="background:${["#ffc93c", "#7cc8ff", "#fff"][i]}"></i>`, frames, { duration: 1800, easing: "linear" });
    }
  },
  // 12 locked! shakes and the lock jumps
  (hex) => {
    hex.animate([{ translate: "0 0" }, { translate: "-7px 0" }, { translate: "7px 0" }, { translate: "-5px 0" }, { translate: "5px 0" }, { translate: "0 0" }], { duration: 500 });
    fly(hex, "🔒", [
      { transform: move(0, 0, "scale(0.5)"), opacity: 0 },
      { transform: move(0, -70, "scale(1.3) rotate(-15deg)"), opacity: 1, offset: 0.3 },
      { transform: move(0, -70, "scale(1.3) rotate(15deg)"), opacity: 1, offset: 0.6 },
      { transform: move(0, -90, "scale(1)"), opacity: 0 },
    ], { duration: 1300 }, "fx-emoji");
  },
  // 13 gears turning out
  (hex) => burst(hex, ["⚙️", "🔧", "⚙️"], 6, 110, 1500, "fx-emoji"),
  // 14 colorful fireworks in three places
  (hex) => {
    [[-60, -70], [70, -50], [0, -120]].forEach(([dx, dy], k) => {
      setTimeout(() => {
        const colors = [["#ffc93c", "#fff"], ["#2d9cf0", "#7cc8ff"], ["#e8452c", "#ffc93c"]][k];
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * 2 * i) / 12;
          fly(hex, `<i class="fx-dot" style="background:${colors[i % 2]}"></i>`, [
            { transform: move(dx, dy, "scale(1)"), opacity: 1 },
            { transform: move(dx + Math.cos(a) * 55, dy + Math.sin(a) * 55 + 15, "scale(0.3)"), opacity: 0 },
          ], { duration: 900 });
        }
      }, k * 250);
    });
  },
  // 15 explodes into pieces and puts itself back together
  (hex) => {
    body(hex).animate([{ scale: 1, opacity: 1 }, { scale: 0.2, opacity: 0, offset: 0.25 }, { scale: 0.2, opacity: 0, offset: 0.6 }, { scale: 1.1, opacity: 1, offset: 0.85 }, { scale: 1, opacity: 1 }], { duration: 1400 });
    burst(hex, sparkBits([hexColor(hex)]), 10, 70, 700);
  },
  // 16 heartbeat
  (hex) => {
    body(hex).animate([
      { scale: 1 }, { scale: 1.2 }, { scale: 1 }, { scale: 1.25 }, { scale: 1 }, { scale: 1 },
    ], { duration: 1000, iterations: 2 });
    fly(hex, "💙", [
      { transform: move(0, 0, "scale(0)"), opacity: 0 },
      { transform: move(0, -70, "scale(1.3)"), opacity: 1, offset: 0.4 },
      { transform: move(0, -110, "scale(1)"), opacity: 0 },
    ], { duration: 1500 }, "fx-emoji");
  },
  // 17 magnet: neighbours lean toward it, then spring back
  (hex) => {
    const { board, x, y } = boardPoint(hex);
    const b = board.getBoundingClientRect();
    board.querySelectorAll(".hex").forEach((o) => {
      if (o === hex) return;
      const r = o.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2 - b.left);
      const dy = y - (r.top + r.height / 2 - b.top);
      const d = Math.hypot(dx, dy);
      const pull = Math.max(0, 1 - d / 320) * 22;
      body(o).animate([{ translate: "0 0" }, { translate: `${(dx / d) * pull}px ${(dy / d) * pull}px` }, { translate: "0 0" }],
        { duration: 1100, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
    });
    fly(hex, "🧲", [
      { transform: move(0, 0, "scale(0)"), opacity: 0 },
      { transform: move(0, -70, "scale(1.3)"), opacity: 1, offset: 0.4 },
      { transform: move(0, -80, "scale(0.8)"), opacity: 0 },
    ], { duration: 1300 }, "fx-emoji");
  },
  // 18 letters S-T-E-A-M fly out in a fan
  (hex) => {
    "STEAM".split("").forEach((letter, i) => {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      fly(hex, letter, [
        { transform: move(0, 0, "scale(0)"), opacity: 0 },
        { transform: move(Math.cos(a) * 110, Math.sin(a) * 110, "scale(1.2)"), opacity: 1, offset: 0.5 },
        { transform: move(Math.cos(a) * 125, Math.sin(a) * 125, "scale(1)"), opacity: 1, offset: 0.8 },
        { transform: move(Math.cos(a) * 140, Math.sin(a) * 140, "scale(0.6)"), opacity: 0 },
      ], { duration: 1700, delay: i * 70 }, "fx-letter").style.color = ["#2faa4a", "#2d9cf0", "#e8452c", "#ffc93c", "#8b5cf6"][i];
    });
  },
  // 19 math symbols bubble up
  (hex) => {
    ["+", "−", "×", "÷", "π", "√", "∑"].forEach((sym, i) => {
      const dx = rand(-70, 70);
      fly(hex, sym, [
        { transform: move(0, 0, "scale(0)"), opacity: 0 },
        { transform: move(dx * 0.5, -60, "scale(1.2)"), opacity: 1, offset: 0.35 },
        { transform: move(dx, -150, "scale(0.8) rotate(30deg)"), opacity: 0 },
      ], { duration: 1600, delay: i * 80 }, "fx-letter fx-math");
    });
  },
  // 20 time warp: spins in 3D and leaves glowing copies behind
  (hex) => {
    body(hex).animate([{ transform: "rotateY(0deg) rotateX(0deg)" }, { transform: "rotateY(360deg) rotateX(360deg)" }], { duration: 1200, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    for (let i = 1; i <= 3; i++) {
      fly(hex, `<i class="fx-hex fx-ghost" style="background:${hexColor(hex)}"></i>`, [
        { transform: move(0, 0, "scale(1)"), opacity: 0.6 },
        { transform: move(0, 0, `scale(${1 + i * 0.35})`), opacity: 0 },
      ], { duration: 900, delay: i * 150 });
    }
  },
];

const playEffect = (hex) => {
  if (reduceMotion) return;
  const index = [...hex.closest(".hex-grid").querySelectorAll(".hex")].indexOf(hex);
  (hexEffects[index] || hexEffects[1])(hex);
};

if (topicsGrid) {
  const colors = ["#2faa4a", "#2d9cf0", "#e8452c", "#8b5cf6", "#f6b600"];
  const locked = [3, 12, 17]; // filled with a lock
  const lucky = 8;            // the bright yellow "?!" one
  const lockIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

  // build the 20 hexagons once; layoutRows() below groups them into rows
  let html = "";
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const n = row * 5 + col + 1;
      const num = String(n).padStart(2, "0");
      const color = n === lucky ? "#ffc93c" : colors[(n + row) % colors.length];
      const fx = ((n * 3) % 5) + 1; // which hover style, mixed so neighbours differ
      const classes = ["hex"];
      let mark = "?";
      if (locked.includes(n)) { classes.push("is-filled"); mark = lockIcon; }
      if (n === lucky) { classes.push("is-filled", "is-lucky"); mark = "?!"; }

      html += `
        <button type="button" class="${classes.join(" ")}" style="--c:${color}" data-fx="${fx}" aria-label="Mövzu #${num}: sualı göstər">
          <span class="hex-body">
            <span class="hex-num">#${num}</span>
            <span class="hex-mark">${mark}</span>
          </span>
        </button>`;
    }
  }
  topicsGrid.innerHTML = html;
  const allHexes = [...topicsGrid.querySelectorAll(".hex")];

  // hexagons per row: 5 on desktop, 4 on tablet and phone
  const narrow = window.matchMedia("(max-width: 1100px)");

  function layoutRows() {
    const perRow = narrow.matches ? 4 : 5;
    topicsGrid.textContent = "";
    for (let i = 0; i < allHexes.length; i += perRow) {
      const row = document.createElement("div");
      row.className = "hex-row";
      allHexes.slice(i, i + perRow).forEach((hex) => row.appendChild(hex)); // moving keeps their click handlers
      topicsGrid.appendChild(row);
    }
  }

  layoutRows();
  narrow.addEventListener("change", layoutRows);

  topicsGrid.querySelectorAll(".hex").forEach((hex) => {
    // tilt toward wherever the mouse is on the hexagon
    hex.addEventListener("mousemove", (e) => {
      const box = hex.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      hex.style.setProperty("--tilt-y", `${x * 24}deg`);
      hex.style.setProperty("--tilt-x", `${-y * 24}deg`);
    });

    hex.addEventListener("mouseleave", () => {
      hex.style.removeProperty("--tilt-x");
      hex.style.removeProperty("--tilt-y");
    });

    // click: a talking bubble with a question about the bootcamp
    hex.addEventListener("click", (e) => {
      e.stopPropagation();
      playEffect(hex);
    });
  });
}

// ---------- Smooth scroll for navbar links ----------
// a slow eased glide to the section instead of jumping straight there
(function () {
  const header = document.querySelector('.site-header');

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function glideTo(target) {
    const start = window.scrollY;
    const offset = header ? header.offsetHeight + 10 : 0;
    // measured again on every frame: images loading above the target can move it while gliding
    const endNow = () => target.getBoundingClientRect().top + window.scrollY - offset;
    const duration = Math.min(1400, Math.max(700, Math.abs(endNow() - start) * 0.35));
    let t0 = null;

    if (reduceMotion) { window.scrollTo(0, endNow()); return; }

    function step(now) {
      if (t0 === null) t0 = now;
      const p = Math.min((now - t0) / duration, 1);
      window.scrollTo(0, start + (endNow() - start) * ease(p));
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(() => window.scrollTo(0, endNow()), 300); // final correction after late layout shifts
    }
    requestAnimationFrame(step);
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      if (link.closest("[data-rp-nav]")) return; // rules page tabs: rules.js handles them
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      glideTo(target);
      history.pushState(null, '', id);

      // highlight the clicked link in the navbar and close the mobile menu
      if (link.closest('.nav-links')) {
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('active', a === link));
        const menu = document.querySelector('.nav-menu');
        const toggle = document.querySelector('.nav-toggle');
        if (menu && menu.classList.contains('open')) {
          menu.classList.remove('open');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  // coming from another page (rules.html → index.html#program): glide after load
  // a page reload always starts at the top (Ana səhifə), whatever #section was in the address
  const reloaded = (performance.getEntriesByType('navigation')[0] || {}).type === 'reload';
  if (reloaded) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
    window.addEventListener('load', () => window.scrollTo(0, 0));
  }
  if (!reloaded && location.hash && document.querySelector(location.hash) && !document.querySelector(location.hash).matches(".rp-panel")) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('load', () => {
      window.scrollTo(0, 0);
      setTimeout(() => glideTo(document.querySelector(location.hash)), 150);
    });
  }
})();

/* ---------- Cube click: morphs into a gold star, loops round the hero, bursts like fireworks, then comes home ---------- */
(() => {
  const scenes = document.querySelectorAll(".cube-scene");
  if (!scenes.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GOLDS = ["#ffd152", "#f6b600", "#ffe08a", "#e0a200", "#fff3c4"];
  const PTS = "50,4 62,37 97,38 69,59 79,93 50,73 21,93 31,59 3,38 38,37";
  // front face: bevelled facets (light/dark triangles from the centre) so the star looks carved, not flat
  const tips = PTS.split(" ").map((p) => p.split(",").map(Number));
  const facets = tips.map((p, i) => { const q = tips[(i + 1) % tips.length]; return `<polygon points="50,52 ${p} ${q}" fill="${i % 2 ? "#e0a200" : "#ffd152"}"/>`; }).join("");
  const FRONT = `<svg viewBox="0 0 100 100"><polygon points="${PTS}" fill="#f6b600"/>${facets}<polygon points="${PTS}" fill="none" stroke="#0b2559" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const SIDE = (c) => `<svg viewBox="0 0 100 100"><polygon points="${PTS}" fill="${c}" stroke="#0b2559" stroke-width="4" stroke-linejoin="round"/></svg>`;
  // 9 layers stacked in depth = a thick 3D star; front and back get the bevel
  const STAR = (() => { let h = ""; const n = 9, depth = 18; for (let i = 0; i < n; i++) { const z = depth / 2 - (i * depth) / (n - 1); const face = i === 0 || i === n - 1; h += `<div style="position:absolute;inset:0;transform:translateZ(${z}px)${i === n - 1 ? " rotateY(180deg)" : ""}">${face ? FRONT : SIDE("#c98f00")}</div>`; } return `<div class="cube-star-body">${h}</div>`; })();
  const wait = (anim) => anim.finished.catch(() => { });

  scenes.forEach((scene) => {
    scene.addEventListener("click", async () => {
      if (still || scene.dataset.busy) return;
      scene.dataset.busy = "1";
      const float = scene.querySelector(".cube-float");
      const hero = scene.closest(".hero, .mini-hero, section") || document.body;
      const c = float.getBoundingClientRect();
      const h = hero.getBoundingClientRect();
      const sx = scrollX, sy = scrollY;
      const home = { x: c.left + c.width / 2 + sx, y: c.top + c.height / 2 + sy };
      const size = Math.min(c.width, 170);

      // the star lives on the page (absolute) so it can travel across the whole hero
      const star = document.createElement("div");
      star.className = "cube-star";
      star.innerHTML = STAR;
      Object.assign(star.style, { width: size + "px", height: size + "px", left: home.x - size / 2 + "px", top: home.y - size / 2 + "px" });
      document.body.append(star);

      // 1. morph: cube softly shrinks away while the star fades in small, no bounce toward the viewer
      const out = float.animate([{ scale: 1, rotate: "0deg", opacity: 1 }, { scale: 0.3, rotate: "60deg", opacity: 0 }], { duration: 600, easing: "cubic-bezier(.5,0,.5,1)", fill: "forwards" });
      await wait(star.animate([{ scale: 0.15, opacity: 0, filter: "brightness(2)" }, { scale: 0.42, opacity: 1, filter: "brightness(1)" }], { duration: 600, delay: 250, easing: "cubic-bezier(.25,.8,.35,1)", fill: "forwards" }));
      await wait(out);

      // 2. comet flight: one smooth spline through a few wide waypoints. It sails past the screen edges and back, with no corners
      const cx = h.left + h.width / 2 + sx, cy = h.top + h.height / 2 + sy;
      const W = h.width / 2, H = Math.max(h.height / 2 - size * 0.35, 60);
      const burst = { x: cx, y: cy - H * 0.25 };
      const keys = [
        home,
        { x: cx - W * 0.45, y: cy + H * 0.75 },   // glide down-left
        { x: cx - W - 120,  y: cy + H * 0.1 },    // out past the left edge
        { x: cx - W * 0.6,  y: cy - H * 0.85 },   // back in, along the top
        { x: cx + W * 0.3,  y: cy - H * 0.9 },
        { x: cx + W + 120,  y: cy - H * 0.05 },   // out past the right edge
        { x: cx + W * 0.5,  y: cy + H * 0.85 },   // back in, along the bottom
        { x: cx - W * 0.25, y: cy + H * 0.55 },
        { x: cx - W * 0.3,  y: cy - H * 0.1 },    // wide curve up
        burst
      ];
      // Catmull-Rom spline: passes through every waypoint with smooth, continuous turns
      const path = [];
      const pt = (i) => keys[Math.max(0, Math.min(keys.length - 1, i))];
      for (let i = 0; i < keys.length - 1; i++) {
        const p0 = pt(i - 1), p1 = pt(i), p2 = pt(i + 1), p3 = pt(i + 2);
        for (let j = 0; j < 40; j++) {
          const t = j / 40, t2 = t * t, t3 = t2 * t;
          const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
          path.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
        }
      }
      path.push(burst);
      const lens = [0];
      for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
      const total = lens[lens.length - 1];
      const at = (d) => { let i = 1; while (i < lens.length - 1 && lens[i] < d) i++; const k = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1); return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * k, y: path[i - 1].y + (path[i].y - path[i - 1].y) * k }; };

      star.getAnimations().forEach((a) => a.cancel());
      star.style.scale = "0.42";
      const tail = document.createElement("i");
      tail.className = "comet-tail";
      document.body.append(tail);
      const dur = 4600;
      const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2; // soft sine: eases in and out without sudden speed changes
      let last = { ...home }, lastDot = 0, tAng = null, tLen = 40;
      await new Promise((done) => {
        const t0 = performance.now();
        const step = (now) => {
          const t = Math.min((now - t0) / dur, 1);
          const p = at(ease(t) * total);
          const vx = p.x - last.x, vy = p.y - last.y, speed = Math.hypot(vx, vy);
          star.style.translate = `${p.x - home.x}px ${p.y - home.y}px`;
          star.style.rotate = `${t * 220}deg`; // slow, calm spin in the screen plane
          if (speed > 0.3) {
            let ang = Math.atan2(vy, vx) * 180 / Math.PI;
            if (tAng === null) tAng = ang;
            tAng += ((((ang - tAng) % 360) + 540) % 360 - 180) * 0.18; // tail turns gradually, never snaps
            tLen += (Math.min(40 + speed * 9, 190) - tLen) * 0.1; // faster = longer tail, eased
            Object.assign(tail.style, { left: p.x + "px", top: p.y + "px", width: tLen + "px", rotate: `${tAng + 180}deg`, opacity: Math.min(speed / 4, 1) });
          }
          if (now - lastDot > 28) { lastDot = now; spark(star); }
          last = p;
          t < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      });
      tail.animate([{ opacity: tail.style.opacity }, { opacity: 0, width: "0px" }], { duration: 300, fill: "forwards" }).finished.then(() => tail.remove());

      // 3. fireworks: the comet head flares softly, then golden sparks fly out in rings
      star.animate([{ scale: 0.42, opacity: 1, filter: "brightness(1)" }, { scale: 0.6, opacity: 0, filter: "brightness(2.2)" }], { duration: 320, easing: "ease-out", fill: "forwards" });
      const parts = [];
      for (let ring = 0; ring < 3; ring++) {
        const n = 16 + ring * 6;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + ring * 0.2;
          const d = 90 + ring * 70 + Math.random() * 30;
          parts.push(firework(burst, a, d, ring));
        }
      }
      await Promise.all(parts.map((p) => wait(p.anim)));

      // 4. sparks gather back into the cube's place and the cube returns
      await Promise.all(parts.map((p, i) => wait(p.el.animate(
        [{ translate: p.end, opacity: 0.9, scale: 1 }, { translate: `${home.x - burst.x}px ${home.y - burst.y}px`, opacity: 0, scale: 0.3 }],
        { duration: 900, delay: (i % 12) * 25, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" }))));
      parts.forEach((p) => p.el.remove());
      star.remove();
      out.cancel();
      await wait(float.animate([{ scale: 0.2, rotate: "-90deg", opacity: 0 }, { scale: 1.08, rotate: "0deg", opacity: 1, offset: 0.7 }, { scale: 1, opacity: 1 }], { duration: 750, easing: "cubic-bezier(.3,1.3,.5,1)" }));
      delete scene.dataset.busy;
    });
  });

  // tiny glowing dot left behind the flying star
  function spark(star) {
    const r = star.getBoundingClientRect();
    const d = document.createElement("i");
    d.className = "cube-spark";
    d.style.left = r.left + r.width / 2 + scrollX + "px";
    d.style.top = r.top + r.height / 2 + scrollY + "px";
    d.style.background = GOLDS[(Math.random() * GOLDS.length) | 0];
    document.body.append(d);
    d.animate([{ scale: 1.2, opacity: 0.85 }, { scale: 0.1, opacity: 0, translate: `${(Math.random() - .5) * 10}px ${(Math.random() - .5) * 10}px` }], { duration: 900, easing: "ease-out" }).finished.then(() => d.remove());
  }

  // one firework spark: shoots out, slows and drops a little like gravity
  function firework(o, a, d, ring) {
    const el = document.createElement("i");
    el.className = "cube-spark is-burst";
    el.style.left = o.x + "px";
    el.style.top = o.y + "px";
    el.style.background = GOLDS[(ring + ((Math.random() * 3) | 0)) % GOLDS.length];
    document.body.append(el);
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    const end = `${x}px ${y + 26}px`;
    const anim = el.animate([
      { translate: "0 0", scale: 0.4, opacity: 1 },
      { translate: `${x * 0.85}px ${y * 0.85}px`, scale: 1.2, opacity: 1, offset: 0.45 },
      { translate: end, scale: 1, opacity: 0.9 }
    ], { duration: 1100 + ring * 120, easing: "cubic-bezier(.15,.8,.3,1)", fill: "forwards" });
    return { el, anim, end };
  }
})();
// ===== PROQRAM TABLARI =====
const agendaTabs = document.querySelectorAll('.agenda-tab');
const agendaCards = document.querySelectorAll('.agenda-card');

agendaTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    agendaTabs.forEach((t) => t.classList.remove('is-active'));
    agendaCards.forEach((c) => c.classList.remove('is-active'));

    tab.classList.add('is-active');
    document.getElementById(tab.dataset.tab).classList.add('is-active');
  });
});
/* ---------- Navbar: the blue pill slides to the section being looked at ---------- */
(function () {
  const list = document.querySelector('.nav-links');
  if (!list) return;
  const links = [...list.querySelectorAll('a')];
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  list.prepend(pill);
  list.classList.add('has-pill');

  function movePill() {
    const a = list.querySelector('a.active');
    if (!a || !a.offsetWidth) { pill.style.opacity = '0'; return; }
    pill.style.opacity = '1';
    const r = a.getBoundingClientRect(), p = list.getBoundingClientRect();
    pill.style.width = r.width + 'px';
    pill.style.height = r.height + 'px';
    pill.style.transform = `translate(${r.left - p.left - list.clientLeft}px, ${r.top - p.top - list.clientTop}px)`;
  }

  function setActive(a) {
    if (a && a.classList.contains('active')) return;
    links.forEach(l => l.classList.toggle('active', l === a));
    movePill();
  }

  // links pointing to a section on this page, in page order
  const spy = links
    .map(a => ({ a, el: a.getAttribute('href').startsWith('#') && a.getAttribute('href').length > 1 ? document.querySelector(a.getAttribute('href')) : null }))
    .filter(x => x.el);

  // after a menu click the pill goes straight to that item and stays there while the page glides
  let locked = false, unlockTimer = null;
  const relock = () => { clearTimeout(unlockTimer); unlockTimer = setTimeout(() => { locked = false; onScroll(); }, 250); };
  links.forEach(a => a.addEventListener('click', () => { locked = true; setActive(a); relock(); }));

  let ticking = false;
  function onScroll() {
    if (locked) { relock(); return; }
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (!spy.length) return;
      const line = window.innerHeight * 0.35;
      let cur = spy[0];
      for (const x of spy) if (x.el.getBoundingClientRect().top <= line) cur = x;
      // at the very bottom, the last section counts
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = spy[spy.length - 1];
      setActive(cur.a);
    });
  }

  // clicks from main menu set .active themselves: follow them
  new MutationObserver(movePill).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', movePill);
  // text changes size (AZ ↔ EN, fonts): keep the pill on the item
  if (window.ResizeObserver) { const ro = new ResizeObserver(movePill); links.forEach(l => ro.observe(l)); }
  window.addEventListener('load', () => { movePill(); onScroll(); });
  if (document.fonts) document.fonts.ready.then(movePill);
  movePill(); onScroll();
})();

/* ---------- Email links: ask where to write the email ---------- */
(function () {
  const links = document.querySelectorAll('a[href^="mailto:"]');
  if (!links.length) return;
  const en = () => document.documentElement.lang === 'en';
  const T = (az, e) => (en() ? e : az);
  let box = null;

  function close() { if (box) { box.remove(); box = null; document.removeEventListener('keydown', onKey); } }
  function onKey(e) { if (e.key === 'Escape') close(); }

  function open(addr, mailto) {
    close();
    const to = encodeURIComponent(addr);
    box = document.createElement('div');
    box.className = 'mail-pop';
    box.innerHTML = `
      <div class="mail-pop__card" role="dialog" aria-modal="true" aria-labelledby="mail-pop-title">
        <h3 id="mail-pop-title">${T("E-poçtu hansı tətbiqlə yazmaq istəyirsiniz?", "Which app do you want to write the email with?")}</h3>
        <p class="mail-pop__addr">${addr}</p>
        <div class="mail-pop__list">
          <a class="mail-pop__opt" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${to}">Gmail</a>
          <a class="mail-pop__opt" target="_blank" rel="noopener" href="https://outlook.live.com/mail/0/deeplink/compose?to=${to}">Outlook</a>
          <a class="mail-pop__opt" href="${mailto}">${T("Kompüterdəki poçt proqramı", "Mail app on this device")}</a>
          <button type="button" class="mail-pop__opt mail-pop__copy">${T("Ünvanı kopyala", "Copy address")}</button>
        </div>
        <div class="mail-pop__foot"><button type="button" class="mail-pop__x">${T("Ləğv et", "Cancel")}</button></div>
      </div>`;
    document.body.append(box);
    box.addEventListener('click', (e) => {
      if (e.target === box || e.target.closest('.mail-pop__x')) return close();
      const copy = e.target.closest('.mail-pop__copy');
      if (copy) {
        (navigator.clipboard ? navigator.clipboard.writeText(addr) : Promise.reject()).then(
          () => { copy.textContent = T('Kopyalandı ✓', 'Copied ✓'); },
          () => { copy.textContent = addr; });
        return;
      }
      if (e.target.closest('a.mail-pop__opt')) setTimeout(close, 100);
    });
    document.addEventListener('keydown', onKey);
    box.querySelector('.mail-pop__opt').focus();
  }

  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const href = a.getAttribute('href');
    open(decodeURIComponent(href.slice(7).split('?')[0]), href);
  }));
})();
