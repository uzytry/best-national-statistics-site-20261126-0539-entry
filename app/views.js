// NationScope views: one function per page, each returning the HTML for
// its route and a mount step that wires up its controls and draws its
// charts. The router in main.js calls these; nothing here touches the URL.

import { COUNTRIES, METRICS, TREND_YEARS, findCountry, topCountry, gdpGrowthPercent, DATA_YEAR, DATA_SOURCE } from './data.js';
import { formatMetric, formatAxisBillions } from './format.js';
import { drawBarChart, drawLineChart } from './charts.js';

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function countryLink(country) {
  return `<a href="#/country/${country.code}">${escapeHtml(country.name)}</a>`;
}

function statCard(label, value, note) {
  return `<div class="stat-card"><div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-note">${note}</div></div>`;
}

// --- Home: dashboard -------------------------------------------------------

export function renderHome(query, sortKey, sortDirection) {
  const needle = query.trim().toLowerCase();
  const visible = COUNTRIES.filter((country) =>
    !needle || country.name.toLowerCase().includes(needle) || country.region.toLowerCase().includes(needle));
  const sorted = [...visible].sort((a, b) => {
    const diff = a[sortKey] - b[sortKey];
    return sortDirection === 'asc' ? diff : -diff;
  });
  const biggestPop = topCountry('population');
  const biggestGdp = topCountry('gdp');
  const longestLife = topCountry('lifeExpectancy');
  const rows = sorted.map((country) => `
    <tr>
      <td>${countryLink(country)}</td>
      <td>${escapeHtml(country.region)}</td>
      <td class="num">${formatMetric('population', country.population)}</td>
      <td class="num">${formatMetric('gdp', country.gdp)}</td>
      <td class="num">${formatMetric('gdpPerCapita', country.gdpPerCapita)}</td>
      <td class="num">${formatMetric('lifeExpectancy', country.lifeExpectancy)}</td>
      <td class="num">${formatMetric('unemployment', country.unemployment)}</td>
      <td class="num">${formatMetric('inflation', country.inflation)}</td>
    </tr>`).join('');
  const metricOptions = METRICS.map((metric) =>
    `<option value="${metric.key}" ${metric.key === sortKey ? 'selected' : ''}>${metric.label}</option>`).join('');
  return `
  <section class="hero">
    <h1>National statistics, in one place</h1>
    <p>Population, GDP, income, health and jobs for ten countries — real figures from the ${escapeHtml(DATA_SOURCE)}, ${DATA_YEAR}. Search, sort, open a country, or compare up to three side by side.</p>
  </section>
  <section class="cards" aria-label="Headlines">
    ${statCard('Largest population', escapeHtml(biggestPop.name), formatMetric('population', biggestPop.population))}
    ${statCard('Largest economy', escapeHtml(biggestGdp.name), formatMetric('gdp', biggestGdp.gdp))}
    ${statCard('Longest life expectancy', escapeHtml(longestLife.name), formatMetric('lifeExpectancy', longestLife.lifeExpectancy))}
    ${statCard('Countries covered', String(COUNTRIES.length), 'Across Asia, Europe and North America')}
  </section>
  <section class="panel">
    <h2>GDP by country, ${DATA_YEAR} (US$ billion)</h2>
    <canvas id="gdp-chart" class="chart" height="260" role="img" aria-label="Bar chart of GDP by country"></canvas>
    <p class="caption">The United States economy is about twenty times Indonesia’s — the chart’s scale makes the gap visible at a glance.</p>
  </section>
  <section class="panel">
    <h2>All countries</h2>
    <div class="toolbar">
      <label>Search <input id="country-search" type="search" value="${escapeHtml(query)}" placeholder="Country or region…" autocomplete="off"></label>
      <label>Sort by
        <select id="sort-metric">${metricOptions}</select>
      </label>
      <label>Order
        <select id="sort-direction">
          <option value="desc" ${sortDirection === 'desc' ? 'selected' : ''}>Highest first</option>
          <option value="asc" ${sortDirection === 'asc' ? 'selected' : ''}>Lowest first</option>
        </select>
      </label>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr>
          <th>Country</th><th>Region</th><th>Population</th><th>GDP</th>
          <th>GDP per capita</th><th>Life expectancy</th><th>Unemployment</th><th>Inflation</th>
        </tr></thead>
        <tbody>${rows || `<tr><td colspan="8">No country matches “${escapeHtml(query)}”.</td></tr>`}</tbody>
      </table>
    </div>
    <p class="caption">Click a country name for its full page. Figures: ${escapeHtml(DATA_SOURCE)}, ${DATA_YEAR}; life expectancy is the latest year available (2023).</p>
  </section>`;
}

