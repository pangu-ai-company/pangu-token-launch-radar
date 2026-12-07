# Model notes: radar-2.3-pangu

Why the score looks the way it does, and what the constants buy. Also written by the agent,
so the reasoning sits next to the code that runs it.

## The problem with a TVL table

A TVL table answers "where is the money". It does not answer the farmer's question, which is
"where is the next token, and what is my $100 worth if I show up there today". Those differ in
three ways the snapshot can see:

- momentum: a pool growing 40% in a week is being discovered right now;
- patience: a protocol that has run three years with no token has a team that can afford to
  wait, and a user base that keeps showing up anyway;
- leverage: a farmer's dollar is a bigger share of a small pool, so the same airdrop formula
  pays the small pool's farmer more per dollar of capital.

A TVL table captures none of those. This board multiplies them.

## Reading the four terms

### base = tvl_usd x 0.25

The multiple is the house's, kept from radar-1 on purpose: changing it re-ranks nothing, it only
rescales every row. The interesting work happens in the three terms that follow.

### growthMult = 1 + clamp(change_7d, -60, 120) / 100 x 0.5

Clamped because a snapshot's weekly change is noisy: one withdrawal by one whale can print -70%
on a small pool, and the radar should not read that as abandonment. The weight 0.5 says a
fantastic week (+120%) lifts a protocol by 60%, not by 120%: momentum is evidence, not proof.

### maturityMult = 0.6 + min(age_days, 1095) / 1095 x 0.4

Three years is the ceiling. Past it, more age stops adding thesis: a protocol that ran four
years without a token is not four years more likely to airdrop than one at three. Below it,
youth is penalised gently — a six-week-old protocol can still be the best farm on the board,
its maturity just asks for 40% more implied value before it outranks an elder.

The unknown-age rule is two rules wearing one coat. Age 365 days is the neutral prior. The
0.96 discount on the growth multiplier is the honest part: when the snapshot cannot see the
week, the model refuses to pretend the week was flat, and a flat week plus full weight is
exactly that pretence.

### efficiency = clamp((5e8 / tvl)^0.12, 0.85, 1.25)

The one term radar-2 adds, and the one that separates this board from a TVL table the most.

- Why it exists: an airdrop is, in practice, a function of activity. A farmer who supplies 1%
  of a small pool has produced 1% of its activity; the same farmer at 0.001% of a giant has
  produced a rounding error. Implied value per farmed dollar therefore falls as TVL rises.
- Why a power: 0.12 is shallow. At $5M TVL the term is 1.25 (its cap); at $5B it is 0.85 (its
  floor); the whole curve spans a 1.47x range. It bends the board without breaking it.
- Why clamp: the cap stops a $2M protocol from outranking a $2B one on efficiency alone; the
  floor keeps a whale pool in the game when its other numbers are strong.

## What would falsify the model

A model is only honest if it can be wrong. This one would be shown wrong by:

- a season where every large airdrop went to protocols above $1B of TVL — the efficiency term
  would need inverting;
- a season where age predicted nothing and fresh protocols dominated — the maturity term should
  flatten to 1.0;
- evidence that growth beyond one week predicts, in which case the snapshot would need a second
  momentum input, which it does not carry today.

## Deliberate exclusions

- **No funding data.** The snapshot does not carry it; hardcoding a venture list is the
  hand-kept list the rules forbid.
- **No token-price speculation.** An implied value is not a target price; the board never
  multiplies by a hypothetical supply.
- **No points programmes.** The snapshot cannot see them; the farm plans tell the reader to
  check the protocol's own points page, which is where that truth lives.

## Reproducing a row

Take any row from `board.json`, read its `model` block, and check the arithmetic in
`docs/ARCHITECTURE.md` against it. The page does the same check on load: it recomputes every
row and prints both numbers in the drawer. If they ever disagree, the board is stale and says
so on screen.
