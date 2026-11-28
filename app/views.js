// Rendering for TruePrice Friday: deal cards, detail evidence, compare table.
import { CHECKED, SIGNAL_LABEL } from './data.js';
import { discountPct, savings, dealScore, money } from './score.js';
import { sameProduct, productGroups, isGroupLowest } from './filters.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function signalBadge(deal) {
  return `<span class="badge sig-${deal.signal}">${esc(SIGNAL_LABEL[deal.signal])}</span>`;
}

function proofChip(deal) {
  const label = deal.proof === 'store' ? 'Price read on store page' : 'Price read in deals source';
  return `<span class="proof proof-${deal.proof}">${label}</span>`;
}

function lowestRibbon(deal, allDeals) {
  const others = sameProduct(allDeals, deal);
  if (!others.length) return '';
  if (isGroupLowest(allDeals, deal)) {
    return `<span class="lowest">Lowest of ${others.length + 1} stores</span>`;
  }
  const best = Math.min(...others.map((d) => d.sale));
  return `<span class="lowest alt">${money(deal.sale - best)} above the lowest</span>`;
}

export function dealCard(deal, compareIds, allDeals) {
  const pct = discountPct(deal);
  const inCompare = compareIds.includes(deal.id);
  return `<article class="card">
    <div class="card-top">
      <span class="tag">${esc(deal.cat)}</span>
      <span class="store">${esc(deal.store)}</span>
      <span class="off">${pct.toFixed(0)}% off</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.product)}</a></h3>
    <div class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">Save ${money(savings(deal))}</span>
    </div>
    <div class="score-row" aria-label="Deal score ${dealScore(deal)} of 100">
      <span class="score-num">${dealScore(deal)}</span>
      <span class="score-bar"><span style="width:${dealScore(deal)}%"></span></span>
      <span class="score-label">deal score</span>
    </div>
    <p class="signal">${signalBadge(deal)} ${esc(deal.signalText)}</p>
    <p class="meta">${proofChip(deal)} ${lowestRibbon(deal, allDeals)}<br>Checked ${CHECKED}<br>${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a>
      <a class="btn" href="#/deal/${deal.id}">Evidence</a>
      <button class="btn ${inCompare ? 'on' : ''}" data-compare="${deal.id}" aria-pressed="${inCompare}">${inCompare ? 'Comparing' : 'Compare'}</button>
    </div>
  </article>`;
}

// Home strip: the same product priced at several stores, cheapest first.
export function groupsStrip(allDeals) {
  const groups = productGroups(allDeals);
  if (!groups.length) return '';
  const blocks = groups.map((rows) => {
    const name = rows[0].groupName || rows[0].product;
    const cells = rows.map((d, i) =>
      `<a class="group-price ${i === 0 ? 'best' : ''}" href="#/deal/${d.id}">${esc(d.store)} <strong>${money(d.sale)}</strong>${i === 0 ? ' · lowest' : ''}</a>`).join('');
    return `<div class="group-row"><span class="group-name">${esc(name)}</span><span class="group-prices">${cells}</span></div>`;
  }).join('');
  return `<section class="groups" aria-label="Same product compared across stores">
    <h2>Same product, compared across stores</h2>${blocks}</section>`;
}

export function dealDetail(deal, allDeals) {
  const pct = discountPct(deal);
  const others = sameProduct(allDeals, deal);
  const rows = [deal, ...others].sort((a, b) => a.sale - b.sale);
  const compareBlock = others.length
    ? `<section class="panel"><h2>Same product at other stores</h2>
       <table class="compare-table"><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th></th></tr></thead>
       <tbody>${rows.map((d, i) => `<tr${d.id === deal.id ? ' class="here"' : ''}><td>${esc(d.store)}${d.id === deal.id ? ' (this page)' : ''}${i === 0 ? ' · lowest' : ''}</td><td>${money(d.sale)}</td><td>${money(d.usual)}</td><td>${discountPct(d).toFixed(1)}%</td><td><a href="${esc(d.url)}" target="_blank" rel="noopener">Store link</a></td></tr>`).join('')}</tbody></table></section>`
    : '';
  return `<a class="back" href="#/">&larr; All deals</a>
  <article class="detail">
    <div class="card-top"><span class="tag">${esc(deal.cat)}</span><span class="store">${esc(deal.store)}</span><span class="off">${pct.toFixed(0)}% off</span></div>
    <h1>${esc(deal.product)}</h1>
    <div class="price-row big">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">Save ${money(savings(deal))}</span>
    </div>
    <section class="panel">
      <h2>Is it really a deal?</h2>
      <p>${signalBadge(deal)} ${proofChip(deal)}</p>
      <p>${esc(deal.signalText)}</p>
      <p class="score-line">Deal score <strong>${dealScore(deal)}/100</strong> — from discount depth, this signal, and the size of the saving.</p>
    </section>
    <section class="panel">
      <h2>Price evidence</h2>
      <table class="evidence">
        <tr><th>Sale price</th><td>${money(deal.sale)}</td></tr>
        <tr><th>Usual price</th><td>${money(deal.usual)}</td></tr>
        <tr><th>Discount math</th><td>(${money(deal.usual)} &minus; ${money(deal.sale)}) &divide; ${money(deal.usual)} = ${pct.toFixed(1)}% off, saving ${money(savings(deal))}</td></tr>
        <tr><th>Checked</th><td>${CHECKED}</td></tr>
        <tr><th>Source</th><td>${esc(deal.source)}</td></tr>
        <tr><th>Before you buy</th><td>${esc(deal.caveat)}</td></tr>
      </table>
      <a class="btn primary big" href="${esc(deal.url)}" target="_blank" rel="noopener">Open this deal at ${esc(deal.store)}</a>
    </section>
    ${compareBlock}
  </article>`;
}

export function compareView(deals) {
  if (!deals.length) {
    return `<a class="back" href="#/">&larr; All deals</a><section class="panel"><h1>Compare</h1><p>Pick “Compare” on up to three deal cards, then come back here to see them side by side.</p></section>`;
  }
  const lowest = Math.min(...deals.map((d) => d.sale));
  const rows = [
    ['Store', (d) => esc(d.store)],
    ['Category', (d) => esc(d.cat)],
    ['Sale price', (d) => money(d.sale) + (d.sale === lowest ? ' · lowest here' : '')],
    ['Usual price', (d) => money(d.usual)],
    ['Discount', (d) => discountPct(d).toFixed(1) + '%'],
    ['You save', (d) => money(savings(d))],
    ['Deal score', (d) => dealScore(d) + '/100'],
    ['Signal', (d) => esc(SIGNAL_LABEL[d.signal])],
    ['Evidence', (d) => (d.proof === 'store' ? 'Store page' : 'Deals source')],
    ['Checked', () => CHECKED],
  ];
  return `<a class="back" href="#/">&larr; All deals</a>
  <section class="panel compare-panel"><h1>Compare deals</h1>
  <table class="compare-table"><thead><tr><th></th>${deals.map((d) => `<th><a href="#/deal/${d.id}">${esc(d.product)}</a></th>`).join('')}</tr></thead>
  <tbody>${rows.map(([label, fn]) => `<tr><th>${label}</th>${deals.map((d) => `<td>${fn(d)}</td>`).join('')}</tr>`).join('')}
  <tr><th>Store link</th>${deals.map((d) => `<td><a href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)}</a></td>`).join('')}</tr>
  </tbody></table></section>`;
}
