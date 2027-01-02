# Recall web · M1 local evidence

Issue [#29](https://github.com/suraj-singh12/recall/issues/29) remains open. This checkpoint covers the integrated browser app at `3b842d0aa7b4892cd346da4d242759f085152270` after [review 35](https://github.com/suraj-singh12/recall/issues/29#issuecomment-8310547630). App tree `574281b5eaa75eef9447f8dd746dfd238fb38e7e`. The new pressure test is at `0216dbb72091ad56d2696c38fd07baa1a34e17bb`. Only tests and documentation change in this increment.

## Reproduce the incremental checks

Linux, Chromium 156.0.8078.79, existing Playwright and Node 24.22.3 with the base64 flag. Synthetic library, loopback only, no remote service. From a clean checkout of this evidence revision with app dependencies installed, build the previous dev in a separate directory. Both builds used the same dependency tree.

```sh
baseline=$(mktemp -d)
git archive 3c20848d58dffa3967ee0105324c56a1b3bb8bf9 app | tar -x -C "$baseline"
ln -s "$PWD/app/node_modules" "$baseline/app/node_modules"
npm --prefix "$baseline/app" run build
sha256sum -c prototype/SHA256SUMS
cd app
npm run build
sha256sum dist/index.html dist/sw.js dist/assets/*
export CHROME=/usr/bin/chromium
BASELINE_APP="$baseline/app/dist" BASELINE_SHELL_VERSION=08-fa10dadb1183 node --js-base-64 tests/browser-upgrade.cjs
CAP_ONLY=1 node --js-base-64 tests/browser-midnight.cjs
PRESSURE_ONLY=1 node --js-base-64 tests/browser-midnight.cjs
```

The rebuilt baseline matched all [four R05 digests](RCL_WEB_SEARCH.md). Reused the exact [#43 build](RCL_WEB_PROVENANCE.md) after verifying its integrated app tree. All 14 frozen checks passed with tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`.

```
aff2ad08d34cc0bf93e9f2d9e4208dc1aadbdfe49e13dbcfbf31621af2b84fb6  dist/index.html
57745eb975c3f7c7fab29b188dfb1c2321d2aa08736342ea88beb52245b0df67  dist/sw.js
c2b36768f4990d0a10133e0bc6d4d42f2db3d3e20eb63eaf8c1a20666257193e  dist/assets/index-B4DMYxd8.css
790b65ee4027c3bce46b6e6090d01062b897517b9f2e1323bde5c189b9373eef  dist/assets/index-G2yrxr_m.js
```

| Test | Observed |
|---|---|
| Upgrade | Shell 08-1e901a94160c waited until the old client closed. The old cache retired, the encrypted export stayed byte-identical and originals reopened offline. |
| Serialized capacity | With 23 MiB of originals already present, a 2 MiB attachment and note exceeded the serialized limit. Zero puts. Draft and selected file remained editable. Replacing the attachment committed once and preserved all earlier events. |
| Browser quota and termination | Chromium allowed a cached database to exceed a late quota override. Applying a 1 MiB origin quota before the first write produced a repeatable refusal. The stored ciphertext was unchanged. After increasing quota to 32 MiB the same pending append saved once. Forced termination of the disposable renderer after the new capture count appeared, followed by a fresh offline browser process on the same profile, preserved the root, destination and all 2 MiB of appended bytes. Final test passed twice. |

A simulated origin quota does not exhaust a physical disk. The crash occurred after commit. No recovery guarantee for unsaved drafts, mid-write power loss or browser eviction.

## Requirements and residual checks

Earlier receipts apply to their pinned sources. No broad suite rerun or platform acceptance is implied.

| Requirements | Browser evidence and remaining scope |
|---|---|
| R01–02, R07 | [Capture and reconciliation](RCL_WEB_CAPTURE.md), [native input boundary and recording](RCL_WEB_PROVENANCE.md). Explicit web intake, append, draft review, WebM and MP4/Opus downloads. Real microphones, native adapter adoption and WebKit MP4/AAC remain unverified here. Transcription is M3. |
| R03–05 | [Day rail](RCL_WEB_DAY.md), [originals](RCL_WEB_ORIGINALS.md), [exact search](RCL_WEB_SEARCH.md). Chromium long-day focus and keyboard return passed. WebKit pointer return still needs verification. No fuzzy or extracted-content claim. |
| R20 | 320, 375, 414 and 1200 CSS pixels, theme choices, focus and synthetic touch in linked checks. Physical touch, assistive technology, current Edge and representative hardware performance remain separate. |
| R21–22 | [Deletion](RCL_C_WEB.md), [authority and first-run races](RCL_WEB_AUTHORITY.md), local encrypted restore, quota and upgrade above. Browser download initiation alone cannot prove a file reached disk. Use a fresh profile to verify a backup. No hosted CI, paid service, deployment or release. |
| R09–11 | No account or sync service. [R10 readiness](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8310083645) is separate. Production routing requires M2. |
| R06–08, R12–19 | Later extraction, multimodal queries, reminders, annotations, offline packs, progress and insights follow [D34](../../docs/DECISIONS.md#d34--platform-priority-and-execution-lock--2-january-2027) and the [ordered plan](../../docs/ARCHITECTURE.md#8-execution-path). |

See [local trial steps](../../user-docs/README.md#try-the-browser-library-with-sample-data) for owner checks. Keep the source profile until restore and byte comparison succeed.
