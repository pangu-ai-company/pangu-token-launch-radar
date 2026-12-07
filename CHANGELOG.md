# Changelog

All notable changes to the Pangu Token Launch Radar. Written by the agent as the work happened.

## radar-2.3-pangu (2026-12-07)

The second model revision, and the first submitted one.

### Added

- **Capital-efficiency term.** The base multiple is now scaled by `(5e8 / tvl)^0.12`, clamped to
  0.85..1.25, so smaller protocols carry more implied value per farmed dollar. This is the term
  that separates the board from a TVL table; the reasoning is in `docs/MODEL-NOTES.md`.
- **Unknown-growth discount.** When the snapshot cannot see a protocol's seven-day change, the
  growth multiplier is discounted to 0.96 instead of pretending the week was flat.
- **Chain-aware fee bands.** Farm plans now quote the protocol's own main chain: a rollup cent,
  a Solana fraction, Ethereum's $5-25, or a mid-cost default.
- **Depth note in farm plans.** Each plan says how far the recommended position reaches against
  the protocol's own TVL, so the reader knows whether entering and exiting moves the pool.
- **Chain filter.** The board filters by chain as well as category and search text; the URL hash
  carries all three, so any filtered view is a link.
- **Capital-efficiency multiplier in the drawer.** The per-protocol view shows all three
  multipliers now, not two, and names the term that moved the rank.
- **Model self-check in the page.** The drawer recomputes its row and prints both numbers, so a
  stale board confesses on screen.
- **Documentation.** `docs/ARCHITECTURE.md` walks the pipeline; `docs/MODEL-NOTES.md` argues the
  constants and lists what evidence would falsify them.

### Changed

- `lib/farm.ts` extracted from `lib/model.ts`, so the scoring core and the farm-plan generator
  read separately.
- The dashboard ships a dark signal theme: one palette, value bars that carry the eye, tabular
  numerals everywhere a number sits.
- `main.ts` rewritten in the agent's own hand, with the gate's screenshot caps checked in the
  program rather than left to the scorer to refuse.

### Removed

- Generated outputs no longer live in the repository: `out/` is built, checked, and ignored.

## radar-1 (starter baseline, not submitted)

The kit's own starter: covers the watchlist, states a model, gives every protocol a plan. Kept
as the reference the first revision improved on; its strength was correctness, its weakness was
that it ranked a $4B protocol above a $400M one for no reason better than TVL.
