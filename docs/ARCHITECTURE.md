# Architecture

Jaycee Qi Men is a standalone npm workspace. The traditional calculation engine owns placement rules. The plotter consumes chart data through the engine's public interface.

| Workspace | Responsibility | Current status |
|---|---|---|
| `packages/calendar` | Civil time resolution, Gregorian arithmetic, sexagenary cycle, solar terms | Four pillars and 24 solar terms |
| `packages/qimen-data` | Traditional entities and stable palace identities | Nine Luo Shu palaces and south-up grid order |
| `packages/qimen-engine` | Versioned chart contracts and calculation strategies | Ju scheduling and four rotating-chart layers |
| `apps/plotter` | React/Vite web client and input handling | Interactive south-up nine-palace chart |
| `tests` | Independent calendar comparisons and foundation tests | Vitest |

During development, private workspaces expose their TypeScript entry points directly. Vite and Vitest resolve them through npm workspace links. TypeScript strict checking covers all workspaces. Package publication can add ESM JavaScript builds and declaration files when a distribution consumer needs them.

## Runtime and data flow

1. The client supplies a local Gregorian date/time plus a named time zone, or a UTC instant plus the zone in which to calculate civil calendar values. The default comes from the user's browser as a named zone such as `Europe/Paris`. The calendar code receives that zone explicitly and resolves the effective UTC offset for the requested date.
2. The calendar module resolves the input and returns the UTC instant, local clock, zone and offset. Civil time and the day-boundary convention determine the day and hour pillars. Astronomical solar-term crossings determine the year and month pillars.
3. The engine's `calculateHourJu` applies the Zhi Run schedule by default (`zhirun-rotating`) and also accepts `chaibu-rotating`. The Earth Plate assigns stems by stable palace ID. The Heaven Plate rotates these stems with their native stars using the hour pillar. The door and deity plates use the calculated chief placements. Chart type, method version and output schema version serve distinct purposes.
4. The client assembles the view from the chart's stable palace IDs and reference data. In Zhi Run, the term assigned to the Ju schedule can differ from the active astronomical term. Both are represented in the contract.

Public results contain plain objects, arrays, numbers and strings. They can be serialized directly to JSON. Time-zone data comes from the host's Intl implementation via the Temporal polyfill. Two environments with different IANA data versions may resolve historical or future offsets differently. Preserve the resolved instant, zone, offset and calendar convention with any saved chart. Pin a zone database or runtime when reproducing an archived calculation across environments becomes a requirement.

## Extension points

- Add each calculation method or time scale under a distinct strategy. Validate it through the same public chart entry point. Hour, day, month, year and custom cycles each need their own rules and fixtures.
- Extract reusable chart components into `qimen-ui` when the validated plotter exists. Supply optional display layers as client-side data and configuration.
- Put Jaycee correspondences in `jaycee-mapping` after the source document is available. Join on stable palace or entity IDs and retain the Luo Shu and Sefirah numbers as independent fields.
- Add REST, npm publication, Supabase and MCP adapters upon integration. They can consume the same engine results without adding infrastructure dependencies to the engine.

The first release targets a traditional symbolic chart. Interpretation content belongs in a separately identifiable layer.
