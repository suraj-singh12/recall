# Linux M1 native qualification · #30

This is a draft engineering candidate for Debian 13 amd64. Base 9edaaf6ba5327194048b10a6064d09bdccc59c2f, reconciled against dev 9fddbb0f55d55d9d6dd9ff242f709ea249c4fa4c (same app tree). See [test instructions](../user-docs/LINUX.md). No signed handoff, merge, release or other OS claim.

## Reproduce

Use Rust 1.101, Cargo 1.101, Node 24.22.3, npm, build-essential, pkg-config, libssl-dev, libgtk-3-dev, libwebkit2gtk-4.1-dev, dpkg-dev and a graphical session. From the repository root run

```sh
sha256sum -c prototype/SHA256SUMS
(cd app && npm ci --ignore-scripts)
cd linux
./package.sh
cargo test --locked
dpkg-deb -c target/recall-linux-amd64.deb
dpkg-deb -x target/recall-linux-amd64.deb target/payload
cmp target/release/recall-linux target/payload/usr/bin/recall-linux
target/payload/usr/bin/recall-linux
```

The package uses the last app/Linux source commit timestamp. Record a fresh SHA-256 for each build. Bit-for-bit reproducibility across hosts is unproven. No system packages were installed during this trial. Debian dependencies were extracted locally, with a test-only relocation of WebKitGTK's compiled helper directory. The package uses system libraries. Xvfb and a private D-Bus session supplied the display. No sandbox disable flag. A per-process seccomp filter denied creation of IPv4 and IPv6 sockets for the offline runs, including child processes. No live account or network service.

## Architecture

Rust owns all keys, authentication, validation, random nonces, revision checks, commit receipts, deletion and restore. The existing portable v1 format uses PBKDF2-SHA256 (600000), AES-256-GCM and Recall.local.v1 authenticated data. OpenSSL provides these primitives. The Unix adapter locks a separate file and syncs a same-directory temporary file before rename and directory sync. GTK selects export destinations. Export rechecks revision with the writer lock and refuses overwrite. Lock drops the decrypted snapshot and zeroizes the derived key. No forensic memory erasure claim.

The native Vite entry uses the pinned React source. The temporary Linux-only transformations in renderer.mjs and session.inc must be retired when #29 exposes bootstrap injection. They are sensitive to source changes. The build rejects browser persistence and key derivation symbols. Only appearance preferences use localStorage. No filesystem paths from IPC, no service worker or IndexedDB library. Keep the shared Authority shape from #28, #29 and #30. Native exports return saved or cancelled. Browser started is reserved. No new schema. Existing Mac and Windows trials remain untouched.

## Evidence by revision

- PR #21 at 5abbbb4a0518e50660d074957e4656e320209842 passed both standalone Rust tests. It supplied a direction only. Prototype tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 and 14 checksums verified.
- Foundation a44c738 created an encrypted library via native IPC. Selected a synthetic 105-byte PNG and typed a note. Rust subsequently unlocked this WebCrypto library, added a note and exported a GTK backup. The shared JS reader with Node byte codecs verified the original bytes. Backup SHA-256 7ee65a0e1b8d6c05216c2d5e71f8630355b938e4ea0d3bbca5fb63c819c72afd.
- Source 2ba3f50933a15bc0f2429e1ce495a5323e841fa9, unsigned deb SHA-256 59958a44e6680f7c530ab98275935f48363cbe8adde675f2d81e71ed9c57a825. Extracted release matched build. Offline fresh-profile GTK restore showed two memories and three captures. Ctrl+Shift+N appended a fourth to the first root. Terminated, relaunched offline, unlocked and searched Pine. Previous day was empty, Today restored four. Timeline opened photo detail. GTK Save original matched SHA-256 faebf1d23b740c3068b7fb4c3a4ed4089d9f0753e6a9d58470982736a37e6e6e. Cancel retained four. Confirming deletion removed the selected three-capture chain and retained the other root.
- Process-tree RSS from ps (app + WebKit network + web processes) was 305848 KiB locked, 341452 KiB in Capture and 320400 KiB after reopen. Shared pages can be counted twice. PSS unavailable. Above 200 MB, no resident quick-capture process qualified.
- Source 863a7f0d5b441d8939b83e8ca86a6330dac0b113, Linux tree 77e92c0fc8a23a5f0bb2e33fc1672f8fef5ddb9e, unsigned deb SHA-256 1c641d7c9e1651764002e13e075b6a45bb6de8ad3dda0ecf74092c19c22cc5ed. Separates Unix/GTK from authority, aligns export outcomes and scoped errors, fixes blank narrow WebKitGTK date field. Four Rust tests passed including account, target, midnight, conflicting retry, lock, damaged file, no-clobber, stale export, restore and deletion. Extracted binary matched. Launched offline with prior profile, unlocked, confirmed deletion survived restart, checked Settings lock. Captured synthetic 320, 375, 414 and 1080 × 800 light and dark windows privately. Compared with actual v6.3 desktop in WebKitGTK. Navigation, green primary, grouped summary and Glance/Timeline hierarchy correspond. Differences include native date entry, wrapped narrow heading, simpler media cards, missing Patterns and different detail actions. No pixel parity, screen reader or physical acceptance claim.

