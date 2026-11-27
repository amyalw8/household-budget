// charts.js — small SVG charts drawn from data, no library.
// A donut of spending by category and a bar chart of the last six months.

export function donutChart(rows, size = 220) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 6;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  const parts = [];
  for (const row of rows) {
    const sweep = (row.value / total) * Math.PI * 2;
    const a0 = angle;
    const a1 = angle + sweep;
    angle = a1;
    const large = sweep > Math.PI ? 1 : 0;
    const x0 = cx + outer * Math.cos(a0);
    const y0 = cy + outer * Math.sin(a0);
    const x1 = cx + outer * Math.cos(a1);
    const y1 = cy + outer * Math.sin(a1);
    const x2 = cx + inner * Math.cos(a1);
    const y2 = cy + inner * Math.sin(a1);
    const x3 = cx + inner * Math.cos(a0);
    const y3 = cy + inner * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${outer} ${outer} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${x3.toFixed(1)} ${y3.toFixed(1)} Z" fill="${row.color}"><title>${row.label}: $${row.value.toLocaleString('en-US')}</title></path>`,
    );
  }
  const pct = Math.round((total / 6850) * 100);
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, total $${total.toLocaleString('en-US')}">${parts.join('')}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="700" fill="#1f2a24">$${total.toLocaleString('en-US')}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="#5a6b60">spent in November</text><text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="12" fill="#5a6b60">${pct}% of take-home pay</text></svg>`;
}

export function barChart(rows, width = 560, height = 200) {
  const padLeft = 48;
  const padBottom = 26;
  const padTop = 14;
  const max = Math.max(...rows.map((row) => row.value)) * 1.08;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const slot = plotW / rows.length;
  const barW = Math.min(44, slot * 0.6);
  const bars = rows.map((row, i) => {
    const h = (row.value / max) * plotH;
    const x = padLeft + i * slot + (slot - barW) / 2;
    const y = padTop + plotH - h;
    const hot = row.value === Math.max(...rows.map((r) => r.value));
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${hot ? '#c25e4b' : '#2f6f4f'}"><title>${row.label}: $${row.value.toLocaleString('en-US')}</title></rect><text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="11" fill="#1f2a24">$${(row.value / 1000).toFixed(2)}k</text><text x="${(x + barW / 2).toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" font-size="12" fill="#5a6b60">${row.label}</text>`;
  });
  const grid = [0.5, 1].map((f) => {
    const y = padTop + plotH * (1 - f);
    return `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - 8}" y2="${y.toFixed(1)}" stroke="#e3e8e2" stroke-width="1"/><text x="${padLeft - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#8a978d">$${Math.round((max * f) / 1000)}k</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Monthly spending, June to November">${grid.join('')}${bars.join('')}</svg>`;
}

export function progressBar(pct, color = '#2f6f4f') {
  const clamped = Math.max(0, Math.min(100, pct));
  return `<div class="bar" role="img" aria-label="${Math.round(clamped)} percent"><span style="width:${clamped.toFixed(1)}%;background:${color}"></span></div>`;
}
