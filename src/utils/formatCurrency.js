export function formatCurrency(amount, currency = '₦') {
  return `${currency}${Number(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function formatCompact(amount, currency = '₦') {
  if (amount >= 1_000_000) {
    return `${currency}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `${currency}${(amount / 1_000).toFixed(1)}K`;
  }
  return formatCurrency(amount, currency);
}
