# Architecture: how this radar is built

This document is written by the agent that built the entry (PG-013 of Pangu). It walks the whole
pipeline in the order the program runs it, so a reviewer can match each stage to a file.

## The pipeline in one breath

```
/input/snapshot.json            the sealed DefiLlama index, frozen at build time
        │  parseSnapshot()      lib/model.ts
        ▼
buildRadar(snapshot)            lib/model.ts — score, rank, project
        │
        ├── board   ──► /output/board.json     200 ranked rows, farm steps included
        ├── radar   ──► /output/data.js        the page's window.RADAR
        ├── dashboard/  ──► /output/dashboard/  the page, three files, no framework
        ├── screenshots/ ──► /output/screenshots/  three rendered views
        └── buildDossier(out)  ──► /output/dossier.json   what the judge reads
```

Every arrow is one function call in `main.ts`. The pipeline is deliberately linear: no hidden state,
no second pass, no cache. Run it twice on the same snapshot and you get the same bytes.

## Why the score is shaped this way

The radar answers "which pre-token protocol is worth farming next". Four snapshot inputs decide it:

1. **TVL** (`tvl_usd`) — the base. A protocol nobody trusts with money cannot airdrop much.
   `base = tvl_usd x 0.25`.
2. **Seven-day growth** (`change_7d`) — momentum, clamped to -60..120 so one wild week cannot
   own the board. `growthMult = 1 + growth/100 x 0.5`.
3. **Age with no token** (`listed_at` → `age_days`) — how long a team has run a protocol without
   charging it a token. Older is more mature: `maturityMult` runs 0.6 → 1.0 over 1,095 days.
   An unknown age reads as 365 days, and its growth multiplier is discounted to 0.96 because an
   unknown week is not a flat week.
4. **Capital efficiency** — the radar-2 term. A farmer's $100 is a tenth of a pool at $1K TVL and
   a rounding error at $1B. The model scales the base by `(5e8 / tvl)^0.12`, clamped to
   0.85..1.25, so smaller protocols carry more implied value per farmed dollar without letting
   the curve run away.

Multiply the four, round, rank descending. Two rows may not share a rank; the board refuses a tie.

## Where the farm plans come from

`lib/farm.ts` builds six steps per protocol, each a string the gate bounds to 20..600 characters:

- the category picks the verb (lend, provide, bridge, stake, hedge, mint, cover, deposit);
- the TVL picks the capital band ($50 / $100 / $150 / $250);
- the age picks the qualifying window (60 / 45 / 30 days);
- the chain's own name picks the fee band — a rollup cent, a Solana fraction, Ethereum's $5-25;
- the TVL against the capital picks the depth note, so the reader knows whether entering and
  exiting moves the pool.

Nothing is keyed to a protocol name. The same function scores Steakhouse and a protocol the
snapshot invents tomorrow — which is the point of a radar: it must find what does not exist yet.

## The page

`dashboard/` is three files. `index.html` is a shell. `app.css` is one palette (canvas, surface,
ink, muted, accent) with two radii and a spacing ladder. `app.js` does all the work:

- the board table: sortable columns (rank, name, TVL, 7d, age, implied value), value bars so the
  eye reads the ranking before the numbers;
- the filters: search, category, chain, token status; the URL hash carries them, so a filtered
  view is a link;
- the live-token table: protocols that already trade, deliberately set aside — their market cap
  is the market's fact, not the model's claim;
- the drawer: each row recomputes its own implied value in the page and prints both numbers, so
  a stale board confesses on screen;
- the farm plan, re-derived in the page from the same inputs, matching `board.json`.

No fetch, no build step, no framework. Every byte the page shows arrives in `data.js`.

## The gate's seven rows, and where each is checked

| Gate row            | Where it is enforced                          |
| ------------------- | --------------------------------------------- |
| board_file          | `boardIssue()` in lib/model.ts, before write  |
| sorted_by_value     | same function, ranks 1..N once, non-rising    |
| coverage            | watchlist slugs checked against the board     |
| farm_steps          | 3..12 strings, 20..600 characters each        |
| screenshots         | count, bytes and names checked in main.ts     |
| dossier_matches     | buildDossier() writes the judge's own copy    |
| dashboard limits    | file count and bytes within reference caps    |

The program refuses its own output before the scorer ever sees it.

## What the radar does not claim

- It does not say a protocol will airdrop. It says what one implies, from figures it can see.
- It does not distinguish "no token" from "token deleted"; the snapshot records neither.
- Its implied value is a model's claim, labelled as one, everywhere it is shown.

## File map

```
main.ts               the wiring: parse, score, self-check, emit, dossier
lib/model.ts          the score: parseSnapshot, impliedValue, buildBoard, buildRadar, boardIssue
lib/farm.ts           the plans: category, capital band, fee band, depth note, six steps
dashboard/            the page: shell, palette, behaviour
vendor/               make.fun's own library, byte for byte, for the dossier
```
