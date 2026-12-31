# RCL1 browser search ordering · regression receipt

Date: 31 December 2026. Baseline `b36c741c09404b08b4e991b33878f87e5b1c20b1`. Requirements R03/R05. No new platform capability claims, deployment, paid service or changes to the approved prototype. Existing PRs #7/#8 are integrated; #10/#11/#12 remain separate qualification workstreams.

### Reproduced on the actual application

Linux x86_64, Node 24.24.0, project-available Playwright, official Chrome for Testing headless shell `151.0.7922.34`. The installed browser wrapper had no executable; Playwright's CDN returned 403; the same official Chrome for Testing archive was available directly, downloaded into a temporary directory. No global installation. All inputs synthetic; loopback only.

Restored a genuine v1 fixture composed of three matching note captures across 28 and 29 February 2020, with an append to the latter day's memory. The original browser displayed the earlier root as the new memory's search preview; Timeline returned `older`, `new root`, `newest append` (ascending), labelled `10:00`, `10:00`, `11:00` with no date. That made two distinct days indistinguishable in the list. The associated test failed against the unmodified baseline.

### Narrow correction and checks

Search now uses descending UTC instant, then ID to resolve equal instants, grouping by the most recent matching capture. All-date search previews and Timeline rows include local captured date and time. The group time rail still describes the chronological range. Today/historical single-day reading order and time-only labels are unchanged. Added a module to static shell cache 04 so offline reopening can load it. Existing controls/design and store protocol untouched.

From root with existing Playwright and installed free Chromium-compatible executable:

```sh
node --test app/tests/order.test.mjs
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-order.cjs
CHROME=/path/to/chrome-headless-shell node app/tests/browser.cjs
```

Node versions supporting Base64/hex natively can omit `--js-base-64` if unavailable.

| Check | Observed |
|---|---|
| Deterministic order/tie and mixed ISO precision, Today unchanged | 2/2 Node tests PASS |
| Search Glance, Timeline and date labels, 2 memories/3 captures | PASS, newest append first; both 10:00 captures have distinct dates |
| Responsive widths 320/375/414/1200, keyboard detail, day order, canceled draft not saved, encrypted restore/offline reload | PASS in the focused real browser suite |
| Existing real browser suite | PASS: theme and keyboard, capture + append, exact original download, stale tab, synthetic mic, layouts, offline restart, dates, focus, device filter, paste, denied mic, aborted write and retry, wrong passphrase/tamper refusal and restored reopen |
| Prototype | original tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`, 14/14 checksums match |

No physical devices, native file-picker operation, actual microphone, assistive technology, or full visual parity measured in this increment. Responsive assertions are DOM width checks, not visual acceptance. No release or M1 acceptance. HQ should review this small change, perform remaining platform-specific checks, and update the authoritative tracker at integration. Revert this increment if rejected; no storage format change or migration.

### Follow-up: real shell 03 → 04 upgrade

Same Linux/Node/Chrome runtime. Serve the untouched `app/` at `b36c741c09404b08b4e991b33878f87e5b1c20b1` and the corrected `app/` at `3fea2bcb5356aa507c24842f8d3d14dbb723d249` from one loopback origin, using a dedicated persistent browser profile. With the corrected checkout current:

```sh
BASELINE_APP=/path/to/b36c741/app CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-upgrade.cjs
```

PASS: restored a synthetic two-day library with a five-byte binary original under shell 03, exported the encrypted snapshot, confirmed old identical time labels, served shell 04 and called the ordinary registration update. Confirmed 04 waiting while the original client remained open, both caches present, old client unchanged. Closed the final controlled client while browser stayed open, observed normal activation through Chromium's read-only ServiceWorker events, confirmed cache 03 retired. Reopened the app under 04: newest date first, date+time labels; exported encrypted bytes were identical to the original snapshot, decrypted account/device/event IDs and all original bytes matched. Closed browser and stopped server; reopened the same profile offline, unlocked, verified the corrected search and byte-identical encrypted export. No forced activation, service-worker storage change or real data. Initial attempt closing the entire browser immediately after update timed out checking the controller after relaunch even though cache 03 had retired; the qualifying run explicitly waited for normal activation after closing the last controlled client before testing offline restart. This verifies one normal 03→04 upgrade, not all browser shutdown/update races. No product code changes in the follow-up.
