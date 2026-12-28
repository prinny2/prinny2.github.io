/* Category filter for the #demos browser simulations grid.
   Progressive enhancement: all cards remain visible when JavaScript is disabled. */
(() => {
  'use strict';
  const bar = document.getElementById('demo-filters');
  const grid = document.getElementById('demo-sim-grid');
  if (!bar || !grid) return;

  const buttons = Array.from(bar.querySelectorAll('button[data-filter]'));
  const cards = Array.from(grid.querySelectorAll('[data-cat]'));
  const status = document.getElementById('demo-filter-status');
  let active = 'all';

  function announce(shown) {
    if (!status) return;
    const pt = document.documentElement.lang.startsWith('pt');
    const total = cards.length;
    status.textContent = active === 'all'
      ? (pt ? `Mostrando todas as ${total} simulações.` : `Showing all ${total} simulations.`)
      : (pt ? `Mostrando ${shown} de ${total} simulações.` : `Showing ${shown} of ${total} simulations.`);
  }

  function apply(filter, track) {
    active = filter;
    let shown = 0;
    cards.forEach((card) => {
      const match = filter === 'all' || card.dataset.cat === filter;
      card.hidden = !match;
      if (match) shown += 1;
    });
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filter === filter ? 'true' : 'false');
    });
    announce(shown);
    if (track && typeof window.rzTrack === 'function') {
      window.rzTrack('filter_demos', { category: filter });
    }
  }

  bar.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-filter]');
    if (!btn || !bar.contains(btn)) return;
    apply(btn.dataset.filter, true);
  });

  new MutationObserver(() => {
    const shown = cards.filter((card) => !card.hidden).length;
    announce(shown);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  apply('all', false);
})();
