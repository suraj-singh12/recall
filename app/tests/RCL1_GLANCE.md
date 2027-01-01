# RCL1 Glance card correction · separate follow-up to combined reconciliation

31 December 2026. Pure integration checkpoint `be88d85bddb029a4bfc51b37e72c08cc40abee5c` preserved both reviewed histories and passed combined functional regressions. This is a separate bounded R03/UI correction after independent actual visual inspection, not part of conflict reconciliation. Frozen v6.3 was rendered at 1200 MacBook and 320 Android; its cards have compact media, concise metadata and a device footer. The real browser cards omitted device context, filled the desktop row as one 912.7 px card and used repeated large generic note icons, pushing actual media out of the mobile view.

## Correction

- Keep existing Glance card button, excerpt, time/count/type metadata and detail navigation. No new view or feature.
- Add a restrained footer showing actual neutral device labels from the filtered captures (first two displayed, further distinct devices counted); local device identified without assuming other platforms.
- Replace repetitive generic placeholders with up to two real photo previews and a compact voice indicator when relevant. Text/file/link-only cards need no redundant icon block. No original or playback behavior changed.
- Use bounded desktop grid columns, one mobile column, and consistent compact spacing. Retain existing type/color/button vocabulary and Timeline UI. Shell version 06 caches the changed product assets.

## Evidence

Actual Linux Chrome for Testing 151.0.7922.34, Node 24.24.0, existing Playwright. Synthetic grouped notes, photo, voice and two opaque historical devices from actual v1 backup; local keyboard capture in real UI. Generated synthetic image/silent original only; private screenshots kept out of the repo. Baseline visual harness initially failed because Node Buffer view conversion under the older Uint8Array flag produced inconsistent synthetic bytes; using standalone Uint8Array copies (matching browser file ingestion) fixed fixture generation, confirmed decrypted roundtrip before restore. This was test data construction, not an app defect.

```sh
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-glance.cjs
# Optional private screenshot destination (create beforehand):
SHOTS=/tmp/recall-glance-review CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-glance.cjs
```

The baseline screenshots compared the original combined UI with v6.3 at 320/1200; final screenshots rendered the correction with a valid visible synthetic 48px image.

| Check | Observed |
|---|---|
| 1200px one-card Glance | before 912.7×209.5 px; after 294.9×193 px |
| 320px one-card Glance | before 296×235 px; after 296×189 px |
| Actual mixed-media previews | PASS: decoded 48px photo visible, voice indicator; repeated note placeholders removed |
| Historical device metadata, filter, keyboard detail | PASS, two actual labels; filtered card only selected device; photo then voice detail and Escape restores card focus |
| Local keyboard capture and compact text-only card | PASS, saved via Enter; card identified as This browser, no empty preview block |
| Shell06 offline reload after capture | PASS, same profile unlock, 2 memories/6 captures and local label retained |

Reviewed actual screenshots: calmer card hierarchy, visible media, short device footer and no overflow. This is targeted Glance comparison, not full design parity or physical assistive technology sign-off. Prior direct shell03→05 upgrade and combined behavior checks remain in the integration receipt; new shell06 offline reopening and subsequent direct historical upgrade both passed. No full-suite repeat, no paid service, deployment, CI dispatch, product release or M1 acceptance. Prototype remains immutable; HQ must review this separate visual commit on the combined candidate.

### Final shell 03 → 06 follow-up

31 December 2026, final reviewed product source `b407b3f4a845d1dfa8a1f766ab3c78b605683885`. The existing upgrade harness now also accepts `TARGET_SHELL_VERSION=06`. One targeted actual Linux Chromium 151.0.7922.34 run, Node 24.24.0, baseline dev `b36c741` app/ and final candidate app/ on the same loopback origin, synthetic disposable profile:

```sh
BASELINE_APP=/path/to/b36c741/app TARGET_SHELL_VERSION=06 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-upgrade.cjs
```

PASS: shell06 waited for final old controlled client to close, normal activation retired shell03, corrected search order/date labels, complete encrypted export remained byte-identical; decrypted account/device/event identities and binary original matched. Server stopped, same profile reopened and unlocked offline, corrected search and byte-exact export retained. No forced activation, product files modified, redundant full-suite run or physical acceptance claim. This test/evidence follow-up closes the directly observed normal browser cache upgrade gate for the final reviewed product tree; other shutdown races and physical gates remain distinct.
