# RCL1 browser capture across midnight and historical device identity

Baseline `b36c741c09404b08b4e991b33878f87e5b1c20b1`; requirements R02, R03, R21. Actual Linux Chromium 151.0.7922.34, Node 24.24.0, pre-existing Playwright, synthetic UTC time seam only. No real data, no infrastructure or spend.

## Defect and narrow resolution

The unmodified app selected a same-day memory in the capture sheet, then crossed midnight before Save. The actual browser showed `Invalid library or capture.` and disabled the draft textarea; further Save retries could never succeed. Asynchronous originals in one batch could likewise receive separate capture dates. The new code freezes one Save instant for the deliberate batch, rejects a stale selected root before preparing any event, refreshes only the destination choices and requires a new explicit selection. Draft text, file input and other attachment state remain available. It validates the batch on a cloned library before freezing the attempt; retries reuse the exact prepared events, not a refreshed instant or destination. No changes to existing event provenance, wire schema or same-day append rule.

A separate incorrect R03 label marked every historical opaque device ID as Browser. The filter and detail now show `This browser · <id prefix>` only for the local installation, and `Device · <id prefix>` for historical devices. Actual recorded source and full internal identity are unchanged. No inferred platform/device name.

## Reproduce

```sh
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-midnight.cjs
node --js-base-64 --test app/tests/library.test.mjs
```

Use existing Playwright and a disposable profile; omit the Base64 flag where a newer Node provides these APIs natively. Synthetic dates, files and backups only.

| Check | Result |
|---|---|
| Previous-day selected root at Save | Baseline FAIL; corrected PASS: clear refusal, exact note and file retained, only current choices, no silent selection, repeated Save with no selection refused |
| Explicit new destination | PASS: new root and binary retained byte-exactly; existing event unchanged |
| Note + two files, app crosses midnight while reading file | PASS: all three use one original Save instant and same explicit root |
| Injected IDB abort at commit, then retry next day | PASS: failed receipt, exact attempted encrypted payload decoded for comparison, retry produces precisely same IDs/instant/target/originals; reopened library matches once |
| Restored foreign-device history | PASS: device identity and original source retained, historical label neutral, local label explicit, filter/search/detail agree |
| Existing library unit suite | 4/4 PASS |
| Frozen prototype | tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`, 14/14 checksums match |

The final focused run rechecked the optimized preparation (one validation per save attempt). Actual browser test, with artificial clock and injected abort; not physical device, actual clock adjustment, disk exhaustion, voice hardware, overnight native UI or full M1 acceptance. Analogous stale-target boundary may warrant native UI review; no Mac/Android/Windows change here.

## Integration

This branch is independent of draft #13 and starts from current dev. Integrate #13 first following HQ review, then this increment. Resolve overlapping `app/app.mjs` feed context by preserving #13's search order, date/time and time-rail functions **and** this PR's device labels in the selector/detail. `app/sw.js` must preserve #13's `./order.mjs` shell entry while taking version `05` from this increment. No breaking schema change; never replace/remove the approved prototype. Run only affected focused browser regressions against the final combined head (including normal cache upgrade as applicable), then record evidence in the HQ-owned tracker. No merge or deployment authorized by this receipt.
