// Dompet Keluarga — data contoh keluarga Indonesia (November 2026).
// Semua angka nyata dan konsisten: pemasukan, pengeluaran, anggaran
// per kategori, dan target tabungan. Disimpan di localStorage bila
// tersedia, kalau tidak dipakai dari memori saja.

const CATEGORIES = {
  income: ['Gaji', 'Usaha Sampingan', 'Lainnya'],
  expense: [
    'Belanja Pasar',
    'Listrik & Air',
    'Sekolah Anak',
    'Transport',
    'Makan & Jajan',
    'Kesehatan',
    'Pulsa & Internet',
    'Hiburan',
    'Cicilan',
    'Lainnya',
  ],
};

// Anggaran bulanan (Rp) per kategori pengeluaran.
const BUDGETS = {
  'Belanja Pasar': 1500000,
  'Listrik & Air': 450000,
  'Sekolah Anak': 800000,
  Transport: 600000,
  'Makan & Jajan': 700000,
  Kesehatan: 300000,
  'Pulsa & Internet': 250000,
  Hiburan: 300000,
  Cicilan: 1000000,
  Lainnya: 300000,
};

// Target tabungan keluarga.
const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', target: 10000000, saved: 6400000, note: 'Untuk keadaan tak terduga, 6 bulan pengeluaran.' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 3000000, saved: 1250000, note: 'Pantai selatan akhir tahun, berempat.' },
  { id: 'pendidikan', name: 'Pendidikan Anak', target: 5000000, saved: 2100000, note: 'Tabungan masuk SD Tama tahun depan.' },
  { id: 'motor', name: 'DP Motor Baru', target: 8000000, saved: 3000000, note: 'Ganti motor lama yang sering mogok.' },
];

// Ringkasan 6 bulan terakhir (Rp) untuk grafik laporan.
const MONTHLY = [
  { month: '2026-06', label: 'Jun', income: 7600000, expense: 4800000 },
  { month: '2026-07', label: 'Jul', income: 7800000, expense: 5100000 },
  { month: '2026-08', label: 'Agu', income: 7900000, expense: 5300000 },
  { month: '2026-09', label: 'Sep', income: 7850000, expense: 5025000 },
  { month: '2026-10', label: 'Okt', income: 7950000, expense: 5210000 },
  { month: '2026-11', label: 'Nov', income: 8050000, expense: 5557000 },
];