## Requirements and next review

| Scope | Evidence or remaining gate |
| --- | --- |
| R01–02 M1 | Explicit picker, shortcut in focused app, new and append. Drop implemented but unverified. Paste, audio, live permissions, tray/global shortcut and OS desktop integration still open. |
| R03–05 M1 | Today, previous day, Glance, Timeline, detail and keyword search observed. Device filter matrix, richer media, typo search and later intelligence open. |
| R20–22 M1 | Responsive screenshots, restart, lock, backup, recovery, deletion and unsigned payload tested as scoped above. Full install, power loss, quota, concurrency, accessibility, memory budget and desktop acceptance open. No spend. |
| R09–11 M2 | Device/account, pairing and web hub await shared gate. |
| R06–08, R12–17 M3 | OCR, transcription, similarity, reminders, annotation, continuation, source controls, packs and reading await applicable milestones. |
| R14, R18–19 M4 and R20–22 through M5 | Continuation, insights, Patterns and cross-cutting qualification remain gated. |

Next replace the provisional transform with #29's injected renderer. Verify current revision on focus and exports, same synthetic vectors and actual drop/permission handling on that exact tree. Resolve the resource gap before resident adoption. No shared source changes or platform migrations here. Authenticated handoff per [#28](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8289463663) requires independent coordinator review.

## Review checkpoint · #35 and #36

The feature was originally pinned at 9edaaf6. The review base is now dev 7c1e9edf118ec84804708d22134eb0d3685750d4. Head 58d3018f1103d77d5573f7a56d004b7c06e0c698 on that combined tree (ce3d7d13fb475d5b17ae83fdd32f5959cf35ff59) built unsigned Debian SHA-256 2350758d1dc9d37fd6492bdefaf210d222f72abc734b2c234ba0653761a12359. Six Rust tests passed, including denied directory access as an ordinary user and injected failure between file sync and rename with byte-preserving retry. Combined debug GUI cancellation retained the encrypted bytes. Confirmation removed only the chosen root and descendants. This package predates direct injection.

Linux source a251bdde9041941b6fa442a5771e3a58f29677c4 (tree 78339df716790a7cfc664a389f355abf4de0c3ef) selects native.tsx when the canonical authority declaration is present at build time. The legacy transform remains only for the pre-injection dev renderer. There is no runtime fallback. The build checks the module graph and scans chunks for browser persistence and PBKDF2. No app files are edited. Current dev renderer build passed. For a separate integration preview, populate an empty directory with linux/ from this source and app/ from the exact shared revision using git archive. Install the locked app dependencies and run in linux/

```sh
../app/node_modules/.bin/tsc -p tsconfig.native.json
node renderer.mjs
node --test tests/bridge.test.mjs
cargo build --locked --release
python3 tests/resources.py PID --seconds 15
```

Supply the running process ID for PID. The sampler sums RSS including shared pages and uses deltas of user and kernel ticks for surviving processes. CPU is relative to one core. A process starting or exiting between samples may be missed.

- #36 820d01eea9a34c54346621080249b9c87f278cc1. Direct App injection, type check and optimized build passed. Binary SHA-256 22b0c3563e4329e9cec9f98b106799284544ad47bf924cdfe7d5d8e13bf0956e. With IP sockets blocked, unlocked the synthetic v1 backup, navigated to yesterday and used Ctrl+Shift+N. An exclusive flock on writer.lock kept the draft visible and library byte-identical. Releasing it and retrying added exactly one note. Shared reader retained the PNG bytes. Idle with three captures visible over 15.23 seconds yielded three processes, median and maximum RSS 327270400 bytes and CPU 0.07% of one core. Memory target missed.
- #36 a60f5f56b10acf6cdbe33ccf4453ce4619f9b04f. Same interface. Separate type check, build and offline debug window. A second native writer saved while a draft was open. Returning focus invalidated the stale view. Wrong password disclosed no draft. Correct unlock recovered text and required a new target. Saving without one showed validation. Choosing the other writer's new memory appended one item. Shared reader found six captures in total and exact PNG bytes. No final package parity claim.
- Next remove the temporary path after reviewed shared integration. Coordinate drop, draft attachment provenance and focus with #29. The synthetic GTK drag trial did not show an attachment. Determine how to meet the idle memory gate before any resident shell. Keep OS installation, physical media permissions and full v6.3 acceptance open.
