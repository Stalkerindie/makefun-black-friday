// Rendering for TruePrice Friday: deal cards, detail evidence, compare table.
import { CHECKED, SIGNAL_LABEL } from './data.js';
import { discountPct, savings, dealScore, money, sameProduct } from './filters.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function signalBadge(deal) {
  return `<span class="badge sig-${deal.signal}">${esc(SIGNAL_LABEL[deal.signal])}</span>`;
}

export function dealCard(deal, compareIds) {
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
    <p class="meta">Checked ${CHECKED}<br>${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a>
      <a class="btn" href="#/deal/${deal.id}">Evidence</a>
      <button class="btn ${inCompare ? 'on' : ''}" data-compare="${deal.id}" aria-pressed="${inCompare}">${inCompare ? 'Comparing' : 'Compare'}</button>
    </div>
  </article>`;
}

export function dealDetail(deal, allDeals) {
  const pct = discountPct(deal);
  const others = sameProduct(allDeals, deal);
  const compareBlock = others.length
    ? `<section class="panel"><h2>Same product at other stores</h2>
       <table class="compare-table"><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th></th></tr></thead>
       <tbody>${[deal, ...others].sort((a, b) => a.sale - b.sale).map((d) => `<tr${d.id === deal.id ? ' class="here"' : ''}><td>${esc(d.store)}${d.id === deal.id ? ' (this page)' : ''}</td><td>${money(d.sale)}</td><td>${money(d.usual)}</td><td>${discountPct(d).toFixed(1)}%</td><td><a href="${esc(d.url)}" target="_blank" rel="noopener">Store link</a></td></tr>`).join('')}</tbody></table></section>`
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
      <p>${signalBadge(deal)}</p>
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
  const rows = [
    ['Store', (d) => esc(d.store)],
    ['Category', (d) => esc(d.cat)],
    ['Sale price', (d) => money(d.sale)],
    ['Usual price', (d) => money(d.usual)],
    ['Discount', (d) => discountPct(d).toFixed(1) + '%'],
    ['You save', (d) => money(savings(d))],
    ['Deal score', (d) => dealScore(d) + '/100'],
    ['Signal', (d) => esc(SIGNAL_LABEL[d.signal])],
    ['Checked', () => CHECKED],
  ];
  return `<a class="back" href="#/">&larr; All deals</a>
  <section class="panel compare-panel"><h1>Compare deals</h1>
  <table class="compare-table"><thead><tr><th></th>${deals.map((d) => `<th><a href="#/deal/${d.id}">${esc(d.product)}</a></th>`).join('')}</tr></thead>
  <tbody>${rows.map(([label, fn]) => `<tr><th>${label}</th>${deals.map((d) => `<td>${fn(d)}</td>`).join('')}</tr>`).join('')}
  <tr><th>Store link</th>${deals.map((d) => `<td><a href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)}</a></td>`).join('')}</tr>
  </tbody></table></section>`;
}
