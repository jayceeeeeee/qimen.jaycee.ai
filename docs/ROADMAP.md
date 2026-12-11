# Roadmap

## 1. Foundation

- Completed the npm workspace, strict TypeScript configuration, React/Vite preview and Vitest suite.
- Implemented zoned Gregorian time, sexagenary day/hour utilities, solar terms and Luo Shu reference data.
- Defined the Hour Qi Men contract and selected Zhi Run with Rotating Palace placement as the default. Documented candidates for independently checking the Ju schedule.

## 2. Zhi Run Hour Qi Men

1. Implemented the sequenced Fu Tou/Yuan schedule and Ju assignment. Tests cover both solstice seasons, lead, lag and repeated cycles using Joey Yap reference dates and computed astronomical crossings.
2. Confirm Joey Yap's treatment at exactly nine inclusive days and the hour-chart day boundary when suitable fixtures become available.
3. Implemented the Earth Plate. Add the Heaven Plate, stars, doors, deities, chief placements, Xun Shou, void and horse. Complete the reference catalog with sources and stable symbol IDs.
4. Compare all nine palaces against independent charts, including center lodging, hour boundaries and a published worked chart. Record convention differences before releasing the chart generator.
5. Add validated lunar dates, year/month pillars or other calendar fields when a calculation or plotter feature requires them. Use the supplied PDF as a reference fixture for selected rules. Compute results from the rules for the requested date.

## 3. Interactive plotter

The preview displays a south-up Earth Plate with palace details. Extend the chart as each layer is validated. Add current time, previous and next chart navigation, method selection and entity details. Extract chart and details components into a reusable package as the interface grows. Add location inputs when a supported calendar convention uses them.

## 4. Jaycee mapping

Import the user's `Data Dao Sefirot.md` and supplied Sefirah-to-palace table. Verify correspondences and add the optional layer in an independent package.

## 5. Expansion

Research and validate each additional time scale and school as its own strategy. Add comparisons and timelines, then package, API, MCP and Supabase integration where required.
