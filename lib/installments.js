// Client side preview of the schedule. The backend is the source of truth and uses the same maths.

function addMonths(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const total = m - 1 + n;
  const ny = y + Math.floor(total / 12);
  const nm = ((total % 12) + 12) % 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${String(nm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}

export function previewSchedule({ total, months, ipp, firstDueDate, existing = [] }) {
  const paid = existing.filter((r) => r.status === 'paid');
  const paidPrincipal = paid.reduce((a, r) => a + r.principal, 0);
  const count = months - paid.length;
  const remaining = total - paidPrincipal;
  if (!total || !months || count < 1 || remaining < count) return [];

  const start = paid.length ? addMonths(paid[paid.length - 1].dueDate, 1) : firstDueDate;
  const base = Math.floor(remaining / count);
  const rows = [];
  let allocated = 0;
  for (let i = 0; i < count; i++) {
    const principal = i === count - 1 ? remaining - allocated : base;
    allocated += principal;
    const interest = Math.round((principal * (ipp || 0)) / 100);
    rows.push({ n: paid.length + i + 1, dueDate: addMonths(start, i), principal, interest, amount: principal + interest, status: 'pending' });
  }
  return [...paid, ...rows];
}
