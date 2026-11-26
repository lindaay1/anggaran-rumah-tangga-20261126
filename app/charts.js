// Dompet Keluarga — grafik canvas (tanpa library luar).
// Donat pengeluaran per kategori + batang pemasukan vs pengeluaran.

const PALETTE = [
  '#2f5d3a', '#c96f3b', '#d9a441', '#4a7fa5',
  '#7d9b6a', '#b3563f', '#8a6fa8', '#3e8e7e',
  '#a85d7a', '#5d6d7e',
];

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function drawDonut(canvas, slices) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (!total) {
    ctx.fillStyle = '#8a7f70';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  slices.forEach((slice, i) => {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.fill();
    angle += sweep;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#2b2620';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total', cx, cy - 4);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#6b6156';
  ctx.fillText(slices.length + ' kategori', cx, cy + 16);
}

function drawBars(canvas, rows) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 46;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense]), 1);
  const nice = Math.ceil(max / 2000000) * 2000000;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#8a7f70';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (nice / 4) * i;
    const y = padT + plotH - (v / nice) * plotH;
    ctx.fillText('Rp' + Math.round(v / 1000000) + ' jt', padL - 6, y + 4);
    ctx.strokeStyle = i === 0 ? '#d8cfc0' : '#efe8da';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }
  const groupW = plotW / rows.length;
  const barW = Math.min(22, (groupW - 18) / 2);
  rows.forEach((row, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ih = (row.income / nice) * plotH;
    const eh = (row.expense / nice) * plotH;
    ctx.fillStyle = '#2f5d3a';
    ctx.fillRect(gx - barW - 2, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#c96f3b';
    ctx.fillRect(gx + 2, padT + plotH - eh, barW, eh);
    ctx.fillStyle = '#6b6156';
    ctx.textAlign = 'center';
    ctx.fillText(row.label, gx, h - 8);
  });
}

export { drawDonut, drawBars, PALETTE };
