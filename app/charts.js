// NationScope charts: bar and line charts drawn by hand on <canvas>.
// No charting library is vendored, so the first load stays small and every
// pixel comes from this file. Both functions are deterministic: the same
// data always draws the same picture, which is what the screenshots need.

const INK = '#17324a';
const GRID = '#d7e0e8';
const MUTED = '#5d7183';
const BAR = '#0f766e';
const BAR_HIGHLIGHT = '#b45309';
const LINE = '#0f766e';
const AREA = 'rgba(15, 118, 110, 0.12)';

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function drawAxes(ctx, width, height, padding, maxValue, formatTick) {
  ctx.strokeStyle = GRID;
  ctx.fillStyle = MUTED;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const steps = 4;
  for (let step = 0; step <= steps; step += 1) {
    const value = (maxValue / steps) * step;
    const y = height - padding.bottom - ((height - padding.top - padding.bottom) * step) / steps;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
    ctx.fillText(formatTick(value), padding.left - 8, y);
  }
}

// A vertical bar chart. `entries` is [{ label, value, highlight }].
export function drawBarChart(canvas, entries, formatTick) {
  const { ctx, width, height } = fitCanvas(canvas);
  const padding = { top: 14, right: 12, bottom: 30, left: 52 };
  const maxValue = Math.max(...entries.map((entry) => entry.value)) * 1.08;
  drawAxes(ctx, width, height, padding, maxValue, formatTick);
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const slot = plotWidth / entries.length;
  const barWidth = Math.min(44, slot * 0.62);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  entries.forEach((entry, index) => {
    const barHeight = (entry.value / maxValue) * plotHeight;
    const x = padding.left + slot * index + (slot - barWidth) / 2;
    const y = height - padding.bottom - barHeight;
    ctx.fillStyle = entry.highlight ? BAR_HIGHLIGHT : BAR;
    ctx.fillRect(x, y, barWidth, barHeight);
    ctx.fillStyle = INK;
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(entry.label, padding.left + slot * index + slot / 2, height - padding.bottom + 8);
  });
}

// A line chart with a filled area underneath. `points` is [{ label, value }].
export function drawLineChart(canvas, points, formatTick) {
  const { ctx, width, height } = fitCanvas(canvas);
  const padding = { top: 14, right: 16, bottom: 30, left: 52 };
  const values = points.map((point) => point.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const span = maxValue - minValue || 1;
  const floor = minValue - span * 0.15;
  const ceiling = maxValue + span * 0.15;
  drawAxes(ctx, width, height, padding, ceiling, formatTick);
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const xFor = (index) => padding.left + (plotWidth * index) / (points.length - 1);
  const yFor = (value) => height - padding.bottom - ((value - floor) / (ceiling - floor)) * plotHeight;
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(xFor(index), yFor(point.value));
    else ctx.lineTo(xFor(index), yFor(point.value));
  });
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.lineTo(xFor(points.length - 1), height - padding.bottom);
  ctx.lineTo(xFor(0), height - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = AREA;
  ctx.fill();
  points.forEach((point, index) => {
    ctx.beginPath();
    ctx.arc(xFor(index), yFor(point.value), 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(point.label, xFor(index), height - padding.bottom + 8);
    ctx.fillStyle = MUTED;
    ctx.textBaseline = 'bottom';
    ctx.fillText(formatTick(point.value), xFor(index), yFor(point.value) - 8);
  });
}
