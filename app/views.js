// Dompet Keluarga — tampilan tiap halaman (rute hash).
// Setiap fungsi mengembalikan HTML; main.js yang memasang dan
// menghidupkan grafik serta tombolnya.

import { BUDGETS, CATEGORIES, MONTHLY, byCategory, totalsFor, transactionsFor } from './data.js';
import { rupiah, rupiahShort, pct, monthLabel, dateLabel } from './format.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statCard(label, value, sub, tone) {
  return (
    '<article class="stat ' + (tone || '') + '">' +
    '<p class="stat-label">' + label + '</p>' +
    '<p class="stat-value">' + value + '</p>' +
    '<p class="stat-sub">' + sub + '</p></article>'
  );
}

function monthNav(month) {
  const months = MONTHLY.map((m) => m.month);
  const idx = months.indexOf(month);
  const prev = idx > 0 ? months[idx - 1] : month;
  const next = idx < months.length - 1 ? months[idx + 1] : month;
  return (
    '<div class="month-nav">' +
    '<button type="button" data-month="' + prev + '" aria-label="Bulan sebelumnya">&larr;</button>' +
    '<strong>' + monthLabel(month) + '</strong>' +
    '<button type="button" data-month="' + next + '" aria-label="Bulan berikutnya">&rarr;</button>' +
    '</div>'
  );
}

function renderDashboard(state, month) {
  const totals = totalsFor(state, month);
  const cats = byCategory(state, month);
  const catEntries = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const top = catEntries.slice(0, 3);
  const recent = transactionsFor(state, month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const savedRate = totals.income ? pct(totals.rest, totals.income) : 0;
  const budgetRows = Object.entries(BUDGETS)
    .map(([cat, limit]) => ({ cat, limit, spent: cats[cat] || 0 }))
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit)
    .slice(0, 4);
  const overCats = Object.entries(BUDGETS)
    .map(([cat, limit]) => ({ cat, limit, spent: cats[cat] || 0, over: (cats[cat] || 0) - limit }))
    .filter((r) => r.over > 0)
    .sort((a, b) => b.over - a.over);
  const worst = overCats[0];
  const saveSuggestion = totals.rest >= 500000 ? 500000 : Math.max(0, totals.rest);

  return (
    '<section class="hero">' +
    '<div><h1>Uang keluarga terkendali, hati tenang.</h1>' +
    '<p>Catat pemasukan dan pengeluaran, pantau anggaran tiap kategori, dan kejar target tabungan — semua dalam satu tempat, tanpa akun dan tanpa biaya.</p></div>' +
    monthNav(month) +
    '</section>' +
    '<section class="stats">' +
    statCard('Pemasukan', rupiah(totals.income), 'Gaji + usaha sampingan', 'good') +
    statCard('Pengeluaran', rupiah(totals.expense), catEntries.length + ' kategori terpakai') +
    statCard('Sisa Anggaran', rupiah(totals.rest), savedRate + '% dari pemasukan belum terpakai', 'good') +
    statCard('Bisa Ditabung', rupiah(Math.max(0, totals.rest)), 'Pindahkan ke Dana Darurat?', 'save') +
    '</section>' +
    '<section class="grid-2">' +
    '<article class="card"><h2>Pengeluaran per Kategori</h2>' +
    '<canvas id="donut" width="320" height="220" aria-label="Diagram donat pengeluaran"></canvas>' +
    '<ul class="legend">' +
    top.map(([cat, v], i) => '<li><span class="dot" style="background:' + ['#2f5d3a', '#c96f3b', '#d9a441'][i] + '"></span>' + esc(cat) + ' — <strong>' + rupiah(v) + '</strong> (' + pct(v, totals.expense) + '%)</li>').join('') +
    '</ul><p><a class="link" href="#/laporan">Lihat laporan lengkap &rarr;</a></p></article>' +
    '<article class="card"><h2>Anggaran yang Paling Ketat</h2>' +
    budgetRows.map((r) => {
      const p = pct(r.spent, r.limit);
      const cls = p >= 100 ? 'over' : p >= 80 ? 'warn' : '';
      return '<div class="budget-row"><div class="budget-head"><span>' + esc(r.cat) + '</span><span>' + rupiah(r.spent) + ' / ' + rupiah(r.limit) + '</span></div>' +
        '<div class="bar"><span class="' + cls + '" style="width:' + Math.min(100, p) + '%"></span></div>' +
        '<p class="budget-note">' + (p > 100 ? 'Lewat anggaran ' + rupiah(r.spent - r.limit) + ' — kurangi minggu depan.' : p === 100 ? 'Pas anggaran — pertahankan.' : 'Sisa ' + rupiah(r.limit - r.spent) + ' (' + p + '% terpakai).') + '</p></div>';
    }).join('') +
    '<p><a class="link" href="#/anggaran">Atur semua anggaran &rarr;</a></p></article>' +
    '</section>' +
    '<section class="grid-2">' +
    '<article class="card"><h2>Transaksi Terakhir</h2><ul class="tx-list">' +
    recent.map((t) => '<li><span class="tx-date">' + dateLabel(t.date) + '</span><span class="tx-note">' + esc(t.note) + ' <em>(' + esc(t.category) + ')</em></span><span class="tx-amount ' + t.type + '">' + (t.type === 'income' ? '+' : '&minus;') + rupiah(t.amount) + '</span></li>').join('') +
    '</ul><p><a class="link" href="#/transaksi">Catat transaksi baru &rarr;</a></p></article>' +
    '<article class="card tip"><h2>Tips Bulan Ini</h2>' +
    '<p>' + (worst ? esc(worst.cat) + ' sudah lewat anggaran ' + rupiah(worst.over) + '. Coba belanja 2 kali seminggu dengan daftar belanja, biasanya hemat Rp150–250 ribu sebulan.' : 'Semua kategori masih dalam anggaran bulan ini — pertahankan!') + '</p>' +
    '<p>Sisa anggaran ' + rupiah(totals.rest) + (saveSuggestion > 0 ? ' — pindahkan ' + rupiah(saveSuggestion) + ' ke Dana Darurat begitu gajian, sebelum uangnya kepakai.' : '.') + '</p>' +
    '<p><a class="link" href="#/tabungan">Lihat target tabungan &rarr;</a></p></article>' +
    '</section>'
  );
}

