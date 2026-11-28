// Deal scoring for TruePrice Friday: discount math, savings, money format.
// Every number here is computed from the two prices on a deal row, so the
// percentage a shopper sees always matches the prices beside it.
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
