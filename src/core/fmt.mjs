// Number formatting shared by every town.
export function fmt(n) {
  if (n < 10) return n.toFixed(n < 1 && n > 0 ? 2 : (n % 1 ? 1 : 0)).replace(/\.0$/, '');
  if (n < 1000) return Math.floor(n).toString();
  if (n < 1e6) return (n < 1e5 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') : Math.floor(n / 1e3)) + 'k';
  if (n < 1e9) return (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M';
  return (n / 1e9).toFixed(2) + 'B';
}
export const money = n => '$' + (n < 100 ? (n < 10 ? n.toFixed(2) : n.toFixed(1).replace(/\.0$/, ''))
  : n < 1e6 ? Math.floor(n).toLocaleString('en-US') : n < 1e9 ? (n / 1e6).toFixed(2) + 'M' : (n / 1e9).toFixed(2) + 'B');
export const secs = x => x < 10 ? x.toFixed(1) + 's' : Math.round(x) + 's';
export const clock = s => { const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
