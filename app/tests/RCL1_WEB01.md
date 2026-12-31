# WEB-01 · real local browser experience

Dependent review-only increment from [#15](https://github.com/suraj-singh12/recall/pull/15) at `d4209d6e4f42265ad3f041dd278ba17a8e582c27`. HQ `reports/Recall-M1.md` remains open. Scope: owner-authorized design fidelity and real local functionality, not M2, production release or deployment. Frozen v6.3 remains reference. R01–R05, R20/R21; existing unimplemented M2–M4 capabilities are absent rather than placebo controls.

## What changed

- Native HTML/CSS/ES modules remain appropriate for this bounded application: no bundler/framework dependencies, one local browser library, same version 1 encrypted recovery format. Existing `app/library.mjs` is unchanged. No network service, login, cloud AI or sync added.
- Matched the reference's light neutral surface, compact green primary action, 4/8/12/16/24 spacing tokens, 9px controls and 12px cards; tighter sidebar and mobile toolbar/bottom navigation. Accessible mobile Capture icon retains its button name.
- Today uses a compact one-row heading/date picker and summary above filters; actual distinct device count, thin chronological summary separators and no duplicated same-minute range. Current-year date omits redundant year; older years remain identifiable. All-day device/filter and Glance/Timeline controls remain one row on tested widths.
- Search is a real destination, including an empty query showing the local library; active navigation is accurate, global bar remains the one search input, results retain corrected newest-first/date behavior. Timeline rows show actual type/device context with bounded original previews. No fake fuzzy, OCR, voice/image search controls.
- Capture retains New memory default and today's direct root list, native file input, voice affordance and explicit Save; consistent secondary/file/destination styling. Focused detail retains source/time/device, original download, bounded desktop list and mobile previous/next/back with keyboard restore. Settings consolidates Appearance and Data & privacy, encrypted export/restore and Lock in consistent rows; plain wording, no fake controls.
- Shell07 includes changed UI; original local encryption, capacity, cross-midnight preparation, retry, and provenance behavior remains intact. Product diff limited to browser presentation/navigation and same-minute rail label; no changes to the frozen prototype or native paths.

## Actual evidence

31 December 2026, Linux x86_64, Node 24.24.0, existing Playwright and official Chrome for Testing headless 151.0.7922.34. Synthetic disposable profiles/loopback only. Earlier #15 core evidence reused. Rendered frozen v6.3 at 1200 MacBook and 320 Android and inspected the baseline/updated running app; local synthetic screenshots at 320/375/414/1200 and dark mode. The final owner-facing desktop/mobile screenshots use a real Python-served instance with four generated sample memories/seven captures; no dummy UI, personal content or public preview.

```sh
CHROME=/path/to/chrome-headless-shell node app/tests/browser.cjs
SHOTS=/path/to/existing/private/output CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-glance.cjs
node --test app/tests/order.test.mjs
BASELINE_APP=/path/to/b36c741/app TARGET_SHELL_VERSION=07 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-upgrade.cjs
```

| Check | Result |
|---|---|
| Existing full browser UI suite, once after presentation/navigation changes | PASS: actual capture/append, original bytes, stale-tab write refusal, synthetic recording/paste, search/date/device filters, focus, theme, offline restart, simulated mic denial/aborted write/retry, damaged/wrong-password refusal, restoration |
| Focused WEB-01 actual surface suite after shared responsive styling | PASS at 320/375/414/1200: compact heading/date and filters, no horizontal overflow, photo/voice Glance, search active nav/TL metadata, keyboard detail→Back focus, direct Capture choices, grouped Settings and Light/Dark, local capture and shell07 offline reload |
| Final same-minute rail label/date refinement | 2/2 deterministic ordering tests PASS; final real screenshots show nonduplicate same-minute label and compact reference-style current-year date |
| Final product direct normal shell03→07 | PASS normal waiting activation, old cache retired, corrected search, byte-identical encrypted export and exact decrypted account/device/event IDs/original, stopped server offline reopen/export |
| Owner render via actual Python local server | PASS 4 synthetic memories/7 captures, 1200×900 desktop and 375×900 mobile, no horizontal overflow |
| Frozen prototype | Exact tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`, original 14/14 checksums |

No redundant full-suite repeat after final copy-only changes; targeted order test/actual upgrade and owner render executed on final product. Width assertions and visual inspection are not a screen-reader/physical touch/device acceptance claim. Native OS chooser, real microphone, unsupported browsers, account/sync, later memory features and M1 acceptance remain separate gates. No paid services, CI dispatch or deployment.

## Run the local website candidate

Use a separate checkout; this dependent branch has not landed in dev or main. From an unused directory:

```sh
git clone --branch feature/rcl1-web01-fidelity --single-branch https://github.com/suraj-singh12/recall.git recall-web01-trial
cd recall-web01-trial
# For exact review, detach at the final dependent PR head recorded in the PR.
python3 -m http.server 4174 --bind 127.0.0.1 --directory app
```

Open `http://127.0.0.1:4174/` in a dedicated Chrome/Brave test profile; use synthetic data. If that port is in use, choose an unused local port and keep the same origin/profile afterward. `prototype/dist` is only the frozen concept, not this working app. Existing browser libraries must not be cleared or repurposed. Keep passphrase and encrypted backups separate. HQ should review this dependent increment against #15 then decide dev integration, never integrate these same source changes twice. No release approval inferred.

### Focused review follow-up · empty search copy

Initial reviewed candidate `6ff7dbf36043ef2f35e805a505f9507f1f7ac17a`. A blank all-date Search with an unmatched stale device ID is not reachable through the current normal UI: its filter options come exclusively from existing events and M2/deletion are absent. Actual reachable condition reproduced: an existing keyword result is hidden by selecting a different historical device; the original message said only “No matches. Try a different keyword or date.”. The revised copy explicitly explains the device scope and offers All devices or a different keyword. A genuinely empty library keeps its own honest copy. No stale-ID simulation, storage change or navigation change.

```sh
EMPTY_STATE_ONLY=1 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-glance.cjs
```

Actual Chromium 151 on the same synthetic disposable workflow: baseline targeted assertion FAIL; corrected PASS, including genuine empty library, restore, keyword match, selected other-device no-match and All devices restoring the result. Updated the inherited midnight test's matching copy assertion only; no midnight/full UI suite rerun. Retain shell07 because this is the same unpublished WEB-01 candidate; prior normal 03→07 upgrade evidence still applies to its unchanged cache implementation (no separate upgrade rerun for this copy-only revision). Populated screenshots unaffected. No product storage/engine or prototype changes.
