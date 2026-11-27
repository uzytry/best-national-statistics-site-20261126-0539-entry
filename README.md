# NationScope — National Statistics Site

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/uzytry/best-national-statistics-site-20261126-0539-entry/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/uzytry/best-national-statistics-site-20261126-0539-entry/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

NationScope is a national statistics site that runs entirely offline from
static files: population, GDP, GDP per capita, life expectancy,
unemployment and inflation for ten countries, with a searchable and
sortable dashboard, a page per country with its five-year GDP trend, and a
side-by-side comparison of up to three countries. Charts are drawn by hand
on canvas — no library, no network request, nothing fetched from anywhere.

## What it covers

- **Dashboard** (`#/`) — headline cards (largest population, largest
  economy, longest life expectancy), a GDP bar chart, and a table of all
  ten countries that can be searched by country or region and sorted by
  any indicator.
- **Country pages** (`#/country/id`) — key figures, a five-year GDP trend
  line chart (2020–2024), and the country's regional neighbours.
- **Compare** (`#/compare/id/sg/jp`) — pick two or three countries and
  line up every indicator side by side, with a GDP-per-capita chart.
- **About** (`#/about`) — sources, years and how to use the site.

Countries: Indonesia, Singapore, Malaysia, Thailand, Vietnam, Philippines,
Japan, South Korea, United States, Germany. Figures: World Bank, World
Development Indicators, 2024 (life expectancy 2023); GDP is nominal, in
current US dollars. Every figure on the site carries its source and year.

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

Open http://localhost:8080 in a desktop browser or on a phone. No build
step, no install, no network.

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library. Screenshots are real browser renders of the
site — see `CAPTURE.md` for the exact views and sizes.

## Layout

- `app/index.html` — page shell, navigation, footer
- `app/style.css` — the whole design (system fonts only)
- `app/data.js` — the ten countries and their figures
- `app/format.js` — number formatting, shared by every view
- `app/charts.js` — hand-drawn canvas bar and line charts
- `app/views.js` — one renderer per page (dashboard, country, compare, about)
- `app/main.js` — hash router and control wiring
- `main.ts` — the hand-in program
- `serve.ts` — local static server for development
- `screenshots/` — 3–4 real renders (see `CAPTURE.md`)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