export function mountHome() {
  const entries = [...COUNTRIES]
    .sort((a, b) => b.gdp - a.gdp)
    .map((country) => ({ label: country.name, value: country.gdp, highlight: country.code === 'us' }));
  drawBarChart(document.getElementById('gdp-chart'), entries, (value) => formatAxisBillions(value));
}

// --- Country detail ---------------------------------------------------------

export function renderCountry(code) {
  const country = findCountry(code);
  if (!country) return `<section class="panel"><h1>Country not found</h1><p>That code is not in the ten countries NationScope covers. <a href="#/">Back to the dashboard</a>.</p></section>`;
  const growth = gdpGrowthPercent(country);
  const trendPoints = TREND_YEARS.map((year, index) => ({ label: String(year), value: country.gdpTrend[index] }));
  const peers = COUNTRIES.filter((other) => other.region === country.region && other.code !== country.code);
  const peerRows = peers.map((peer) => `
    <tr><td>${countryLink(peer)}</td><td class="num">${formatMetric('gdp', peer.gdp)}</td><td class="num">${formatMetric('gdpPerCapita', peer.gdpPerCapita)}</td></tr>`).join('');
  return `
  <section class="hero">
    <p class="crumb"><a href="#/">All countries</a> › ${escapeHtml(country.region)}</p>
    <h1>${escapeHtml(country.name)}</h1>
    <p>${escapeHtml(country.blurb)} Capital: ${escapeHtml(country.capital)}.</p>
  </section>
  <section class="cards" aria-label="Key figures">
    ${statCard('Population', formatMetric('population', country.population), `World Bank, ${DATA_YEAR}`)}
    ${statCard('GDP', formatMetric('gdp', country.gdp), `Nominal, ${DATA_YEAR}`)}
    ${statCard('GDP per capita', formatMetric('gdpPerCapita', country.gdpPerCapita), `Nominal, ${DATA_YEAR}`)}
    ${statCard('Life expectancy', formatMetric('lifeExpectancy', country.lifeExpectancy), 'Latest year, 2023')}
    ${statCard('Unemployment', formatMetric('unemployment', country.unemployment), `% of labour force, ${DATA_YEAR}`)}
    ${statCard('Inflation', formatMetric('inflation', country.inflation), `Consumer prices, ${DATA_YEAR}`)}
  </section>
  <section class="panel">
    <h2>GDP trend, 2020–${DATA_YEAR} (US$ billion)</h2>
    <canvas id="trend-chart" class="chart" height="260" role="img" aria-label="Line chart of GDP from 2020 to 2024"></canvas>
    <p class="caption">Nominal GDP ${growth >= 0 ? 'grew' : 'fell'} ${Math.abs(growth).toFixed(1)}% over the five years — from ${formatMetric('gdp', country.gdpTrend[0])} in 2020 to ${formatMetric('gdp', country.gdpTrend[4])} in ${DATA_YEAR}.</p>
  </section>
  <section class="panel">
    <h2>Other countries in ${escapeHtml(country.region)}</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Country</th><th>GDP</th><th>GDP per capita</th></tr></thead>
      <tbody>${peerRows}</tbody>
    </table></div>
    <p class="compare-link"><a href="#/compare/${country.code}">Compare ${escapeHtml(country.name)} with other countries →</a></p>
  </section>
  <script id="trend-data" type="application/json">${JSON.stringify(trendPoints)}</script>`;
}

export function mountCountry() {
  const dataEl = document.getElementById('trend-data');
  if (!dataEl) return;
  const points = JSON.parse(dataEl.textContent);
  drawLineChart(document.getElementById('trend-chart'), points, (value) => formatAxisBillions(value));
}

// --- Compare -----------------------------------------------------------------

