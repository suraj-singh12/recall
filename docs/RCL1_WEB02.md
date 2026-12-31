# WEB-02 · React / TypeScript / Vite production candidate

## Scope and architecture

Owner explicitly requested modern framework implementation after WEB-01. This dependent review branch starts at exact [#20](https://github.com/suraj-singh12/recall/pull/20) `02e7e08027caa8b7e81dd3755c20131627f3ca7d`; the parent branch and `dev`/`main` are untouched. Frozen v6.3 remains authoritative. M1 local-browser functionality only; absent later account/sync/AI/extraction/Patterns surfaces are not represented as working. No new server or release.

The old DOM string renderer is removed. The actual React SPA has typed App/Gate/Modal, navigation and memoized Feed, Capture, Detail, and settings/restore components. React state drives real views; one document/origin, no iframe, wrapper or legacy fallback. `app/library.mjs` and its encrypted IndexedDB namespace, snapshot format, event IDs/provenance, validation, crypto and atomic compare-and-swap store remain byte-for-byte unchanged. Typed declaration files reflect those existing contracts. Capture uses one deliberate Save instant, validates/seals before freezing, retains prepared events only for actual write retry; canceled/failed drafts and original bytes follow the existing behavior. Detail object URLs are scoped to the current original and revoked on change/unmount; layout effect updates before paint so navigation cannot expose the previous original. No second permanent library. Existing WEB-01 styles, layout and icons reproduced as React components using the same CSS. Feed memoizes filtering/grouping and uses indexed groups rather than a repeated timeline scan; actual search remains local exact keyword matching.

Vite production build is content-hashed, minified, no source maps emitted, static `app/dist`. Generated service worker caches the root/index and hashed assets; version `08-<content hash>`, normal waiting until old controlled client closes, old same-scope shell retired, unrelated caches retained. No forced reload or app data rewrite. Prior origin/profile migration verified with actual WEB-01 shell07 and final build.

## Reproducible toolchain

Official registry metadata queried 31 December 2026 via `npm view <package> dist-tags.latest --registry=https://registry.npmjs.org`. Exact pinned stable React/ReactDOM 19.3.1, TypeScript 7.1.2, Vite 8.4.6 (official metadata Node `^20.19.0 || >=22.12.0`), React type declarations 19.3.4/19.3.0. Node 24.24.0, npm 11.21.3 tested on Linux. Runtime dependencies only React/ReactDOM, no router/state library/extra UI toolkit; native JSX compilation by Vite. Strict `tsc --noEmit`, no unchecked index access. Temporary Prettier 3.10.3 was used to format source and is not a project dependency. Official registry lockfile, all resolved URLs under registry.npmjs.org, 23 packages installed; no install lifecycle scripts executed (`--ignore-scripts`; an optional package declares an install script), no global install, no paid service. Clean `npm ci --offline --ignore-scripts` reproduced the same four build artifact SHA-256 values byte-for-byte.

### Owner local launch

In a new checkout, using Node >=22.12 (Node 24 verified):

```sh
git clone --branch feature/rcl1-web02-react --single-branch https://github.com/suraj-singh12/recall.git recall-web02-trial
cd recall-web02-trial
# Detach at the exact reviewed PR head before testing.
npm --prefix app ci --ignore-scripts --no-audit --no-fund
npm --prefix app run build
npm --prefix app run preview
```

Open `http://127.0.0.1:4174/` in a dedicated Chrome/Brave test profile. Actual Vite preview at 4174 tested; use same origin/profile to preserve a compatible prior library, back up first. Do not use `prototype/dist` or serve the raw TypeScript directory. If port 4174 is occupied, preserve the existing service and use a different fixed loopback port for a separate trial. No hosting/public preview.

## Actual test evidence

31 December 2026, Linux x86_64, official Chrome for Testing 151.0.7922.34, existing Playwright, generated synthetic records and disposable profiles only. Existing browser harnesses now serve `app/dist` for production testing. Reproduce from repository root after `npm --prefix app run build`:

```sh
CHROME=/path/to/chrome-headless-shell node app/tests/browser.cjs
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-glance.cjs
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-midnight.cjs
CAP_ONLY=1 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-midnight.cjs
BASELINE_APP=/path/to/02e7e08/app BASELINE_SHELL_VERSION=07 TARGET_SHELL_VERSION=08 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-upgrade.cjs
BASELINE_APP=/path/to/02e7e08/app CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-performance.cjs
```

| Check | Observed |
|---|---|
| Strict TypeScript + optimized production Vite build | PASS, clean offline lockfile reinstall reproduced exact assets |
| Actual existing full browser UI suite on compiled SPA | PASS: create/unlock, capture/append, exact original, stale tab refusal, synthetic mic/paste, device/date/search, theme/focus, offline restart, restore and wrong passphrase/tamper/abort/retry |
| Focused React responsive surface | PASS at 320/375/414/1200: direct choices, search nav/Timeline, Glance, source/device filter, grouped settings Light/Dark, keyboard detail/back/capture; photo→voice detail exact-byte downloads, hashed shell08 offline reload. Final focused rerun after object-URL layout-lifetime clarification; no full regression repeat |
| Stale destination, midnight batch, failed DB write and retry | PASS unchanged draft/bytes/IDs/instant/target; original labels neutral, restart persisted |
| Aggregate serialized capacity | PASS zero DB puts on refusal, editable draft/file, smaller re-selection one commit, previous originals retained |
| Direct WEB-01 shell07 → final hashed shell08 | PASS normal waiting/activation, old cache retired; byte-identical encrypted backup, exact decrypted account/device/event identities/original, server stopped + same profile offline open/unlock/search/export. Rerun on final content hash after object-URL clarification |
| Actual Vite preview at fixed loopback 4174 | PASS capture, close/reopen same disposable profile, unlock and exact search; preview stopped, profile deleted |
| Frozen prototype | Original tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`, 14/14 original checksums |

Private synthetic screenshots of final real UI at 320/375/414/1200 and settings/capture/timeline/detail/light-dark inspected; not embedded in repository. No new visual design versus approved WEB-01.

### Representative performance, honest limits

300 generated notes, each query matched 60 memories. Same host/browser, same fixture, sequential isolated profiles. First query separately; five warm queries measured wall-clock from Playwright input dispatch to expected result DOM, includes automation overhead, not a true device latency guarantee. First attempted in-page RAF instrumentation timed out; revised transparent wall-clock comparison succeeded once.

| | WEB-01 | WEB-02 |
|---|---:|---:|
| Median warm query (ms) | 142.0 | 82.5 |
| First query (ms) | 240.0 | 201.2 |
| Total static source/build bytes (raw) | 45,242 | 254,853 |
| Sum individually gzip-compressed bytes | 15,457 | 79,858 |

Warm samples (ms): old 142,114.1,247.4,105.3,216.7; new 72,77.2,99.3,82.5,167.7. Vite build after clean cache install: 473 ms reported bundling (not typecheck/install time); JS 242.90 kB minified / 76.86 kB gzip; CSS 10.30 kB / 3.13 kB; bundle larger than dependency-free WEB-01 as expected. No guarantee of universal speedup, physical timing or tiny initial download. Optimize future features based on actual profiling, no speculative splitting of this small app.

Initial reviewed build hashes (`30a0bacb`):

- `index.html`: `87306a038245f75d71d26dc5b4aff4c2a15e896e43866b97afa60c1d3788363d`
- `sw.js`: `495dc62e0379922fe541f1e40caf4f2349a64593fda61df6809e7ca8498f44f2`
- `assets/index-B4T3dOgt.css`: `19d025b92339769388324ea586434122f897290fe0bd57a4053c79e5a1013c87`
- `assets/index-BfXbunj_.js`: `f5c68022d2ac06c5521654c389e64b01e02585e7d7b84e7a631fb6812cca4b73`

No actual microphone permission/hardware, physical screen-reader/touch, all update/shutdown races, other browser/OS qualification, production key management, accounts/sync or M1 acceptance claim. Draft only; HQ review and separate integration required; do not merge the same parent fixes twice. No release, CI dispatch, deployment, paid service or cloud AI.

## Independent review follow-up · gate action concurrency

Reviewed source `30a0bacbd65280328e335aa10bbcdfeda9de473b`. Actual production browser reproduced Restore still enabled while PBKDF create was deliberately paused. Corrected secondary Gate Restore disabled while busy and `show` refuses concurrent dialog opening through the existing running guard; no engine, wire format or other navigation change. Actual focused gate test (`GATE_ONLY=1 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-glance.cjs`) failed at baseline, then PASS: Restore disabled, attempted click opens no modal, zero competing writes, derivation resumed and one empty library committed. Existing `browser-order.cjs` production test also PASS on final revision: cross-day latest append/Glance, Timeline date/order, Today chronological order, all four widths, keyboard detail, encrypted restore and offline reopen.

Final strict TypeScript and Vite build PASS, direct normal WEB-01 shell07→08-d8b9c12bfc73 real-browser upgrade rerun PASS: old controlled client closed/old cache retired, unchanged encrypted backup and original event identities/bytes, corrected search and offline reopen/export. No repeat of unchanged full browser suite, capacity or timing comparison. Original receipt measurements/lockfile reproducibility refer to reviewed initial candidate; final change is only gate button/guard, tests and documentation. Final static build measured JS 242.92 kB (76.86 kB gzip), CSS unchanged. Final tested artifact hashes:

- `index.html`: `3eee8bdb04c728a9ddc0fdd2b4806fcabcd8942311dae37d7c38afd216699917`
- `sw.js`: `d90e9b107619a8c190c5f04fc0c3d57b4c40b3d7d1778898fe481526979aad45`
- `assets/index-B4T3dOgt.css`: `19d025b92339769388324ea586434122f897290fe0bd57a4053c79e5a1013c87`
- `assets/index-CsZdFDF3.js`: `f7124b6f71cb3eb56e58b4c0c7548317dc92adac091a506ecf6d362bd6f0c751`

No physical acceptance claim, deployment, CI dispatch or merge.
