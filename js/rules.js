// Rules page: show one panel at a time, picked by the sidebar, the pager or the #hash
(function () {
  const panels = [...document.querySelectorAll('.rp-panel')];
  if (!panels.length) return;

  const links = [...document.querySelectorAll('[data-rp-nav] a')];
  const prev = document.querySelector('[data-rp-prev]');
  const next = document.querySelector('[data-rp-next]');
  const count = document.querySelector('[data-rp-count]');
  let current = 0;
  document.documentElement.style.overflowAnchor = 'none'; // panel height changes must not shift the page

  function show(i, scroll) {
    current = Math.max(0, Math.min(panels.length - 1, i));
    panels.forEach((p, n) => { p.hidden = n !== current; });
    links.forEach((a, n) => a.classList.toggle('is-active', n === current));
    count.textContent = (current + 1) + ' / ' + panels.length;
    prev.disabled = current === 0;
    next.disabled = current === panels.length - 1;
    history.replaceState(null, '', '#' + panels[current].id);
    if (scroll) {
      // keep the page where it is; only bring the card back if its top is out of view
      const card = document.querySelector('.rp-card');
      const header = document.querySelector('.site-header');
      const off = (header ? header.offsetHeight : 0) + 16;
      const top = card.getBoundingClientRect().top;
      if (top < off - 40) window.scrollTo({ top: top + window.scrollY - off, behavior: 'smooth' });
    }
  }

  function fromHash() {
    const i = panels.findIndex(p => '#' + p.id === location.hash);
    return i < 0 ? 0 : i;
  }

  links.forEach((a, n) => a.addEventListener('click', e => { e.preventDefault(); show(n, false); })); // sidebar: page stays where it is
  prev.addEventListener('click', () => show(current - 1, true));
  next.addEventListener('click', () => show(current + 1, true));
  window.addEventListener('hashchange', () => show(fromHash()));

  show(fromHash());

  // the #hash only picks the panel; always open the page at the top so the hero shows
  // (a reload keeps the place the user was at)
  if ((performance.getEntriesByType('navigation')[0] || {}).type !== 'reload') {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    window.addEventListener("load", () => window.scrollTo(0, 0));
  }
})();
