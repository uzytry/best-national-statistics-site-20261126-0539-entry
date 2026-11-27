// NationScope formatting: every number the site shows goes through here so
// the dashboard, the country pages and the compare table all agree.

export function formatPeople(value) {
  if (value >= 1_000_000_000) return `${trim(value / 1_000_000_000)} billion`;
  if (value >= 1_000_000) return `${trim(value / 1_000_000)} million`;
  return value.toLocaleString('en-US');
}

export function formatBillion(value) {
  return `$${value.toLocaleString('en-US')} bn`;
}

export function formatMoney(value) {
  return `$${value.toLocaleString('en-US')}`;
}

export function formatYears(value) {
  return `${value.toFixed(1)} years`;
}

export function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}

// One decimal place, without a trailing ".0".
function trim(value) {
  return (Math.round(value * 10) / 10).toString();
}

export function formatMetric(metricKey, value) {
  switch (metricKey) {
    case 'population': return formatPeople(value);
    case 'gdp': return formatBillion(value);
    case 'gdpPerCapita': return formatMoney(value);
    case 'lifeExpectancy': return formatYears(value);
    case 'unemployment': return formatPercent(value);
    case 'inflation': return formatPercent(value);
    default: return String(value);
  }
}

// Short value for chart axis labels (e.g. 29,184 -> "29.2k" billions).
export function formatAxisBillions(value) {
  if (value >= 1000) return `${trim(value / 1000)}k`;
  return String(value);
}

// A compact "29,184" style figure for the big stat cards.
export function formatCompactBillions(value) {
  return `$${value.toLocaleString('en-US')} billion`;
}
