# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

REST API + minimal static web UI that returns real-time Singapore bus arrival
times by proxying the **LTA DataMall `BusArrival` v3** endpoint. Node.js +
Express, no build step, no database.

## Commands

- `npm run dev` — start with nodemon (auto-reload) on `PORT` (default 3000)
- `npm start` — start without reload
- `npm run lint` — ESLint over `src` and `tests`
- `npm test` — run the Jest suite
- `npx jest tests/busArrival.transformer.test.js` — run a single test file
- `npx jest -t "computes minutes"` — run tests matching a name

## Environment

- `LTA_ACCOUNT_KEY` (required) — DataMall account key. `src/server.js` refuses
  to start without it. Copy `.env.example` → `.env` to set it locally.
- Tests do **not** need a real key: axios is mocked and `tests/setup.js`
  (wired via the `jest.setupFiles` config in `package.json`) injects a fake key
  before modules load. If you add a new test file that loads `src/`, this setup
  applies automatically — do not re-set the key per file.

## Architecture / request flow

`GET /api/bus-arrival/:busStopCode` flows through distinct layers — respect the
separation when extending:

1. `routes/busArrival.routes.js` — routing only.
2. `controllers/busArrival.controller.js` — validates the 5-digit stop code,
   reads `serviceNo` / `raw` query params, decides raw-vs-simplified.
3. `services/ltaDatamall.service.js` — the **only** place that talks to LTA;
   attaches the `AccountKey` header and normalises upstream failures into an
   `Error` with a `.status` (consumed by `middleware/errorHandler.js`).
4. `services/busArrival.transformer.js` — pure function, no I/O; converts LTA's
   raw payload into the simplified shape.

`config/env.js` centralises all env access — read config from there, never
`process.env` directly in feature code.

## Response contract

- **Default** (`/api/bus-arrival/:code`): simplified shape
  `{ busStopCode, services: [{ serviceNo, operator, arrivals: [{ estimatedArrival,
  minutesToArrival, load, wheelchairAccessible, busType }] }] }`.
- **`?raw=true`**: LTA's untouched JSON passthrough.
- **`?serviceNo=<no>`**: forwarded upstream to filter to one service.

## LTA DataMall specifics (when editing the transformer)

- A bus with `EstimatedArrival === ""` is **not in operation** — the transformer
  drops it from `arrivals`. Preserve this; don't emit phantom entries.
- `minutesToArrival` is clamped to `>= 0` (already-due buses show 0), and
  `transform(raw, now)` takes an injectable `now` — keep it injectable so tests
  stay deterministic. Never call `Date.now()` inside pure mapping helpers.
- Code decode maps live at the top of the transformer: Load `SEA/SDA/LSD`,
  Type `SD/DD/BD`, Feature `WAB`. Unknown codes fall through as-is (not dropped).

## Web UI

Static files in `public/` served by `express.static` in `app.js` (vanilla
HTML/CSS/JS, no framework/build). `public/app.js` calls the same JSON API and
renders the simplified shape — if you change the response contract, update it.