function renderTransactions(state, month) {
  const list = transactionsFor(state, month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const totals = totalsFor(state, month);
  const options = (arr) => arr.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
  return (
    '<section class="page-head"><div><h1>Catat Transaksi</h1>' +
    '<p>Setiap rupiah dicatat — pemasukan dan pengeluaran keluarga bulan ' + monthLabel(month) + '.</p></div>' +
    monthNav(month) + '</section>' +
    '<section class="grid-2">' +
    '<article class="card"><h2>Tambah Transaksi</h2>' +
    '<form id="tx-form" class="form">' +
    '<label>Jenis<select id="f-type" name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label>' +
    '<label>Kategori<select id="f-cat" name="category">' + options(CATEGORIES.expense) + '</select></label>' +
    '<label>Jumlah (Rp)<input id="f-amount" name="amount" type="number" min="1000" step="500" placeholder="cth. 150000" required></label>' +
    '<label>Tanggal<input id="f-date" name="date" type="date" value="2026-11-26" required></label>' +
    '<label>Catatan<input id="f-note" name="note" type="text" maxlength="80" placeholder="cth. Belanja sayur pagi" required></label>' +
    '<button class="btn" type="submit">Simpan Transaksi</button>' +
    '<p class="form-msg" id="form-msg" role="status"></p></form></article>' +
    '<article class="card"><h2>Ringkasan Bulan Ini</h2>' +
    '<div class="summary-rows">' +
    '<p><span>Pemasukan</span><strong class="good-text">+' + rupiah(totals.income) + '</strong></p>' +
    '<p><span>Pengeluaran</span><strong class="bad-text">&minus;' + rupiah(totals.expense) + '</strong></p>' +
    '<p><span>Sisa</span><strong>' + rupiah(totals.rest) + '</strong></p>' +
    '<p><span>Jumlah transaksi</span><strong>' + list.length + ' catatan</strong></p>' +
    '</div><h3>Aturan mainnya</h3><ol class="rules">' +
    '<li>Catat di hari yang sama — jangan ditumpuk akhir bulan.</li>' +
    '<li>Satu transaksi satu kategori, supaya grafiknya jujur.</li>' +
    '<li>Uang saku anak dicatat di Makan &amp; Jajan, bukan Lainnya.</li></ol></article>' +
    '</section>' +
    '<article class="card"><h2>Daftar Transaksi — ' + monthLabel(month) + '</h2>' +
    '<label class="filter">Saring kategori <select id="f-filter"><option value="">Semua kategori</option>' + options(CATEGORIES.expense) + options(CATEGORIES.income) + '</select></label>' +
    '<table class="table"><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody id="tx-body">' +
    list.map((t) => '<tr data-cat="' + esc(t.category) + '"><td>' + dateLabel(t.date) + '</td><td>' + esc(t.note) + '</td><td>' + esc(t.category) + '</td><td class="num ' + t.type + '">' + (t.type === 'income' ? '+' : '&minus;') + rupiah(t.amount) + '</td><td><button type="button" class="del" data-id="' + t.id + '" aria-label="Hapus transaksi">Hapus</button></td></tr>').join('') +
    '</tbody></table></article>'
  );
}

function renderBudget(state, month) {
  const cats = byCategory(state, month);
  const totals = totalsFor(state, month);
  const rows = Object.entries(BUDGETS).map(([cat, limit]) => ({ cat, limit, spent: cats[cat] || 0 }));
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  return (
    '<section class="page-head"><div><h1>Anggaran Bulanan</h1>' +
    '<p>Batas belanja tiap kategori untuk ' + monthLabel(month) + '. Anggaran dibuat di awal bulan, sebelum uang keluar.</p></div>' +
    monthNav(month) + '</section>' +
    '<section class="stats">' +
    statCard('Total Anggaran', rupiah(totalLimit), 'Untuk 10 kategori pengeluaran') +
    statCard('Terpakai', rupiah(totalSpent), pct(totalSpent, totalLimit) + '% dari total anggaran') +
    statCard('Sisa Anggaran', rupiah(totalLimit - totalSpent), totalSpent > totalLimit ? 'Total sudah lewat batas!' : 'Masih dalam batas aman', totalSpent > totalLimit ? '' : 'good') +
    '</section>' +
    '<article class="card"><h2>Per Kategori</h2>' +
    rows.map((r) => {
      const p = pct(r.spent, r.limit);
      const cls = p >= 100 ? 'over' : p >= 80 ? 'warn' : '';
      const status = p >= 100 ? 'Lewat ' + rupiah(r.spent - r.limit) : p >= 80 ? 'Hampir habis' : 'Aman';
      return '<div class="budget-row"><div class="budget-head"><span>' + esc(r.cat) + '</span><span>' + rupiah(r.spent) + ' / ' + rupiah(r.limit) + ' — ' + status + '</span></div>' +
        '<div class="bar"><span class="' + cls + '" style="width:' + Math.min(100, p) + '%"></span></div></div>';
    }).join('') + '</article>' +
    '<article class="card"><h2>Kalkulator 50 / 30 / 20</h2>' +
    '<p>Patokan sederhana: 50% kebutuhan, 30% keinginan, 20% tabungan. Masukkan pemasukan bulan ini, lihat pembagiannya.</p>' +
    '<form id="calc-form" class="form inline-form"><label>Pemasukan sebulan (Rp)<input id="calc-income" type="number" min="0" step="50000" value="' + totals.income + '"></label>' +
    '<button class="btn" type="submit">Hitung Pembagian</button></form>' +
    '<div class="split" id="calc-result">' +
    '<div><strong>Kebutuhan 50%</strong><span id="split-need">' + rupiah(totals.income * 0.5) + '</span><em>Belanja, listrik, sekolah, transport</em></div>' +
    '<div><strong>Keinginan 30%</strong><span id="split-want">' + rupiah(totals.income * 0.3) + '</span><em>Hiburan, jajan, jalan-jalan</em></div>' +
    '<div><strong>Tabungan 20%</strong><span id="split-save">' + rupiah(totals.income * 0.2) + '</span><em>Dana darurat &amp; target keluarga</em></div>' +
    '</div></article>'
  );
}

function renderGoals(state) {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  return (
    '<section class="page-head"><div><h1>Target Tabungan</h1>' +
    '<p>Empat target keluarga — setiap rupiah yang ditabung ada tujuannya. Tekan tombol tambah untuk menyisihkan Rp100.000.</p></div></section>' +
    '<section class="stats">' +
    statCard('Total Terkumpul', rupiah(totalSaved), 'Dari ' + state.goals.length + ' target', 'save') +
    statCard('Total Target', rupiah(totalTarget), pct(totalSaved, totalTarget) + '% tercapai') +
    statCard('Kekurangan', rupiah(totalTarget - totalSaved), 'Terus sisihkan tiap gajian') +
    '</section>' +
    '<section class="goals">' +
    state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      return '<article class="card goal"><h2>' + esc(g.name) + '</h2><p class="goal-note">' + esc(g.note) + '</p>' +
        '<p class="goal-amount">' + rupiah(g.saved) + ' <span>/ ' + rupiah(g.target) + '</span></p>' +
        '<div class="bar big"><span style="width:' + Math.min(100, p) + '%"></span></div>' +
        '<p class="goal-pct">' + p + '% tercapai — kurang ' + rupiah(g.target - g.saved) + '</p>' +
        '<button type="button" class="btn small" data-goal="' + g.id + '">+ Tambah Rp100.000</button></article>';
    }).join('') + '</section>' +
    '<article class="card tip"><h2>Cara menabung yang betah</h2>' +
    '<p>Pisahkan tabungan begitu gajian masuk — jangan tunggu sisa akhir bulan, karena sisa hampir tidak pernah ada. Dana Darurat didahulukan: targetnya 6 bulan pengeluaran, sekitar Rp33 juta untuk keluarga ini.</p></article>'
  );
}

