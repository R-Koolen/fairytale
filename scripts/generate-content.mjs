// Pre-generates the Fairytale content pack (content.json) by calling Claude once
// per (scenario × mode × version). Runs ONCE, on your machine, at build time —
// your API key never leaves this environment and never ships to the server.
//
// Usage:
//   npm install                 # in this scripts/ folder
//   export ANTHROPIC_API_KEY=sk-ant-...        (PowerShell: $env:ANTHROPIC_API_KEY="sk-ant-...")
//   node generate-content.mjs               # generate everything (resumable)
//   node generate-content.mjs --dry-run     # plan only, no API calls, no cost
//
// Config via env:
//   VERSIONS      versions per scenario+mode        (default 5)
//   MODEL         Claude model                       (default claude-sonnet-5)
//   CONCURRENCY   scenario-units generated in parallel (default 6)
//   HTML_PATH     path to the .dc.html source        (default ../Mission Planner.dc.html)
//   OUT_PATH      where to write content.json         (default ../content.json)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HTML_PATH = process.env.HTML_PATH || path.join(HERE, '..', 'Mission Planner.dc.html');
const OUT_PATH = process.env.OUT_PATH || path.join(HERE, '..', 'content.json');
const VERSIONS = parseInt(process.env.VERSIONS || '5', 10);
const MODEL = process.env.MODEL || 'claude-sonnet-5';
const CONCURRENCY = parseInt(process.env.CONCURRENCY || '6', 10);
const DRY_RUN = process.argv.includes('--dry-run');

// ---- Extract CATS + DINSTR straight from the app so there's one source of truth ----

function sliceLiteral(src, marker, open, close) {
  const start = src.indexOf(marker);
  if (start < 0) throw new Error('Could not find ' + marker + ' in ' + HTML_PATH);
  const s = src.indexOf(open, start);
  let depth = 0;
  for (let i = s; i < src.length; i++) {
    if (src[i] === open) depth++;
    else if (src[i] === close) { depth--; if (depth === 0) return src.slice(s, i + 1); }
  }
  throw new Error('Unbalanced ' + open + close + ' after ' + marker);
}

const html = fs.readFileSync(HTML_PATH, 'utf8');
// eslint-disable-next-line no-new-func
const CATS = new Function('return (' + sliceLiteral(html, 'const CATS', '[', ']') + ')')();
// eslint-disable-next-line no-new-func
const DINSTR = new Function('return (' + sliceLiteral(html, 'const DINSTR', '{', '}') + ')')();

// Unique scenarios keyed by lowercased English name (matches the app's lookup).
const scenarios = new Map(); // key -> { name, diff }
for (const c of CATS) {
  for (const s of c.scenarios) {
    const key = s.n.toLowerCase();
    if (!scenarios.has(key)) scenarios.set(key, { name: s.n, diff: s.d });
  }
}

// ---- Prompts (mirror the originals in the app, minus the raw-JSON instruction) ----

function missionPrompt(name, diff, avoid) {
  const avoidLine = avoid.length
    ? ' Make them clearly different from these already-used goals: ' + JSON.stringify(avoid) + '.'
    : '';
  return [
    'You generate speaking missions for a learner of Mandarin Chinese.',
    'The learner will complete these goals out loud in a separate AI conversation app, so each mission must require them to actively say something.',
    'Scenario: "' + name + '".',
    DINSTR[diff] || DINSTR.e,
    'Produce between 3 and 5 missions.',
    'Each mission is one short, concrete, actionable goal that fits this scenario. Be specific (e.g. "order noodles", not "order food").',
    'IMPORTANT: The AI conversation partner the learner talks to is trained to ALWAYS end its turn with a question and to lead the conversation. To stay in control and actually get to accomplish their goal, the learner must drive by ASKING questions. For EACH mission, also provide the question the learner should ASK the partner to open up the chance to accomplish that goal and keep control. (Example: to accomplish the goal "say your name", the learner should first ASK "What is your name?", which naturally prompts the partner to ask their name back.)',
    'For each mission give: "en" (the goal in plain English as a short imperative, e.g. "Say your name."), "qEn" (the question to ask, in short plain English), "qZh" (that question as one short sentence in Simplified Chinese), "qPinyin" (its pinyin with tone marks), "zh" (one short simple sentence in Simplified Chinese the learner could actually say to accomplish the goal), and "pinyin" (Hanyu Pinyin with tone marks for that zh sentence).',
    'Also give the scenario name in Simplified Chinese ("scenarioZh") and its pinyin ("scenarioPinyin").',
    avoidLine
  ].join(' ');
}

function translationPrompt(name, diff, avoid) {
  const avoidLine = avoid.length
    ? ' Make them clearly different from these already-used sentences: ' + JSON.stringify(avoid) + '.'
    : '';
  return [
    'You create translation practice for a learner of Mandarin Chinese.',
    'Scenario: "' + name + '".',
    DINSTR[diff] || DINSTR.e,
    'Produce between 4 and 6 sentences.',
    'Give short, natural English sentences the learner could actually say in this scenario, for them to translate into Chinese themselves.',
    'For each sentence give: "en" (the English sentence, something a learner would really say here), "zh" (a natural Simplified Chinese translation), and "pinyin" (Hanyu Pinyin with tone marks).',
    'Also give the scenario name in Simplified Chinese ("scenarioZh") and its pinyin ("scenarioPinyin").',
    avoidLine
  ].join(' ');
}

const missionSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['scenarioZh', 'scenarioPinyin', 'missions'],
  properties: {
    scenarioZh: { type: 'string' },
    scenarioPinyin: { type: 'string' },
    missions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['en', 'qEn', 'qZh', 'qPinyin', 'zh', 'pinyin'],
        properties: {
          en: { type: 'string' }, qEn: { type: 'string' }, qZh: { type: 'string' },
          qPinyin: { type: 'string' }, zh: { type: 'string' }, pinyin: { type: 'string' }
        }
      }
    }
  }
};

const translationSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['scenarioZh', 'scenarioPinyin', 'sentences'],
  properties: {
    scenarioZh: { type: 'string' },
    scenarioPinyin: { type: 'string' },
    sentences: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['en', 'zh', 'pinyin'],
        properties: { en: { type: 'string' }, zh: { type: 'string' }, pinyin: { type: 'string' } }
      }
    }
  }
};

// ---- Load existing pack (resume) ----

function emptyPack() { return { missions: {}, translations: {} }; }
let pack = emptyPack();
if (fs.existsSync(OUT_PATH)) {
  try { pack = { ...emptyPack(), ...JSON.parse(fs.readFileSync(OUT_PATH, 'utf8')) }; }
  catch { console.warn('Existing content.json is unreadable — starting fresh.'); }
}

// Build the work list: one unit per (scenario, mode) still missing versions.
const units = [];
for (const [key, { name, diff }] of scenarios) {
  for (const mode of ['missions', 'translations']) {
    const have = pack[mode][key]?.versions?.length || 0;
    if (have < VERSIONS) units.push({ key, name, diff, mode, have });
  }
}

console.log(`Scenarios: ${scenarios.size} | modes: 2 | versions each: ${VERSIONS}`);
console.log(`Target calls: ${scenarios.size * 2 * VERSIONS} | already done: ${scenarios.size * 2 * VERSIONS - units.reduce((n, u) => n + (VERSIONS - u.have), 0)}`);
console.log(`Remaining calls this run: ${units.reduce((n, u) => n + (VERSIONS - u.have), 0)} across ${units.length} scenario-units`);
console.log(`Model: ${MODEL} | concurrency: ${CONCURRENCY} | output: ${OUT_PATH}`);

if (DRY_RUN) {
  console.log('\n--dry-run: no API calls made. Sample unit:', units[0]);
  process.exit(0);
}
if (units.length === 0) { console.log('\nNothing to do — pack is already complete.'); process.exit(0); }

// ---- Claude call ----

const { default: Anthropic } = await import('@anthropic-ai/sdk');
const client = new Anthropic(); // reads ANTHROPIC_API_KEY

function parseJson(text) {
  let t = String(text || '').trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) t = t.slice(a, b + 1);
  return JSON.parse(t);
}

async function callClaude(prompt, schema, attempt = 0) {
  try {
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 2000,
      thinking: { type: 'disabled' },
      messages: [{ role: 'user', content: prompt }],
      output_config: { format: { type: 'json_schema', schema } }
    });
    const text = res.content.find(b => b.type === 'text')?.text || '';
    return parseJson(text);
  } catch (e) {
    if (attempt < 2) { await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); return callClaude(prompt, schema, attempt + 1); }
    throw e;
  }
}

let done = 0;
const totalCalls = units.reduce((n, u) => n + (VERSIONS - u.have), 0);
const failures = [];

async function runUnit(u) {
  const entry = pack[u.mode][u.key] || { zh: '', pinyin: '', versions: [] };
  pack[u.mode][u.key] = entry;
  for (let v = entry.versions.length; v < VERSIONS; v++) {
    const avoid = entry.versions.flat().map(x => x.en);
    const isMissions = u.mode === 'missions';
    const prompt = isMissions ? missionPrompt(u.name, u.diff, avoid) : translationPrompt(u.name, u.diff, avoid);
    const schema = isMissions ? missionSchema : translationSchema;
    try {
      const data = await callClaude(prompt, schema);
      const list = isMissions ? data.missions : data.sentences;
      if (!Array.isArray(list) || !list.length) throw new Error('empty list');
      entry.versions.push(list);
      if (!entry.zh && data.scenarioZh) entry.zh = data.scenarioZh;
      if (!entry.pinyin && data.scenarioPinyin) entry.pinyin = data.scenarioPinyin;
    } catch (e) {
      failures.push({ key: u.key, mode: u.mode, version: v + 1, error: e.message });
      console.error(`  ✗ ${u.name} (${u.mode}) v${v + 1}: ${e.message}`);
    }
    done++;
    if (done % 20 === 0 || done === totalCalls) {
      console.log(`  … ${done}/${totalCalls} calls`);
      writePack(); // periodic checkpoint so a crash never loses progress
    }
  }
}

function writePack() {
  fs.writeFileSync(OUT_PATH, JSON.stringify(pack) + '\n');
}

// Simple concurrency pool over scenario-units.
async function pool(items, n, fn) {
  const queue = items.slice();
  const workers = Array.from({ length: Math.min(n, queue.length) }, async () => {
    while (queue.length) await fn(queue.shift());
  });
  await Promise.all(workers);
}

console.log('\nGenerating…');
await pool(units, CONCURRENCY, runUnit);
writePack();

console.log(`\nDone. Wrote ${OUT_PATH}`);
if (failures.length) {
  console.log(`${failures.length} call(s) failed — re-run this script to fill the gaps (it's resumable).`);
  process.exitCode = 1;
} else {
  console.log('All versions generated successfully.');
}
