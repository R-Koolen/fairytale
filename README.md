# Fairytale · 童话

A small mobile-style web app for practising spoken **Mandarin Chinese**. Pick an everyday scene, then either work through **speaking missions** (goals to accomplish out loud, each with the question to ask to stay in control of the conversation) or **translation practice** (English sentences you say in Chinese). Tracks a daily scene-completion streak.

It's a single self-contained page — no build step, no server, no database. All of the practice content is **pre-generated once** with Claude into a static `content.json`, so at runtime the app is just static files.

## How it works

- **`Mission Planner.dc.html`** — the whole app: UI, screen flow, and logic in one file. It renders via a small client runtime (`support.js`) that loads React from a CDN.
- **`content.json`** — the pre-generated practice content: for every scenario and each mode (missions / translations) it holds several ready-made **versions**, so "generate new missions" serves a fresh set each time instead of repeating. Produced by the generator in `scripts/` (see below).
- At startup the app fetches `content.json`. If a scene isn't in the pack, it falls back to a small built-in set baked into the app, so it still works before the pack is generated.

There is **no live model call at runtime** and **no API key on the server** — the only time Claude is called is when you build the content pack on your own machine.

### Features

- **Surprise me** — a random scene, optionally filtered by difficulty.
- **Browse** — 14 themes, ~150 scenarios, filterable by difficulty.
- **Speaking missions** — practice → self-review → results, with reveal-on-demand Chinese + pinyin.
- **Translation practice** — say each English line in Chinese, reveal to check.
- **Streaks** — daily progress, stored in the browser's `localStorage`.
- **Build from a lesson** — *under development* (the button is present but disabled for now; it needs live generation, which the static build intentionally omits).

## Repository layout

```
Mission Planner.dc.html   the app (UI + logic)
support.js                the client runtime that renders it
content.json              generated practice content (create it with scripts/)
scripts/                  build-time content generator (Node)
DESIGN.md                 original design spec / handoff notes
```

## Build the content pack

The generator calls Claude once per (scenario × mode × version) and writes `content.json`. It runs **once**, on your machine — your API key only lives in your shell for the duration of the run.

```sh
cd scripts
npm install

# API access is billed via the Anthropic Console (console.anthropic.com),
# separately from any Claude.ai subscription. Create a key there first.
export ANTHROPIC_API_KEY=sk-ant-...        # PowerShell: $env:ANTHROPIC_API_KEY="sk-ant-..."

node generate-content.mjs --dry-run        # shows the plan + call count, no cost
node generate-content.mjs                  # generates content.json (resumable)
```

- **Cost:** ~1,190 calls for the default 5 versions ≈ **~$11–15 one-time** on `claude-sonnet-5` (cheaper on `claude-haiku-4-5`). You only pay again if you regenerate.
- **Resumable:** re-running fills any gaps and skips scenarios that are already complete. Progress is checkpointed to `content.json` as it goes.
- **Tunable via env:** `VERSIONS` (default 5), `MODEL` (default `claude-sonnet-5`), `CONCURRENCY` (default 6).

Commit the resulting `content.json` so it ships with the site.

## Run locally

The app uses `fetch`, so it must be **served over HTTP** — opening the file directly (`file://`) won't work. Any static server does:

```sh
npx serve .            # or: python -m http.server 8080
```

Then open the served URL. (For a nicer path you can rename `Mission Planner.dc.html` to `index.html`.)

> Fonts (Google Fonts) and React (unpkg) load from CDNs at runtime. This is fine for a normal deployment; only relevant if you need a fully offline/air-gapped or strict-CSP build, in which case vendor those assets locally.

## Deploy

It's a static site — serve `Mission Planner.dc.html` (or `index.html`), `support.js`, and `content.json` from any static host or behind any reverse proxy. No backend, no secrets, no runtime API calls. A hardened container setup can be added if you want to run it self-hosted.

## Credits

Design and copy per `DESIGN.md`. Practice content generated with Anthropic's Claude.
