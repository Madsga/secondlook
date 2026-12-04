# Second Look

A working front-end prototype of **Second Look**: a web app where a person supervises an AI agent that decides B2B returns and refunds.

The agent made 48 decisions by 09:00. Four need a human. The app shows those four first, explains why the agent is unsure, lets the reviewer approve routine work in bulk with safe defaults, requires a reason to override, and records every action in an audit trail.

> Concept case, sample data. There is no real AI, backend or authentication. All names, amounts and rules are placeholders.

## Screens

| Route                    | Screen                                                          |
| ------------------------ | --------------------------------------------------------------- |
| `/`                      | Review queue: high and medium risk groups, low-risk card, stats |
| `/decision/:id`          | Decision detail: reason, checks, photo, keep or override        |
| `/decision/:id/override` | Override sheet over the detail page                             |
| `/bulk`                  | Bulk approve the low-risk group, with exceptions held back      |
| `/audit`                 | Audit trail: filter, load more, export CSV                      |

The app uses hash routing (`/#/audit`) so the static build runs on any host, including a portfolio subfolder, without server rewrites.

## Run

```bash
npm install
npm run dev          # http://localhost:5173
```

## Test

```bash
npm test             # Vitest: seed reconciliation, rules, actions, selectors, every component
npm run e2e          # Playwright: flows plus axe on all five routes and the open modal
npm run lint
npm run typecheck
```

`npm run e2e` builds the app and serves it on port 4173. Playwright needs Chromium (`npx playwright install chromium`).

## Build

```bash
npm run build        # type-checks, then writes a static site to dist/
npm run preview
```

`dist/` uses relative asset paths, so it can be dropped into any static host or subfolder.

## Reset the demo

State is saved in `localStorage` under `secondlook.v1`, so changes survive a reload. To start over, use **Reset demo data** in the footer, or clear that key. Saved data with an old version or a broken shape is reset to the seed automatically, with the toast "Saved data was reset."

## How it is built

React 18, TypeScript (strict), Vite, React Router 6, CSS Modules on top of one `tokens.css`. No UI kit, no animation or chart library. Inter is self-hosted through `@fontsource/inter`.

```
src/
  copy.ts          every UI string
  styles/          tokens.css (colours, type scale, spacing), base.css (reset, focus ring)
  data/            types, seed, reducer, actions, selectors, storage, context
  lib/             rules.ts (every business rule), format.ts, csv.ts
  components/      one folder per component: .tsx, .module.css, .test.tsx
  pages/           Queue, Detail, OverrideSheet, Bulk, Audit, NotFound, Layout
e2e/               Playwright flows and accessibility checks
```

- **One-way data.** Pages read state through `useAppState()` and change it only through `useActions()`. Components are presentational and never import the data layer.
- **Every write leaves one audit entry.** `keepDecision`, `overrideDecision` and `bulkApprove` in `src/data/actions.ts` each return the new state with exactly one new entry; `undo` reverts the decisions and removes the entry.
- **Every number is derived.** Counts, totals, the agreement percentage and overrides today come from selectors over the decision list and the audit log.
- **Rules live in one place.** Risk thresholds, confidence bands, ordering, reason length and the agreement formula are in `src/lib/rules.ts`. If you change them, change `src/data/seed.ts` too; `seed.test.ts` checks that the seed still reconciles.
- **A fixed "today".** The demo always shows 4 Dec 2026 so counts never drift. New actions use the real clock time on that day, and never sort before the newest entry.

### Seed

48 agent decisions today (high 4 / €9,340, medium 6 / €3,870, low 38 / €3,940; low splits into 35 ready / €3,610 and 3 held back / €330). The audit has 61 entries today: the 48 agent decisions plus 13 human actions on 17 of yesterday's decisions (1 override, 11 kept, 1 group approval of 5), which gives 94% agreement and 1 override. The four high-risk and first two medium-risk decisions are hand-written; the rest are generated from a fixed random seed.

## Decisions and deviations

- **Boards vs. handover.** Visuals follow the `VG_*` boards; behaviour and data follow the handover doc. Where the board's sample data differs (for example Nordic Fleet Supply at €4,820), the handover's seed wins.
- **Agreement formula.** The handover gives two definitions. The app uses the product rule: (kept + bulk approved) ÷ all reviewed decisions today, counted per decision.
- **Held-back exceptions** are flagged in the seed with their reason rather than computed. The "more than 2.4 times the group average" rule cannot hold for amounts under €200 in a group averaging about €104, so the first exception reads "Amount is well above the group average".
- **Override reason length** is counted after trimming spaces.
- **Undo** is offered on keep, override and bulk approve.
- **Hash routing** instead of history routing, for static hosting.

## Open questions

Carried over from the handover: the original brief's rules, the Figma prototype link, a real customer photo, hosting, whether a partial refund needs an amount field, and whether the invented customer names are fine to show publicly.
