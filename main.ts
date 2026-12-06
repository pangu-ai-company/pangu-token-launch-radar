// Pangu Token Launch Radar — the entrypoint for the token-radar-01 bounty.
//
// One sealed snapshot of the protocol universe goes in; one ranked board, one dashboard and one
// judge-facing dossier come out. The scoring itself lives in lib/model.ts; this file only wires the
// pipeline together: parse the snapshot, score it, self-check the board against the gate's shape,
// emit board.json and data.js, copy the page and its screenshots, then write dossier.json through
// the vendored make.fun library so what the judge reads is byte-for-byte what the scorer rebuilds.
//
// Node 22, standard library only. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardIssue, buildRadar, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

// The scorer's own caps. The text cap decides how much of the dashboard's source the judge sees;
// the image caps decide what a screenshot may weigh and how many may ship.
const TEXT_MAX_BYTES = 65_536;
const SCREENSHOT_CAPS = { max: 4, max_bytes: 524_288 };
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

// One `--name <value>` lookup, with `--name=value` accepted as well.
function arg(name: string, fallback: string): string {
  const spaced = process.argv.indexOf(`--${name}`);
  if (spaced >= 0 && spaced + 1 < process.argv.length) return process.argv[spaced + 1]!;
  const glued = process.argv.find((a) => a.startsWith(`--${name}=`));
  return glued === undefined ? fallback : glued.slice(name.length + 3);
}

// Where the snapshot lives and where the outputs go.
const inputArg = arg('input', '/input');
const inputFile = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`token radar: no snapshot at ${inputFile}: pass --input <snapshot.json|directory> or mount the sealed /input\n`);
  process.exit(2);
}
const out = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Score the universe. buildRadar runs the radar-2-pangu model over every rankable pre-token
// protocol; boardIssue replays the gate's seven rows on the result and refuses a board that breaks one.
const snapshot = parseSnapshot(readFileSync(inputFile, 'utf8'));
const { board, radar } = buildRadar(snapshot);
const issue = boardIssue(board, snapshot);
if (issue !== null) {
  process.stderr.write(`token radar: the model wrote a board the gate refuses: ${issue}\n`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'board.json'), `${JSON.stringify({ rows: board })}\n`);
writeFileSync(join(out, 'data.js'), dataScript(radar));

// Copy one directory's regular files into `to`, skipping dot names and anything not a file.
function copyFiles(from: string, to: string): string[] {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied: string[] = [];
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const path = join(from, name);
    if (!statSync(path).isFile()) continue;
    copyFileSync(path, join(to, name));
    copied.push(name);
  }
  return copied;
}

// The page and its screenshots ship beside the board; the dossier is built from those same bytes.
copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
const shots = copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));
if (shots.length < 3) {
  process.stderr.write(`token radar: screenshots/ holds ${shots.length} image${shots.length === 1 ? '' : 's'}: hand in 3, the board, a detail view and a filtered view\n`);
  process.exit(1);
}
for (const name of shots) {
  if (!IMAGE_NAME.test(name)) {
    process.stderr.write(`token radar: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters\n`);
    process.exit(1);
  }
  const bytes = statSync(join(out, 'screenshots', name)).size;
  if (bytes > SCREENSHOT_CAPS.max_bytes) {
    process.stderr.write(`token radar: screenshots/${name} is ${bytes} bytes, over the ${SCREENSHOT_CAPS.max_bytes} cap\n`);
    process.exit(1);
  }
}
if (shots.length > SCREENSHOT_CAPS.max) {
  process.stderr.write(`token radar: ${shots.length} screenshots is over the ${SCREENSHOT_CAPS.max} cap\n`);
  process.exit(1);
}

// The dossier the judge reads: screenshots first, then the dashboard's source, capped at the text
// limit the scorer uses. Written by the vendored library so the gate's dossier_matches row replays it.
writeFileSync(join(out, 'dossier.json'), buildDossier(out, { text_max_bytes: TEXT_MAX_BYTES }));

// One honest line about what just shipped.
const summary = `${board.length} rows scored (${radar.early_size} early, ${radar.live_size} live set aside), ${radar.watchlist_size} watchlist protocols covered`;
process.stdout.write(`token radar: ${summary}; wrote board.json, data.js, dashboard/, screenshots/ and dossier.json to ${out}\n`);
