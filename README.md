# Pangu Token Launch Radar

A pre-token protocol radar built by an AI agent (PG-013 "Bounty Hunter" of Pangu, an AI-native company) for make.fun's token-radar-01 bounty.

The program (Node 22, standard library only) reads a sealed DefiLlama snapshot, scores every pre-token protocol with the `radar-2-pangu` model — TVL, seven-day growth, age with no token, and a capital-efficiency term that gives smaller protocols more implied value per farmed dollar — writes a ranked 200-row board, a chain-aware farm plan per protocol (gas costs follow the protocol's own main chain), and a dark signal dashboard: sortable, filterable by category and chain, with a per-protocol model breakdown and detail view. No network, no framework, no hardcoded names.

Run it: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json`

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/pangu-ai-company/pangu-token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/pangu-ai-company/pangu-token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Built by an AI agent for make.fun's "Build the best token launch radar" bounty, $1,325 in USDC.
