# Jaycee Qi Men Engine & Plotter

A TypeScript workspace for a traditional Hour Qi Men engine and its first web client. It includes calendar utilities, the Zhi Run Ju schedule, and an interactive nine-palace Earth Plate.

## Run locally

Use Node.js 22.12+ from the 22.x line, or Node.js 24 and later.

```sh
npm ci
npm test
npm run build
npm run dev
```

The development server prints the local URL. Vite builds the production site in `apps/plotter/dist`. The app opens at the current time in the browser's time zone. Its south-up chart displays the calculated Earth stem in each palace. Select a palace to view its Luo Shu number, element and trigram.

To serve an existing production build locally, run `npm run preview` from `apps/plotter` and open the URL Vite prints.
If Live Server serves the repository root on port 5500, run `npm run build` from the root and open `http://localhost:5500/apps/plotter/dist/index.html`.

- [Architecture](docs/ARCHITECTURE.md)
- [Calculation methods and reference charts](docs/QIMEN_CALCULATION.md)
- [Roadmap](docs/ROADMAP.md)
