// NationScope data: national statistics for ten countries.
// Figures are World Bank World Development Indicators, 2024 (GDP and
// population) and the latest available year for the social indicators
// (life expectancy 2023, unemployment and inflation 2024). Every figure
// shown on the site carries its source and year in the page footer and
// on the About page. GDP is nominal, in current US dollars.

export const DATA_YEAR = 2024;
export const DATA_SOURCE = 'World Bank, World Development Indicators';

export const METRICS = [
  { key: 'population', label: 'Population', unit: 'people', format: 'people' },
  { key: 'gdp', label: 'GDP', unit: 'US$ billion', format: 'billion' },
  { key: 'gdpPerCapita', label: 'GDP per capita', unit: 'US$', format: 'money' },
  { key: 'lifeExpectancy', label: 'Life expectancy', unit: 'years', format: 'years' },
  { key: 'unemployment', label: 'Unemployment', unit: '% of labour force', format: 'percent' },
  { key: 'inflation', label: 'Inflation', unit: '% consumer prices', format: 'percent' },
];

export const COUNTRIES = [
  {
    code: 'id', name: 'Indonesia', region: 'Southeast Asia', capital: 'Jakarta',
    population: 283488744, gdp: 1396, gdpPerCapita: 4925, lifeExpectancy: 74.6,
    unemployment: 4.9, inflation: 2.3,
    gdpTrend: [1059, 1186, 1319, 1371, 1396],
    blurb: 'The world’s fourth most populous country and Southeast Asia’s largest economy, an archipelago of more than 17,000 islands.',
  },
  {
    code: 'sg', name: 'Singapore', region: 'Southeast Asia', capital: 'Singapore',
    population: 6040000, gdp: 547, gdpPerCapita: 90700, lifeExpectancy: 84.1,
    unemployment: 2.9, inflation: 2.4,
    gdpTrend: [350, 434, 496, 502, 547],
    blurb: 'A city-state and global financial hub with the highest GDP per capita in Southeast Asia and one of the longest life expectancies on Earth.',
  },
  {
    code: 'my', name: 'Malaysia', region: 'Southeast Asia', capital: 'Kuala Lumpur',
    population: 34112300, gdp: 421, gdpPerCapita: 12350, lifeExpectancy: 76.7,
    unemployment: 3.3, inflation: 1.8,
    gdpTrend: [338, 373, 407, 400, 421],
    blurb: 'A diversified economy built on electronics, palm oil and energy, with the second-highest income per person in Southeast Asia.',
  },
  {
    code: 'th', name: 'Thailand', region: 'Southeast Asia', capital: 'Bangkok',
    population: 71700000, gdp: 526, gdpPerCapita: 7330, lifeExpectancy: 76.4,
    unemployment: 1.1, inflation: 0.4,
    gdpTrend: [500, 506, 496, 514, 526],
    blurb: 'Southeast Asia’s second-largest economy, driven by manufacturing, tourism and agriculture, with very low measured unemployment.',
  },
  {
    code: 'vn', name: 'Vietnam', region: 'Southeast Asia', capital: 'Hanoi',
    population: 101000000, gdp: 477, gdpPerCapita: 4720, lifeExpectancy: 74.6,
    unemployment: 2.2, inflation: 3.6,
    gdpTrend: [346, 367, 408, 430, 477],
    blurb: 'One of Asia’s fastest-growing economies, a manufacturing exporter whose GDP has grown every year of the last five.',
  },
  {
    code: 'ph', name: 'Philippines', region: 'Southeast Asia', capital: 'Manila',
    population: 114891000, gdp: 462, gdpPerCapita: 4020, lifeExpectancy: 72.2,
    unemployment: 3.8, inflation: 3.2,
    gdpTrend: [361, 393, 404, 437, 462],
    blurb: 'An archipelago of 7,600 islands whose economy runs on services, remittances from overseas workers and a young workforce.',
  },
  {
    code: 'jp', name: 'Japan', region: 'East Asia', capital: 'Tokyo',
    population: 124400000, gdp: 4026, gdpPerCapita: 32370, lifeExpectancy: 84.0,
    unemployment: 2.5, inflation: 2.7,
    gdpTrend: [5040, 5034, 4263, 4230, 4026],
    blurb: 'The world’s fourth-largest economy, a technology and manufacturing leader with a shrinking, ageing population.',
  },
  {
    code: 'kr', name: 'South Korea', region: 'East Asia', capital: 'Seoul',
    population: 51700000, gdp: 1713, gdpPerCapita: 33130, lifeExpectancy: 83.4,
    unemployment: 2.8, inflation: 2.4,
    gdpTrend: [1644, 1851, 1673, 1722, 1713],
    blurb: 'A high-income economy built on semiconductors, ships and cars, with life expectancy among the highest in the world.',
  },
  {
    code: 'us', name: 'United States', region: 'North America', capital: 'Washington, D.C.',
    population: 340100000, gdp: 29184, gdpPerCapita: 85800, lifeExpectancy: 78.4,
    unemployment: 4.0, inflation: 2.9,
    gdpTrend: [21322, 23315, 25745, 27361, 29184],
    blurb: 'The world’s largest economy by a wide margin, home to the deepest capital markets and the biggest consumer market on Earth.',
  },
  {
    code: 'de', name: 'Germany', region: 'Europe', capital: 'Berlin',
    population: 84500000, gdp: 4659, gdpPerCapita: 55130, lifeExpectancy: 81.4,
    unemployment: 3.5, inflation: 2.5,
    gdpTrend: [3889, 4227, 4073, 4525, 4659],
    blurb: 'Europe’s largest economy, an export powerhouse of cars, machinery and chemicals, and the EU’s most populous member.',
  },
];

export const TREND_YEARS = [2020, 2021, 2022, 2023, 2024];

export function findCountry(code) {
  return COUNTRIES.find((country) => country.code === code) ?? null;
}

export function countriesInRegion(region) {
  return COUNTRIES.filter((country) => country.region === region);
}

export function regionList() {
  return [...new Set(COUNTRIES.map((country) => country.region))];
}

export function metricByKey(key) {
  return METRICS.find((metric) => metric.key === key) ?? METRICS[0];
}

// The country with the highest value of a metric (for the dashboard cards).
export function topCountry(metricKey) {
  return COUNTRIES.reduce((best, country) =>
    country[metricKey] > best[metricKey] ? country : best, COUNTRIES[0]);
}

// Five-year nominal GDP growth, 2020 -> 2024, in percent.
export function gdpGrowthPercent(country) {
  const [first, last] = [country.gdpTrend[0], country.gdpTrend[country.gdpTrend.length - 1]];
  return ((last - first) / first) * 100;
}
