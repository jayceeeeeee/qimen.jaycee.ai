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

On first use the plotter shows the four pillars and all five **Hour** layers for the current time. Use **Fractal layers** to combine Earth Stem, Heaven Stem, Stars, Doors and Deities from Hour, Day, Month and Year on the same board. Day uses the selected local date, Month changes at the solar month's sectional term, and Year changes at Lichun. Select a palace to see its fixed Jaycee Sephirah.

The browser remembers the selected palace and checked layers, including those from saved charts, separately for each account and for guests. Reloading restores the selection and recalculates live charts for the current time. Saved charts keep their original times.

To serve an existing production build locally, run `npm run preview` from `apps/plotter` and open the URL Vite prints.
If Live Server serves the repository root on port 5500, run `npm run build` from the root and open `http://localhost:5500/apps/plotter/dist/index.html`.

## Accounts

Copy `apps/plotter/.env.example` to `apps/plotter/.env.local` and set the hosted or local Supabase project URL and publishable key. Restart Vite after changing the file. Set the same two public variables in the build environment for a hosted deployment.

In Supabase Authentication, enable email and password sign-in and email confirmation. For local testing, add `http://localhost:5173/` to **URL Configuration → Redirect URLs**. Set **Site URL** to the public plotter address once deployed and allow its URL as well. Open confirmation links in the browser that started signup so the client can complete the PKCE exchange. Configure a custom SMTP provider such as Resend to send confirmation emails to public users. [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

Once signed in, name the chart beside the **Nine palaces** heading and choose **Save chart**. It records the active layers with their original plotted times and zones. Use **Fractal layers → Saved** to combine individual saved layers with the live board or to delete a saved chart. Supabase limits access to the owner.

- [Architecture](docs/ARCHITECTURE.md)
- [Calculation methods and reference charts](docs/QIMEN_CALCULATION.md)
- [Roadmap](docs/ROADMAP.md)