function renderReport(state, month) {
  const cats = byCategory(state, month);
  const totals = totalsFor(state, month);
  const rows = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const overRows = Object.entries(BUDGETS)
    .map(([cat, limit]) => ({ cat, limit, spent: cats[cat] || 0, over: (cats[cat] || 0) - limit }))
    .sort((a, b) => b.over - a.over);
  const worstOver = overRows.find((r) => r.over > 0);
  const mostRoom = overRows
    .filter((r) => r.over <= 0)
    .sort((a, b) => (b.limit - b.spent) - (a.limit - a.spent))[0];
  return (
    '<section class="page-head"><div><h1>Laporan Keuangan</h1>' +
    '<p>Enam bulan terakhir ' + monthLabel(month) + ' — pemasukan lawan pengeluaran, dan ke mana uang pergi.</p></div>' +
    monthNav(month) + '</section>' +
    '<section class="stats">' +
    statCard('Pemasukan', rupiah(totals.income), 'Bulan ' + monthLabel(month), 'good') +
    statCard('Pengeluaran', rupiah(totals.expense), pct(totals.expense, totals.income) + '% dari pemasukan') +
    statCard('Sisa', rupiah(totals.rest), 'Rata-rata sisa 6 bulan: ' + rupiahShort(Math.round(MONTHLY.reduce((s, m) => s + (m.income - m.expense), 0) / MONTHLY.length))) +
    '</section>' +
    '<article class="card"><h2>Pemasukan vs Pengeluaran — 6 Bulan</h2>' +
    '<canvas id="bars" width="760" height="300" aria-label="Grafik batang pemasukan dan pengeluaran"></canvas>' +
    '<p class="legend-inline"><span class="dot" style="background:#2f5d3a"></span> Pemasukan &nbsp; <span class="dot" style="background:#c96f3b"></span> Pengeluaran</p></article>' +
    '<article class="card"><h2>Rincian Pengeluaran — ' + monthLabel(month) + '</h2>' +
    '<table class="table"><thead><tr><th>Kategori</th><th class="num">Jumlah</th><th class="num">Bagian</th><th class="num">vs Anggaran</th></tr></thead><tbody>' +
    rows.map(([cat, v]) => {
      const limit = BUDGETS[cat] || 0;
      const over = limit ? v - limit : 0;
      return '<tr><td>' + esc(cat) + '</td><td class="num">' + rupiah(v) + '</td><td class="num">' + pct(v, totals.expense) + '%</td><td class="num ' + (over > 0 ? 'bad-text' : 'good-text') + '">' + (over > 0 ? 'Lewat ' + rupiah(over) : 'Dalam batas') + '</td></tr>';
    }).join('') +
    '</tbody></table></article>' +
    '<article class="card"><h2>Apa yang Bisa Diperbaiki?</h2><ol class="rules">' +
    '<li>' + (worstOver ? '<strong>' + esc(worstOver.cat) + '</strong> lewat ' + rupiah(worstOver.over) + ' dari anggaran — belanja dengan daftar dan 2 kali seminggu.' : 'Tidak ada kategori yang lewat anggaran bulan ini — bagus!') + '</li>' +
    '<li>' + (mostRoom ? '<strong>' + esc(mostRoom.cat) + '</strong> masih ' + rupiah(mostRoom.limit - mostRoom.spent) + ' di bawah anggaran — ruang aman bila ada acara keluarga mendadak.' : '') + '</li>' +
    '<li><strong>Sisa ' + rupiah(totals.rest) + '</strong> bulan ini: ' + rupiah(Math.min(500000, Math.max(0, totals.rest))) + ' ke Dana Darurat, sisanya untuk cicilan tambahan bila ada.</li></ol></article>'
  );
}

export { renderDashboard, renderTransactions, renderBudget, renderGoals, renderReport, rupiahShort };
