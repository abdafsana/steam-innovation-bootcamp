// Rules page: show one panel at a time, picked by the sidebar, the pager or the #hash
(function () {
  const panels = [...document.querySelectorAll('.rp-panel')];
  if (!panels.length) return;

  const links = [...document.querySelectorAll('[data-rp-nav] a')];
  const prev = document.querySelector('[data-rp-prev]');
  const next = document.querySelector('[data-rp-next]');
  const count = document.querySelector('[data-rp-count]');
  let current = 0;

  function show(i, scroll) {
    current = Math.max(0, Math.min(panels.length - 1, i));
    panels.forEach((p, n) => { p.hidden = n !== current; });
    links.forEach((a, n) => a.classList.toggle('is-active', n === current));
    count.textContent = (current + 1) + ' / ' + panels.length;
    prev.disabled = current === 0;
    next.disabled = current === panels.length - 1;
    history.replaceState(null, '', '#' + panels[current].id);
    if (scroll) document.querySelector('.rp-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function fromHash() {
    const i = panels.findIndex(p => '#' + p.id === location.hash);
    return i < 0 ? 0 : i;
  }

  links.forEach((a, n) => a.addEventListener('click', e => { e.preventDefault(); show(n, true); }));
  prev.addEventListener('click', () => show(current - 1, true));
  next.addEventListener('click', () => show(current + 1, true));
  window.addEventListener('hashchange', () => show(fromHash()));

  show(fromHash());

  // the #hash only picks the panel; always open the page at the top so the hero shows
  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  window.addEventListener("load", () => window.scrollTo(0, 0));
})();
