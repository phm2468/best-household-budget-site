// charts.js — small hand-rolled SVG charts. Each builder takes data and
// returns an SVG string; views drop the string into the page. No libraries,
// no canvas: the charts are plain markup, so they print and scale cleanly.

function money(n) {
  return '$' + n.toLocaleString('en-US');
}

function svgOpen(width, height, label) {
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' +
    label + '" style="width:100%;height:auto;display:block">';
}

// Donut of category shares. items: [{name, value, color}].
// Returns the SVG plus a centre label showing the total.
function donutChart(items, size) {
  const total = items.reduce((s, i) => s + i.value, 0);
  const cx = size / 2, cy = size / 2;
  const rOuter = size / 2 - 4, rInner = rOuter * 0.62;
  let angle = -Math.PI / 2;
  let parts = '';
  for (const item of items) {
    const sweep = (item.value / total) * Math.PI * 2;
    const a0 = angle, a1 = angle + sweep;
    angle = a1;
    if (item.value <= 0) continue;
    const large = sweep > Math.PI ? 1 : 0;
    const x0 = cx + rOuter * Math.cos(a0), y0 = cy + rOuter * Math.sin(a0);
    const x1 = cx + rOuter * Math.cos(a1), y1 = cy + rOuter * Math.sin(a1);
    const xi1 = cx + rInner * Math.cos(a1), yi1 = cy + rInner * Math.sin(a1);
    const xi0 = cx + rInner * Math.cos(a0), yi0 = cy + rInner * Math.sin(a0);
    parts += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + rOuter + ' ' + rOuter + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + rInner + ' ' + rInner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
      ' Z" fill="' + item.color + '"><title>' + item.name + ': ' + money(item.value) + '</title></path>';
  }
  return svgOpen(size, size, 'Spending by category') + parts +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">' + money(total) + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="donut-sub">spent</text></svg>';
}

// Vertical bars with value labels. items: [{label, value}], one accent color,
// plus an optional dashed line for a reference value (e.g. monthly income).
function barChart(items, opts) {
  const w = 560, h = 240, padL = 8, padB = 26, padT = 24;
  const max = Math.max.apply(null, items.map(i => i.value).concat([opts.reference || 0])) * 1.08;
  const plotW = w - padL * 2, plotH = h - padB - padT;
  const step = plotW / items.length, bw = Math.min(56, step * 0.58);
  let s = svgOpen(w, h, 'Monthly spending trend');
  if (opts.reference) {
    const ry = padT + plotH - (opts.reference / max) * plotH;
    s += '<line x1="' + padL + '" y1="' + ry.toFixed(1) + '" x2="' + (w - padL) + '" y2="' + ry.toFixed(1) +
      '" stroke="#b45309" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '<text x="' + (w - padL) + '" y="' + (ry - 6).toFixed(1) + '" text-anchor="end" class="chart-note">income ' + money(opts.reference) + '</text>';
  }
  items.forEach((item, idx) => {
    const bh = (item.value / max) * plotH;
    const x = padL + idx * step + (step - bw) / 2;
    const y = padT + plotH - bh;
    const fill = item.highlight ? '#14532d' : '#8fbc94';
    s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + bh.toFixed(1) +
      '" rx="4" fill="' + fill + '"><title>' + item.label + ': ' + money(item.value) + '</title></rect>' +
      '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="chart-val">' + money(item.value) + '</text>' +
      '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="chart-lab">' + item.label + '</text>';
  });
  return s + '</svg>';
}

// Line chart of one series. items: [{label, value}].
function lineChart(items, color) {
  const w = 560, h = 220, padL = 38, padR = 38, padB = 26, padT = 22;
  const vals = items.map(i => i.value);
  const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  const span = (max - min) || 1;
  const lo = min - span * 0.25, hi = max + span * 0.25;
  const plotW = w - padL - padR, plotH = h - padB - padT;
  const px = idx => padL + (idx / (items.length - 1)) * plotW;
  const py = v => padT + plotH - ((v - lo) / (hi - lo)) * plotH;
  let pts = '';
  items.forEach((item, idx) => { pts += (idx ? ' L ' : 'M ') + px(idx).toFixed(1) + ' ' + py(item.value).toFixed(1); });
  let s = svgOpen(w, h, 'Savings by month');
  s += '<path d="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>';
  items.forEach((item, idx) => {
    s += '<circle cx="' + px(idx).toFixed(1) + '" cy="' + py(item.value).toFixed(1) + '" r="4" fill="' + color + '">' +
      '<title>' + item.label + ': ' + money(item.value) + '</title></circle>' +
      '<text x="' + px(idx).toFixed(1) + '" y="' + (py(item.value) - 10).toFixed(1) + '" text-anchor="middle" class="chart-val">' + money(item.value) + '</text>' +
      '<text x="' + px(idx).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="chart-lab">' + item.label + '</text>';
  });
  return s + '</svg>';
}