const SEED_TX = [
  // November 2026 — pemasukan
  { id: 't01', date: '2026-11-05', type: 'income', category: 'Gaji', note: 'Gaji bulanan', amount: 6500000 },
  { id: 't02', date: '2026-11-12', type: 'income', category: 'Usaha Sampingan', note: 'Jualan kue pesanan tetangga', amount: 1200000 },
  { id: 't03', date: '2026-11-20', type: 'income', category: 'Lainnya', note: 'Jual barang bekas', amount: 350000 },
  // November 2026 — pengeluaran
  { id: 't04', date: '2026-11-01', type: 'expense', category: 'Belanja Pasar', note: 'Belanja mingguan Pasar Gede', amount: 385000 },
  { id: 't05', date: '2026-11-02', type: 'expense', category: 'Listrik & Air', note: 'Token listrik + PAM', amount: 412000 },
  { id: 't06', date: '2026-11-03', type: 'expense', category: 'Sekolah Anak', note: 'SPP Tama & Fara', amount: 650000 },
  { id: 't07', date: '2026-11-04', type: 'expense', category: 'Transport', note: 'Bensin motor', amount: 150000 },
  { id: 't08', date: '2026-11-05', type: 'expense', category: 'Makan & Jajan', note: 'Makan siang keluarga', amount: 85000 },
  { id: 't09', date: '2026-11-06', type: 'expense', category: 'Belanja Pasar', note: 'Sayur & lauk', amount: 290000 },
  { id: 't10', date: '2026-11-08', type: 'expense', category: 'Pulsa & Internet', note: 'Paket internet rumah', amount: 210000 },
  { id: 't11', date: '2026-11-09', type: 'expense', category: 'Transport', note: 'Bensin + parkir', amount: 120000 },
  { id: 't12', date: '2026-11-10', type: 'expense', category: 'Kesehatan', note: 'Obat & vitamin anak', amount: 175000 },
  { id: 't13', date: '2026-11-11', type: 'expense', category: 'Makan & Jajan', note: 'Jajan anak sekolah', amount: 120000 },
  { id: 't14', date: '2026-11-12', type: 'expense', category: 'Belanja Pasar', note: 'Belanja mingguan', amount: 340000 },
  { id: 't15', date: '2026-11-14', type: 'expense', category: 'Hiburan', note: 'Nonton & jajan bioskop', amount: 150000 },
  { id: 't16', date: '2026-11-15', type: 'expense', category: 'Cicilan', note: 'Cicilan motor', amount: 1000000 },
  { id: 't17', date: '2026-11-16', type: 'expense', category: 'Sekolah Anak', note: 'Buku & alat tulis Fara', amount: 150000 },
  { id: 't18', date: '2026-11-18', type: 'expense', category: 'Belanja Pasar', note: 'Belanja mingguan', amount: 310000 },
  { id: 't19', date: '2026-11-19', type: 'expense', category: 'Transport', note: 'Bensin motor', amount: 140000 },
  { id: 't20', date: '2026-11-20', type: 'expense', category: 'Makan & Jajan', note: 'Bakso keluarga', amount: 95000 },
  { id: 't21', date: '2026-11-22', type: 'expense', category: 'Belanja Pasar', note: 'Sayur & buah', amount: 265000 },
  { id: 't22', date: '2026-11-23', type: 'expense', category: 'Kesehatan', note: 'Periksa ke puskesmas', amount: 125000 },
  { id: 't23', date: '2026-11-24', type: 'expense', category: 'Lainnya', note: 'Iuran RT & arisan', amount: 200000 },
  { id: 't24', date: '2026-11-25', type: 'expense', category: 'Transport', note: 'Bensin motor', amount: 110000 },
  { id: 't25', date: '2026-11-26', type: 'expense', category: 'Makan & Jajan', note: 'Jajan sore', amount: 75000 },
  // Oktober 2026
  { id: 't26', date: '2026-10-05', type: 'income', category: 'Gaji', note: 'Gaji bulanan', amount: 6500000 },
  { id: 't27', date: '2026-10-14', type: 'income', category: 'Usaha Sampingan', note: 'Jualan kue', amount: 1100000 },
  { id: 't28', date: '2026-10-20', type: 'income', category: 'Lainnya', note: 'Jual tanaman hias', amount: 350000 },
  { id: 't29', date: '2026-10-02', type: 'expense', category: 'Belanja Pasar', note: 'Belanja mingguan', amount: 1320000 },
  { id: 't30', date: '2026-10-03', type: 'expense', category: 'Listrik & Air', note: 'Token listrik + PAM', amount: 405000 },
  { id: 't31', date: '2026-10-04', type: 'expense', category: 'Sekolah Anak', note: 'SPP Tama & Fara', amount: 650000 },
  { id: 't32', date: '2026-10-10', type: 'expense', category: 'Transport', note: 'Bensin sebulan', amount: 480000 },
  { id: 't33', date: '2026-10-15', type: 'expense', category: 'Cicilan', note: 'Cicilan motor', amount: 1000000 },
  { id: 't34', date: '2026-10-18', type: 'expense', category: 'Makan & Jajan', note: 'Makan keluarga', amount: 420000 },
  { id: 't35', date: '2026-10-21', type: 'expense', category: 'Kesehatan', note: 'Cek gigi Tama', amount: 260000 },
  { id: 't36', date: '2026-10-25', type: 'expense', category: 'Pulsa & Internet', note: 'Paket internet', amount: 210000 },
  { id: 't37', date: '2026-10-27', type: 'expense', category: 'Hiburan', note: 'Taman bermain anak', amount: 180000 },
  { id: 't38', date: '2026-10-29', type: 'expense', category: 'Lainnya', note: 'Servis motor', amount: 285000 },
  // September 2026
  { id: 't39', date: '2026-09-05', type: 'income', category: 'Gaji', note: 'Gaji bulanan', amount: 6500000 },
  { id: 't40', date: '2026-09-13', type: 'income', category: 'Usaha Sampingan', note: 'Jualan kue', amount: 1000000 },
  { id: 't41', date: '2026-09-19', type: 'income', category: 'Lainnya', note: 'Jual sepeda bekas', amount: 350000 },
  { id: 't42', date: '2026-09-03', type: 'expense', category: 'Belanja Pasar', note: 'Belanja mingguan', amount: 1280000 },
  { id: 't43', date: '2026-09-04', type: 'expense', category: 'Listrik & Air', note: 'Token listrik + PAM', amount: 398000 },
  { id: 't44', date: '2026-09-05', type: 'expense', category: 'Sekolah Anak', note: 'SPP + seragam baru', amount: 720000 },
  { id: 't45', date: '2026-09-12', type: 'expense', category: 'Transport', note: 'Bensin sebulan', amount: 460000 },
  { id: 't46', date: '2026-09-15', type: 'expense', category: 'Cicilan', note: 'Cicilan motor', amount: 1000000 },
  { id: 't47', date: '2026-09-20', type: 'expense', category: 'Makan & Jajan', note: 'Makan keluarga', amount: 390000 },
  { id: 't48', date: '2026-09-24', type: 'expense', category: 'Kesehatan', note: 'Vitamin & obat', amount: 210000 },
  { id: 't49', date: '2026-09-26', type: 'expense', category: 'Pulsa & Internet', note: 'Paket internet', amount: 205000 },
  { id: 't50', date: '2026-09-28', type: 'expense', category: 'Hiburan', note: 'Berenang anak-anak', amount: 160000 },
  { id: 't51', date: '2026-09-30', type: 'expense', category: 'Lainnya', note: 'Perbaiki genteng', amount: 202000 },
];

const STORE_KEY = 'dompet-keluarga-v1';

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch (err) {
    // localStorage tidak tersedia (mis. mode privat): pakai memori saja.
  }
  return {
    transactions: SEED_TX.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    return false;
  }
}

function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

function transactionsFor(state, month) {
  return state.transactions.filter((t) => monthOf(t.date) === month);
}

function totalsFor(state, month) {
  const list = transactionsFor(state, month);
  let income = 0;
  let expense = 0;
  for (const t of list) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, rest: income - expense };
}

function byCategory(state, month) {
  const out = {};
  for (const t of transactionsFor(state, month)) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export { CATEGORIES, BUDGETS, MONTHLY, loadState, saveState, transactionsFor, totalsFor, byCategory };
