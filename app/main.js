// Dompet Keluarga — router hash, penghubung tampilan, dan semua aksi.
// Rute: #/ (Dashboard), #/transaksi, #/anggaran, #/tabungan, #/laporan.
// Data tersimpan otomatis (localStorage bila tersedia).

import { CATEGORIES, MONTHLY, byCategory, loadState, saveState } from './data.js';
import { drawDonut, drawBars, PALETTE } from './charts.js';
import { rupiah, rupiahShort, parseAmount, monthLabel } from './format.js';
import { renderDashboard, renderTransactions, renderBudget, renderGoals, renderReport } from './views.js';

const state = loadState();
let currentMonth = '2026-11';
let currentRoute = '/';

const ROUTES = {
  '/': { title: 'Dashboard', render: renderDashboard },
  '/transaksi': { title: 'Transaksi', render: renderTransactions },
  '/anggaran': { title: 'Anggaran', render: renderBudget },
  '/tabungan': { title: 'Tabungan', render: renderGoals },
  '/laporan': { title: 'Laporan', render: renderReport },
};

function navHtml(active) {
  const items = [
    ['#/', 'Dashboard'],
    ['#/transaksi', 'Transaksi'],
    ['#/anggaran', 'Anggaran'],
    ['#/tabungan', 'Tabungan'],
    ['#/laporan', 'Laporan'],
  ];
  return items
    .map(([href, label]) => {
      const route = href.slice(1) || '/';
      const cls = route === active ? ' class="active" aria-current="page"' : '';
      return '<a href="' + href + '"' + cls + '>' + label + '</a>';
    })
    .join('');
}

function drawChartsFor(route, month) {
  if (route === '/') {
    const canvas = document.getElementById('donut');
    if (canvas) {
      const cats = byCategory(state, month);
      const slices = Object.entries(cats)
        .sort((a, b) => b[1] - a[1])
        .map(([label, value]) => ({ label, value }));
      drawDonut(canvas, slices);
    }
  }
  if (route === '/laporan') {
    const canvas = document.getElementById('bars');
    if (canvas) drawBars(canvas, MONTHLY);
  }
}

function wirePage(route) {
  document.querySelectorAll('[data-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentMonth = btn.getAttribute('data-month');
      render();
    });
  });

  if (route === '/transaksi') {
    const typeSel = document.getElementById('f-type');
    const catSel = document.getElementById('f-cat');
    const fillCats = () => {
      const list = typeSel.value === 'income' ? CATEGORIES.income : CATEGORIES.expense;
      catSel.innerHTML = list.map((c) => '<option value="' + c + '">' + c + '</option>').join('');
    };
    typeSel.addEventListener('change', fillCats);

    const filterSel = document.getElementById('f-filter');
    filterSel.addEventListener('change', () => {
      const want = filterSel.value;
      document.querySelectorAll('#tx-body tr').forEach((row) => {
        row.style.display = !want || row.getAttribute('data-cat') === want ? '' : 'none';
      });
    });

    document.querySelectorAll('#tx-body .del').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const idx = state.transactions.findIndex((t) => t.id === id);
        if (idx >= 0) {
          state.transactions.splice(idx, 1);
          saveState(state);
          render();
        }
      });
    });

    document.getElementById('tx-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = parseAmount(document.getElementById('f-amount').value);
      const msg = document.getElementById('form-msg');
      if (!amount || amount < 1000) {
        msg.textContent = 'Jumlah minimal Rp1.000.';
        return;
      }
      const note = document.getElementById('f-note').value.trim();
      if (!note) {
        msg.textContent = 'Isi dulu catatannya.';
        return;
      }
      state.transactions.push({
        id: 'u' + Date.now().toString(36),
        date: document.getElementById('f-date').value || '2026-11-26',
        type: typeSel.value,
        category: catSel.value,
        note,
        amount,
      });
      saveState(state);
      msg.textContent = 'Tersimpan: ' + rupiah(amount) + ' (' + catSel.value + ').';
      render();
      const again = document.getElementById('form-msg');
      if (again) again.textContent = 'Tersimpan: ' + rupiah(amount) + ' (' + catSel.value + ').';
    });
  }

  if (route === '/anggaran') {
    document.getElementById('calc-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const income = parseAmount(document.getElementById('calc-income').value);
      document.getElementById('split-need').textContent = rupiah(income * 0.5);
      document.getElementById('split-want').textContent = rupiah(income * 0.3);
      document.getElementById('split-save').textContent = rupiah(income * 0.2);
    });
  }

  if (route === '/tabungan') {
    document.querySelectorAll('[data-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const goal = state.goals.find((g) => g.id === btn.getAttribute('data-goal'));
        if (!goal) return;
        goal.saved = Math.min(goal.target, goal.saved + 100000);
        saveState(state);
        render();
      });
    });
  }
}

function render() {
  const route = ROUTES[currentRoute] ? currentRoute : '/';
  const view = ROUTES[route];
  const app = document.getElementById('app');
  document.querySelectorAll('header nav a').forEach((a) => {
    const r = a.getAttribute('href').slice(1) || '/';
    if (r === route) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    } else {
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    }
  });
  document.title = view.title + ' — Dompet Keluarga';
  app.innerHTML = view.render(state, currentMonth);
  drawChartsFor(route, currentMonth);
  wirePage(route);
}

function routeFromHash() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  currentRoute = ROUTES[path] ? path : '/';
}

function boot() {
  const header = document.querySelector('header');
  header.innerHTML =
    '<a class="brand" href="#/"><span class="brand-mark" aria-hidden="true">⌂</span> Dompet Keluarga</a>' +
    '<nav aria-label="Navigasi utama">' + navHtml('/') + '</nav>';
  window.addEventListener('hashchange', () => {
    routeFromHash();
    render();
  });
  routeFromHash();
  render();
}

document.addEventListener('DOMContentLoaded', boot);
