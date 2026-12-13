# Roadmap

## 1. Foundation

- Completed the npm workspace, strict TypeScript configuration, React/Vite preview and Vitest suite.
- Implemented zoned Gregorian time, sexagenary day/hour utilities, solar terms and Luo Shu reference data.
- Defined the Hour Qi Men contract and selected Zhi Run with Rotating Palace placement as the default. Documented candidates for independently checking the Ju schedule.

## 2. Zhi Run Hour Qi Men

1. Implemented the sequenced Fu Tou/Yuan schedule and Ju assignment. Tests cover both solstice seasons, lead, lag and repeated cycles using Joey Yap reference dates and computed astronomical crossings.
2. Confirm Joey Yap's treatment at exactly nine inclusive days and the hour-chart day boundary when suitable fixtures become available.
3. Implemented the Earth Plate, Heaven Plate, doors and deities with Xun Shou, Chief Star and Chief Door. The palace details also show Void and Horse.
4. Compare all nine palaces against independent charts, including center lodging, hour boundaries and a published worked chart. Record convention differences before releasing the chart generator.
5. Added year and month pillars to the calendar. Add validated lunar dates or other calendar fields when a calculation or plotter feature requires them.

## 3. Interactive plotter

The plotter displays south-up Hour, Day, Month and Year charts with palace details. The Hour view uses Zhi Run. **Now** selects the current instant. Add previous and next chart navigation and entity details. Extract chart and details components into a reusable package as the interface grows. Add location inputs when a supported calendar convention uses them.

## 4. Jaycee mapping

The supplied Sephirot correspondence is stored on the nine palace identities and shown in Palace Details.

## 5. Expansion

Research and validate each additional time scale and school as its own strategy. Add comparisons and timelines, then package, API, MCP and Supabase integration where required.