export function renderCompare(codes) {
  const picked = codes.map(findCountry).filter(Boolean);
  const options = COUNTRIES.map((country) =>
    `<option value="${country.code}">${escapeHtml(country.name)}</option>`).join('');
  const selectors = [0, 1, 2].map((slot) => `
    <label>Country ${slot + 1}
      <select class="compare-pick" data-slot="${slot}">
        <option value="">— none —</option>
        ${COUNTRIES.map((country) => `<option value="${country.code}" ${picked[slot]?.code === country.code ? 'selected' : ''}>${escapeHtml(country.name)}</option>`).join('')}
      </select>
    </label>`).join('');
  let body = '';
  if (picked.length < 2) {
    body = `<p class="empty-note">Pick at least two countries above to see them side by side.</p>`;
  } else {
    const metricRows = METRICS.map((metric) => `
      <tr><th scope="row">${metric.label} <span class="unit">(${metric.unit})</span></th>
        ${picked.map((country) => `<td class="num">${formatMetric(metric.key, country[metric.key])}</td>`).join('')}
      </tr>`).join('');
    body = `
    <div class="table-wrap"><table>
      <thead><tr><th>Indicator</th>${picked.map((country) => `<th>${countryLink(country)}</th>`).join('')}</tr></thead>
      <tbody>${metricRows}</tbody>
    </table></div>
    <h2>GDP per capita, ${DATA_YEAR} (US$)</h2>
    <canvas id="compare-chart" class="chart" height="260" role="img" aria-label="Bar chart comparing GDP per capita"></canvas>
    <p class="caption">GDP per capita divides the economy by its people — Singapore and the United States lead the ten by a wide margin.</p>`;
  }
  return `
  <section class="hero">
    <h1>Compare countries</h1>
    <p>Pick two or three countries and every indicator lines up side by side, so the differences are easy to read.</p>
  </section>
  <section class="panel">
    <div class="toolbar">${selectors}</div>
    ${body}
  </section>`;
}

export function mountCompare(picked) {
  const canvas = document.getElementById('compare-chart');
  if (!canvas || picked.length < 2) return;
  const entries = picked.map((country, index) => ({
    label: country.name, value: country.gdpPerCapita, highlight: index === 0,
  }));
  drawBarChart(canvas, entries, (value) => `$${Math.round(value / 1000)}k`);
}

// --- About -------------------------------------------------------------------

export function renderAbout() {
  return `
  <section class="hero">
    <h1>About NationScope</h1>
    <p>NationScope is a small, original statistics site: ten countries, six indicators each, and nothing fetched from anywhere. The whole site is static files that work offline in a desktop browser or on a phone.</p>
  </section>
  <section class="panel">
    <h2>Where the numbers come from</h2>
    <p>All figures are from the <strong>${escapeHtml(DATA_SOURCE)}</strong>. Population and GDP are for ${DATA_YEAR}; life expectancy is the latest available year (2023); unemployment and inflation are for ${DATA_YEAR}. GDP is nominal, in current US dollars. The five-year GDP series on each country page is the same World Bank series, 2020–${DATA_YEAR}.</p>
    <p>Figures are rounded for reading: populations to the nearest person as published, GDP to the nearest billion dollars, GDP per capita to the nearest dollar, life expectancy to one decimal, rates to one decimal.</p>
  </section>
  <section class="panel">
    <h2>How to use the site</h2>
    <ul>
      <li><strong>Dashboard</strong> — search by country or region, sort the table by any indicator, and see GDP at a glance in the bar chart.</li>
      <li><strong>Country pages</strong> — click any country name for its key figures, its five-year GDP trend, and its regional neighbours.</li>
      <li><strong>Compare</strong> — pick two or three countries and line up every indicator side by side, with a GDP-per-capita chart.</li>
      <li><strong>Offline</strong> — every page, chart and number lives in the site’s own files; nothing is loaded over the network.</li>
    </ul>
  </section>
  <section class="panel">
    <h2>What NationScope is not</h2>
    <p>It is not an official statistics office and it is not a copy of one: the design, the text and the name are original. For the authoritative release of any figure, check the World Bank’s own data pages.</p>
  </section>`;
}
