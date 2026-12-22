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
