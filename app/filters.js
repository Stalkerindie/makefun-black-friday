// Search, filtering, sorting and deal scoring for TruePrice Friday.
const SIGNAL_BONUS = { strong: 20, solid: 12, routine: 6, mixed: 4, caution: 0 };

export function discountPct(deal) {
  return ((deal.usual - deal.sale) / deal.usual) * 100;
}

export function savings(deal) {
  return deal.usual - deal.sale;
}

// Score 0-100: discount depth carries most weight, the honesty signal
// adjusts it, and large absolute savings add a small bonus.
export function dealScore(deal) {
  const raw = discountPct(deal) * 0.7 + (SIGNAL_BONUS[deal.signal] ?? 0) + Math.min(10, savings(deal) / 50);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function applyFilters(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  const out = deals.filter((d) => {
    if (state.cat && d.cat !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.min && discountPct(d) < state.min) return false;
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
