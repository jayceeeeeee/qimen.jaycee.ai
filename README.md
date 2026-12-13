# Jaycee Qi Men Engine & Plotter

A TypeScript workspace for a rotating-palace Qi Men engine and web client. It includes calendar utilities, Ju scheduling, and interactive Hour, Day, Month and Year charts.

## Run locally

Use Node.js 22.12+ from the 22.x line, or Node.js 24 and later.

```sh
npm ci
npm test
npm run build
npm run dev
```

The development server prints the local URL. Vite builds the production site in `apps/plotter/dist`. The app opens at the current time in the browser's time zone. The south-up chart shows Heaven and Earth stems on the left, stars and doors in the middle, and deities in the upper right. Select a palace for Luo Shu, trigram and placement details.

The time-zone menu starts at UTC and groups cities by the offset for the entered local date and time. **Now** calculates the chart for the current instant in the selected zone. The plotter uses Zhi Run for Hour charts.

At startup the plotter shows the four pillars and all five **Hour** layers for the current time. Use **Fractal layers** to combine Earth Stem, Heaven Stem, Stars, Doors and Deities from Hour, Day, Month and Year on the same board. Day uses the selected local date, Month changes at the solar month's sectional term, and Year changes at Lichun. Select a palace to see its fixed Jaycee Sephirah.

To serve an existing production build locally, run `npm run preview` from `apps/plotter` and open the URL Vite prints.
If Live Server serves the repository root on port 5500, run `npm run build` from the root and open `http://localhost:5500/apps/plotter/dist/index.html`.

- [Architecture](docs/ARCHITECTURE.md)
- [Calculation methods and reference charts](docs/QIMEN_CALCULATION.md)
- [Roadmap](docs/ROADMAP.md)
