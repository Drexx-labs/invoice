// All money coming from the API is an integer in kobo.

export const naira = (kobo = 0) =>
  '₦' + (kobo / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function nairaShort(kobo = 0) {
  const n = kobo / 100;
  if (n >= 1e9) return `₦${+(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `₦${+(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `₦${+(n / 1e3).toFixed(1)}K`;
  return `₦${Math.round(n)}`;
}

export const toKobo = (v) => {
  const n = Number(String(v ?? '').replace(/,/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
};

export const fromKobo = (k) => (k ? String(k / 100) : '');

const parse = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T12:00:00`) : new Date(v));

export const fmtDate = (v) =>
  v ? parse(v).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

export const fmtDateTime = (v) =>
  v
    ? new Date(v).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';

export const fmtTime = (v) => (v ? new Date(v).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '');

export function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDaysStr(dateStr, n) {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function daysUntil(dateStr) {
  const t = new Date();
  const today = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((Date.parse(`${dateStr}T00:00:00Z`) - today) / 86_400_000);
}

export function dueText(inv) {
  if (inv.status === 'paid') return inv.timestamps?.paidAt ? `Paid ${fmtDate(inv.timestamps.paidAt)}` : 'Paid';
  if (inv.status === 'void') return 'Voided';
  if (inv.status === 'draft') return `Draft, due ${fmtDate(inv.dueDate)}`;
  const d = daysUntil(inv.dueDate);
  if (d === 0) return 'Due today';
  if (d === 1) return 'Due tomorrow';
  if (d > 1) return `In ${d} days`;
  return `${Math.abs(d)} day${Math.abs(d) === 1 ? '' : 's'} overdue`;
}

export const initials = (s = '') =>
  s
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';

export const STATUS = {
  draft: { label: 'Draft', tone: 'neutral' },
  sent: { label: 'Sent', tone: 'info' },
  viewed: { label: 'Viewed', tone: 'info' },
  partial: { label: 'Partial', tone: 'warn' },
  paid: { label: 'Paid', tone: 'success' },
  overdue: { label: 'Overdue', tone: 'danger' },
  void: { label: 'Void', tone: 'neutral' },
};

export const monthLabel = (key) =>
  new Date(`${key}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

export const shiftMonth = (key, n) => {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const newKey = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`;
