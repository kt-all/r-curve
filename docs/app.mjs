import { csv, review } from './curve.mjs';

const $ = id => document.getElementById(id);
const example = '1.5, -1, 0.5, 2, -1, -0.5, 1, 1.5, 0, -1, 2, 0.5, -1, -1, -0.5, 1, -1, 2, 1.5, -1, 2, 1, 0, -1, 0.5, 1.5, -1, 2, -0.5, 1';
const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4, signDisplay: 'exceptZero' });
const r = n => fmt.format(n) + 'R';
let stats;
let metric = 'total';
let locate;

function inspect() {
  if (!stats || !locate) return;
  const i = $('index').valueAsNumber;
  const point = stats.points[i];
  const [x, y] = locate(i);
  $('guide').setAttribute('x1', x);
  $('guide').setAttribute('x2', x);
  $('dot').setAttribute('cx', x);
  $('dot').setAttribute('cy', y);
  const title = i ? `Trade ${i} · ${r(point.result)}` : 'Start';
  const label = metric === 'total' ? 'Cumulative' : 'Drawdown';
  $('detail').textContent = `${title}   /   ${label} ${r(point[metric])}`;
  $('index').setAttribute('aria-valuetext', $('detail').textContent);
}

function draw() {
  const chart = $('chart');
  chart.replaceChildren();
  if (!stats) return;
  const { count, points } = stats;
  const series = points.map(p => p[metric]);
  let low = Math.min(...series), high = Math.max(...series);
  if (low === high) { low = -1; high = 1; }
  const height = chart.clientHeight - 42;
  const labels = Array.from({length: 5}, (_, i) => high - (high - low) * i / 4);
  const left = Math.max(...labels.map(v => r(v).length)) * 7.5 + 13;
  const width = chart.clientWidth - left - 9;
  const x = i => left + width * i / count;
  const y = n => 14 + (high - n) * height / (high - low);
  locate = i => [x(i), y(series[i])];
  const color = metric === 'total' ? '#66b0ff' : '#ff987e';
  const path = series.map((_, i) => locate(i).map(v => v.toFixed(2)).join(',')).join(' ');
  const ticks = Math.min(count, width < 400 ? 3 : 6);
  const indices = Array.from({length: ticks + 1}, (_, i) => Math.round(i * count / ticks));

  // All interpolated values are computed numbers, fixed labels or palette colors.
  chart.innerHTML = `
    <defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="${color}" stop-opacity=".33"/>
      <stop offset="1" stop-color="${color}" stop-opacity=".015"/>
    </linearGradient></defs>
    <g fill="#a5bbd9" font-size="11">
      ${labels.map(v => `<path d="M${left} ${y(v)}h${width}" stroke="#253956"/>
        <text x="0" y="${y(v)+4}">${r(v)}</text>`).join('')}
      ${indices.map(i => `<text x="${x(i)}" y="${height + 37}" text-anchor="${i === count ? 'end' : 'middle'}">${i}</text>`).join('')}
    </g>
    <path d="M${left} ${y(0)}h${width}" stroke="#6282ae" stroke-dasharray="4 4"/>
    <polygon points="${path} ${x(count)},${y(0)} ${left},${y(0)}" fill="url(#wash)"/>
    <polyline points="${path}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/>
    <line id="guide" y1="14" y2="${height+14}" stroke="#b3d4ff" stroke-dasharray="3 4"/>
    <circle id="dot" r="5" stroke="#fff" stroke-width="2" fill="${color}"/>`;
  chart.setAttribute('aria-label', `${metric === 'total' ? 'Cumulative results' : 'Drawdown'} across ${count} trades. Use the slider to inspect each trade.`);
  $('index').style.left = (left - 7) + 'px';
  $('index').style.right = '2px';
  inspect();
}

function update() {
  const input = $('data').value;
  stats = null;
  $('error').textContent = '';
  try {
    stats = review(input);
  } catch (error) {
    if (input.trim()) $('error').textContent = error.message;
  }
  $('data').setAttribute('aria-invalid', String(Boolean($('error').textContent)));
  $('export').disabled = $('index').disabled = !stats;
  $('status').textContent = !stats ? 'No data' : (input === example ? 'Example · ' : '') +
    stats.count + (stats.count === 1 ? ' trade' : ' trades');
  $('net').textContent = stats ? r(stats.total) : '−';
  $('worst').textContent = stats ? r(stats.maxDrawdown) : '−';
  $('rate').textContent = stats ? (stats.winRate * 100).toFixed(1) + '%' : '−';
  $('mean').textContent = stats ? r(stats.average) : '−';
  $('counts').textContent = stats ? `${stats.wins} won · ${stats.losses} lost · ${stats.flat} flat` : '';
  $('detail').textContent = 'Enter your results below or load the example.';
  $('index').max = stats?.count ?? 0;
  $('index').value = $('index').max;
  draw();
}

for (const id of ['total', 'drawdown']) {
  $(id).onclick = () => {
    metric = id;
    for (const n of ['total', 'drawdown']) $(n).setAttribute('aria-pressed', String(n === metric));
    draw();
  };
}
$('export').onclick = () => {
  if (!stats) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv(stats.points)], {type: 'text/csv'}));
  link.download = 'r-curve.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('index').oninput = inspect;
$('data').oninput = update;
$('sample').onclick = () => { $('data').value = example; update(); };
$('clear').onclick = () => { $('data').value = ''; update(); $('data').focus(); };
new ResizeObserver(draw).observe($('plot'));
$('sample').click();
