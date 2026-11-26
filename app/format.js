// Dompet Keluarga — format angka Rupiah dan tanggal Indonesia.

function rupiah(amount) {
  const n = Math.round(amount);
  return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function rupiahShort(amount) {
  if (amount >= 1000000) {
    const jt = amount / 1000000;
    return 'Rp' + (Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (amount >= 1000) {
    return 'Rp' + Math.round(amount / 1000) + ' rb';
  }
  return rupiah(amount);
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function monthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

function dateLabel(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return d + ' ' + MONTH_NAMES[m - 1] + ' ' + y;
}

function parseAmount(raw) {
  if (typeof raw === 'number') return raw;
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

export { rupiah, rupiahShort, pct, monthLabel, dateLabel, parseAmount };
