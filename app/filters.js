// Search, filtering, sorting and cross-store grouping for TruePrice Friday.
import { discountPct, savings, dealScore } from './score.js';

export function applyFilters(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  const out = deals.filter((d) => {
    if (state.cat && d.cat !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.min && discountPct(d) < state.min) return false;
    if (state.max && d.sale > state.max) return false;
    if (state.strong && d.signal !== 'strong') return false;
    if (q) {
      const hay = `${d.product} ${d.store} ${d.cat}`.toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  const sorters = {
    score: (a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a) || dealScore(b) - dealScore(a),
    price: (a, b) => a.sale - b.sale,
    savings: (a, b) => savings(b) - savings(a),
  };
  return out.sort(sorters[state.sort] || sorters.score);
}

export function sameProduct(deals, deal) {
  if (!deal.group) return [];
  return deals.filter((d) => d.group === deal.group && d.id !== deal.id);
}

// Every cross-store group with its rows cheapest-first, for the home strip.
export function productGroups(deals) {
  const byGroup = new Map();
  for (const d of deals) {
    if (!d.group) continue;
    if (!byGroup.has(d.group)) byGroup.set(d.group, []);
    byGroup.get(d.group).push(d);
  }
  return [...byGroup.values()]
    .filter((rows) => rows.length > 1)
    .map((rows) => rows.sort((a, b) => a.sale - b.sale));
}

export function isGroupLowest(deals, deal) {
  const others = sameProduct(deals, deal);
  return others.length > 0 && others.every((d) => deal.sale <= d.sale);
}
