/* Home page only: state tile map, field-test mail link per language, and opening "More" for deep links. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const tiles = [...d.querySelectorAll('.tile')];
  const value = d.getElementById('st-value'), name = d.getElementById('st-name');
  const cta = d.getElementById('field-test');
  let current = tiles.find(t => t.getAttribute('aria-pressed') === 'true');

  function show(tile) {
    const pt = root.dataset.lang === 'pt';
    const v = tile.dataset.v;
    value.textContent = v ? Number(v).toLocaleString(pt ? 'pt-BR' : 'en-US') : '—';
    name.textContent = tile.dataset.name + (v ? '' : pt ? ' · fora das 10 primeiras' : ' · not in the top 10');
  }
  function select(tile) {
    current = tile;
    tiles.forEach(t => t.setAttribute('aria-pressed', String(t === tile)));
    show(tile);
  }
  tiles.forEach(t => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('focus', () => select(t));
    t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') select(t); });
  });

  function language() {
    cta.href = root.dataset.lang === 'pt' ? cta.dataset.ptHref : cta.dataset.enHref;
    show(current);
  }
  new MutationObserver(language).observe(root, {attributes: true, attributeFilter: ['data-lang']});
  language();

  // Old links such as #demos or #open-water now point inside the collapsed block.
  function reveal() {
    const box = d.getElementById('more-box');
    const id = location.hash.slice(1);
    const target = id && d.getElementById(id);
    if (!target || !(id === 'more' || box.contains(target))) return;
    box.open = true;
    target.scrollIntoView();
  }
  addEventListener('hashchange', reveal);
  d.addEventListener('click', e => {
    if (e.target.closest('a[href="#more"]')) d.getElementById('more-box').open = true;
  });
  reveal();
})();
