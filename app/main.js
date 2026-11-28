// TruePrice Friday wiring: hash router, filter controls, compare tray.
import { DEALS, STORES, CATEGORIES, CHECKED } from './data.js';
import { applyFilters } from './filters.js';
import { dealCard, dealDetail, compareView, esc } from './views.js';

const app = document.getElementById('app');
const compareIds = [];

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query] = raw.split('?');
  return { path, params: new URLSearchParams(query || '') };
}

function stateFromParams(p) {
  return {
    q: p.get('q') || '',
    cat: p.get('cat') || '',
    store: p.get('store') || '',
    min: Number(p.get('min') || 0),
    sort: p.get('sort') || 'score',
  };
}

function hashFor(state) {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.cat) p.set('cat', state.cat);
  if (state.store) p.set('store', state.store);
  if (state.min) p.set('min', String(state.min));
  if (state.sort && state.sort !== 'score') p.set('sort', state.sort);
  const qs = p.toString();
  return '#/' + (qs ? '?' + qs : '');
}

function controls(state, count) {
  const catChips = ['', ...CATEGORIES].map((c) =>
    `<button class="chip ${state.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${c || 'All categories'}</button>`).join('');
  const storeOpts = ['', ...STORES].map((s) =>
    `<option value="${esc(s)}" ${state.store === s ? 'selected' : ''}>${s || 'All stores'}</option>`).join('');
  const minOpts = [0, 20, 30, 40, 50].map((m) =>
    `<option value="${m}" ${state.min === m ? 'selected' : ''}>${m ? m + '% or more' : 'Any discount'}</option>`).join('');
  const sortOpts = [['score', 'Best deals first'], ['discount', 'Biggest discount'], ['price', 'Price: low to high'], ['savings', 'Biggest saving']]
    .map(([v, label]) => `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${label}</option>`).join('');
  return `<section class="controls" aria-label="Search and filters">
    <label class="search"><span>Search deals</span>
      <input id="q" type="search" placeholder="Try: airpods, OLED, mixer" value="${esc(state.q)}" autocomplete="off">
    </label>
    <div class="chips" role="group" aria-label="Category">${catChips}</div>
    <div class="selects">
      <label>Store <select id="store">${storeOpts}</select></label>
      <label>Discount <select id="min">${minOpts}</select></label>
      <label>Sort <select id="sort">${sortOpts}</select></label>
    </div>
    <p class="count" id="count">${count} of ${DEALS.length} deals shown · prices checked ${CHECKED}</p>
  </section>`;
}

function tray() {
  if (!compareIds.length) return '';
  return `<div class="tray"><span>${compareIds.length} selected for comparison</span>
    <a class="btn primary" href="#/compare">Compare now</a>
    <button class="btn" id="clear-compare">Clear</button></div>`;
}

function renderHome(state) {
  const deals = applyFilters(DEALS, state);
  app.innerHTML = `${controls(state, deals.length)}
    <section class="grid">${deals.map((d) => dealCard(d, compareIds)).join('') || '<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>'}</section>
    ${tray()}`;
  const q = document.getElementById('q');
  q.addEventListener('input', () => { state.q = q.value; history.replaceState(null, '', hashFor(state)); renderHome(state); const nq = document.getElementById('q'); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); });
  document.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { state.cat = b.dataset.cat; location.hash = hashFor(state); }));
  document.getElementById('store').addEventListener('change', (e) => { state.store = e.target.value; location.hash = hashFor(state); });
  document.getElementById('min').addEventListener('change', (e) => { state.min = Number(e.target.value); location.hash = hashFor(state); });
  document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; location.hash = hashFor(state); });
  wireCompare(state);
}

function wireCompare(state) {
  document.querySelectorAll('[data-compare]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.compare;
    const i = compareIds.indexOf(id);
    if (i >= 0) compareIds.splice(i, 1);
    else if (compareIds.length < 3) compareIds.push(id);
    renderHome(state);
  }));
  const clear = document.getElementById('clear-compare');
  if (clear) clear.addEventListener('click', () => { compareIds.length = 0; renderHome(state); });
}

function render() {
  const { path, params } = parseHash();
  window.scrollTo(0, 0);
  if (path.startsWith('/deal/')) {
    const deal = DEALS.find((d) => d.id === path.slice(6));
    app.innerHTML = deal ? dealDetail(deal, DEALS) : '<p class="empty">That deal is not in the checked list. <a href="#/">Back to all deals</a></p>';
    return;
  }
  if (path === '/compare') {
    app.innerHTML = compareView(compareIds.map((id) => DEALS.find((d) => d.id === id)).filter(Boolean));
    return;
  }
  renderHome(stateFromParams(params));
}

window.addEventListener('hashchange', render);
render();
