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