# Web M1 · #29 · local deletion review

Base 9edaaf6ba5327194048b10a6064d09bdccc59c2f. Tested source aeb780c247e06639429ff375f8b9ec08cc0886c3.
Linux, Node 24.22.3 (plain Node lacks the Uint8Array codecs here), npm 11.19.1, existing Playwright and Chromium 156.0.8078.79. Synthetic fixtures only. From app/ run

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
node --js-base-64 --test tests/*.test.mjs
export CHROME=/usr/bin/chromium
SHOTS=/tmp/webshots node tests/browser.cjs
# Build the base app the same way in a separate directory first.
BASELINE_APP=/tmp/webbase/app/dist BASELINE_SHELL_VERSION=08-8c1d5ff6f585 node --js-base-64 tests/browser-upgrade.cjs
sha256sum dist/index.html dist/sw.js dist/assets/*
```

All passed. Build digests in command order (CSS then JS)

```
c42c9f3b1f93a628cb6f75169b7946346291572170fa0543384d73c4eb5095aa
8e1d5da66bfffea586aa72dfc2da8e03ec9a7168363ab99cf0980f4242f3a576
3acf91847fa372a72f4ad6a32669e09649fbbdc604cb8ce4f5b8d2febff8f9fd
0bd406e3b6e0c2dc3a518033196cf785226fbce3bc2c9afc25d3eaa0039872e2
```

R21 local scope only. A root ID binds appended originals. Removing the whole chain avoids orphaning or rewriting events. Unit tests reopen old and new encrypted snapshots and compare survivors. Browser tests cover filtered confirmation, safe initial focus, cancel and return, injected transaction abort and retry, stale writer refusal, offline reload, original download, invalid backup and recovery. Upgrade retained encrypted backup and exact bytes across service worker replacement. A stale reader can still see or export its snapshot until reloaded. No secure disk erasure, individual capture removal, remote tombstones or device revocation.

## Comparison and remaining gates

Compared loopback prototype/dist and optimized Today with synthetic data at 320, 375, 414 and 1200 CSS px. Search, add, Today, rail, device/view controls and cards retain their order. Narrow stacks cards and wide uses a sidebar. Reference has richer previews, time ranges and Patterns. Web lacks that parity. Checked light/dark confirmation at those widths for overflow. Red destructive action is separate from Download original. Narrow detail footer can wrap. Desktop emulation does not qualify physical touch, screen readers, actual disk exhaustion or other browsers.

- M1 R01–05, R07, R20–22. Browser input, paste, files, voice, append, Glance, exact search and local recovery exercised. Next review direct Today destinations and share entry, then rail, timestamp, filters, bounded detail, media, capacity and remaining keyboard/state comparisons.
- M2 R09–11, R21. Await shared account, replay, revocation and extension contracts. No transport changes here.
- M3 R05–08, R12–13, R15–17. Advanced search, extraction, reminders, annotation, source controls, packs and reading remain gated.
- M4 R08, R14, R18–19. Continuation and evidence-linked insights and patterns remain gated.
- M5 R20–22. Browser matrix, accessibility, recovery and zero-cost release qualification pending. Cross-cutting requirements apply throughout.

Revert the feature changes to remove the controls. No schema migration. Reverting code cannot restore deleted data.
