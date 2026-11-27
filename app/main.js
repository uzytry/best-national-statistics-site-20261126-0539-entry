// NationScope router: hash routes, one page per route, every page reached
// by a link. Routes:
//   #/                       dashboard (search + sortable table + GDP chart)
//   #/country/<code>         one country's figures and GDP trend
//   #/compare/<a>/<b>[/<c>]  two or three countries side by side
//   #/about                  sources and how to use the site
// The dashboard's search and sort live in the URL query (?q=, ?sort=,
// ?dir=) so a screenshot view is a plain, deterministic link.

import { METRICS, findCountry } from './data.js';
import { renderHome, mountHome, renderCountry, mountCountry, renderCompare, mountCompare, renderAbout } from './views.js';

const app = document.getElementById('app');

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  return { parts, params: new URLSearchParams(queryPart ?? '') };
}

function render() {
  const { parts, params } = parseHash();
  const [page, ...rest] = parts;
  window.scrollTo(0, 0);
  if (page === 'country' && rest[0]) {
    app.innerHTML = renderCountry(rest[0]);
    mountCountry();
    setActiveNav('country');
    return;
  }
  if (page === 'compare') {
    const codes = rest.filter(Boolean).slice(0, 3);
    app.innerHTML = renderCompare(codes);
    mountCompare(codes.map(findCountry).filter(Boolean));
    wireComparePickers();
    setActiveNav('compare');
    return;
  }
  if (page === 'about') {
    app.innerHTML = renderAbout();
    setActiveNav('about');
    return;
  }
  const query = params.get('q') ?? '';
  const wantedSort = params.get('sort') ?? 'gdp';
  const sortKey = METRICS.some((metric) => metric.key === wantedSort) ? wantedSort : 'gdp';
  const sortDirection = params.get('dir') === 'asc' ? 'asc' : 'desc';
  app.innerHTML = renderHome(query, sortKey, sortDirection);
  mountHome();
  wireHomeControls(query, sortKey, sortDirection);
  setActiveNav('home');
}

function setActiveNav(page) {
  document.querySelectorAll('nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === page);
  });
}

function pushRoute(hash) {
  window.location.hash = hash;
}

function wireHomeControls(query, sortKey, sortDirection) {
  const search = document.getElementById('country-search');
  const sortMetric = document.getElementById('sort-metric');
  const sortOrder = document.getElementById('sort-direction');
  let timer = null;
  search.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      pushRoute(`/?q=${encodeURIComponent(search.value)}&sort=${sortKey}&dir=${sortDirection}`);
    }, 300);
  });
  const resort = () => {
    pushRoute(`/?q=${encodeURIComponent(query)}&sort=${sortMetric.value}&dir=${sortOrder.value}`);
  };
  sortMetric.addEventListener('change', resort);
  sortOrder.addEventListener('change', resort);
}

function wireComparePickers() {
  const picks = [...document.querySelectorAll('.compare-pick')];
  picks.forEach((pick) => {
    pick.addEventListener('change', () => {
      const codes = picks.map((select) => select.value).filter(Boolean);
      pushRoute(codes.length ? `#/compare/${codes.join('/')}` : '#/compare');
    });
  });
}

window.addEventListener('hashchange', render);
render();
