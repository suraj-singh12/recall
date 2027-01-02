# Linux M1 native qualification · #30

This is an unsigned amd64 engineering candidate. See the [installed X11 receipt](#installed-x11-receipt) and [test instructions](../user-docs/LINUX.md). Earlier Debian 13 checks used an extracted package.

## Installed X11 receipt

Ubuntu 22.04.5 amd64, WebKitGTK 2.50.4, synthetic data, isolated X11 and D-Bus. Exact packaging and workflow receipts are in [PR #35](https://github.com/suraj-singh12/recall/pull/35) and [issue #30](https://github.com/suraj-singh12/recall/issues/30).

| Source | Package SHA-256 | Installed executable SHA-256 |
|---|---|---|
| `c992a07d7b67d374a468e3065e58199ae533dd72` | `b146cde5dfc33ed57bdb4ea716f1c4fced95aadba3c68bb0471f60076ce3d8de` | `3d0b284fff41e6a8025af62a6910a531813affd77aedd4958a94381f0de11a3a` |
| `96d75acb037252f37b73c9eb8d9de548ecaf2781` | `818d97d9fe4d086c357c7caf6038c434b9b2c4288f95c34a8d72eecf5ed0dd0d` | `65c44141a84c54132c458e4de7b27c5e639582c89f8234379030e84d630dbbf5` |
| `15d9f96f967c61714a8789085f19e8d64780e15e` | `5fb38b6634aefa3c562bec227b0298d5a740bb645a6fe5b8af2778b05d573f37` | `31a894aef8de2529725c494f6c061f4eafe25ce6063c74719cb687ca89ae035a` |

Installed `c992a07` passed the desktop entry, focused Ctrl+Shift+N and an external GTK drop into Capture. Installed `96d75ac` reopened that library and verified persisted search, original export, encrypted backup, wrong-phrase refusal with no library created, and fresh restore with the same events and originals and a new device ID. The PNG from the GTK drop and both native copies had SHA-256 `d73a780d83e261a1dd83309c48a8a1f9524db25e16e62a296425b41aed33bc7d`. The encrypted backup matched the source library SHA-256 `0bf103258375d813eb66496ece7230faa80c81c6025d45a9deaa8648ce080c09`.

Cold `--capture` opened one Capture after unlock. Warm activation focused the original X11 window and opened Capture. Installed `15d9f96` repeated both cases via a temporary global X11 binding on Xvfb/KWin. Exact filename + Drop search returned the matching result, the Paste control returned zero, and Back restored query and focus. Narrow/wide light and dark Glance, dark Timeline, detail Back and day navigation were compared with frozen v6.3. The 320 px device-label clipping found on `96d75ac` passed on `15d9f96`. Visual differences remain in the date control, cards and detail actions. Patterns and Reminders were absent. Wayland, desktop settings integration, physical media, assistive technology and full visual parity are open.

Installed memory receipt on `c992a07`: 10,000 synthetic mixed note, link and image events, sampled from the app and its two WebKit children. Each cell shows median RSS / PSS in decimal MB.

| 10k library stage | App | WebKit network | WebKit web | Process tree |
|---|---:|---:|---:|---:|
| Locked | 147.30 / 67.80 | 53.87 / 20.69 | 172.14 / 98.34 | 373.31 / 186.84 |
| Unlocked | 155.08 / 72.47 | 55.97 / 21.61 | 201.16 / 126.04 | 412.21 / 220.12 |
| After two writes | 164.59 / 81.69 | 55.97 / 21.53 | 216.28 / 140.78 | 436.84 / 244.01 |
| After six writes | 163.21 / 80.22 | 55.97 / 21.53 | 227.94 / 152.50 | 447.12 / 254.25 |

All 10,000 originals and the six added events survived reopen. A blank 1080×760 WebKitGTK window on this host used 329.21 MB RSS and 143.04 MB PSS. The 200 MB target remains open. Reproduce the controlled workload on an approved physical Linux desktop with its supported WebKitGTK runtime and record both RSS and PSS before further runtime tuning.

The later installed `15d9f96` build was sampled twice with the same 10k synthetic seed and six-write harness. Its process-tree median RSS/PSS MB was locked 374.26/136.12 and 373.67/135.80, unlocked 413.75/165.91 and 412.70/165.17, after two writes 436.42/187.52 and 436.13/187.70, after six writes 448.66/200.04 and 448.06/199.63. Both runs reopened with 10,006 records. RSS remained near the earlier reading while PSS differed by roughly 50 MB. Shared-page attribution on this VM therefore limits cross-run PSS comparisons. The first six-write result is above 200 MB PSS and both RSS results exceed it.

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

The native Vite entry imports the shared React App and its Authority type directly. It replaces only the bootstrap entry and permits local IPC in the HTML policy. The transitional renderer source transformations and local contract copy were removed. The build rejects browser persistence and key derivation symbols. Only appearance preferences use localStorage. No filesystem paths from IPC, no service worker or IndexedDB library. Keep the shared Authority shape from #28, #29 and #30. Native exports return saved or cancelled. Browser started is reserved. No new schema. Existing Mac and Windows trials remain untouched.

## Evidence by revision

- PR #21 at 5abbbb4a0518e50660d074957e4656e320209842 passed both standalone Rust tests. It supplied a direction only. Prototype tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 and 14 checksums verified.
- Foundation a44c738 created an encrypted library via native IPC. Selected a synthetic 105-byte PNG and typed a note. Rust subsequently unlocked this WebCrypto library, added a note and exported a GTK backup. The shared JS reader with Node byte codecs verified the original bytes. Backup SHA-256 7ee65a0e1b8d6c05216c2d5e71f8630355b938e4ea0d3bbca5fb63c819c72afd.
- Source 2ba3f50933a15bc0f2429e1ce495a5323e841fa9, unsigned deb SHA-256 59958a44e6680f7c530ab98275935f48363cbe8adde675f2d81e71ed9c57a825. Extracted release matched build. Offline fresh-profile GTK restore showed two memories and three captures. Ctrl+Shift+N appended a fourth to the first root. Terminated, relaunched offline, unlocked and searched Pine. Previous day was empty, Today restored four. Timeline opened photo detail. GTK Save original matched SHA-256 faebf1d23b740c3068b7fb4c3a4ed4089d9f0753e6a9d58470982736a37e6e6e. Cancel retained four. Confirming deletion removed the selected three-capture chain and retained the other root.
- Process-tree RSS from ps (app + WebKit network + web processes) was 305848 KiB locked, 341452 KiB in Capture and 320400 KiB after reopen. Shared pages can be counted twice. PSS unavailable. Above 200 MB, no resident quick-capture process qualified.
- Source 863a7f0d5b441d8939b83e8ca86a6330dac0b113, Linux tree 77e92c0fc8a23a5f0bb2e33fc1672f8fef5ddb9e, unsigned deb SHA-256 1c641d7c9e1651764002e13e075b6a45bb6de8ad3dda0ecf74092c19c22cc5ed. Separates Unix/GTK from authority, aligns export outcomes and scoped errors, fixes blank narrow WebKitGTK date field. Four Rust tests passed including account, target, midnight, conflicting retry, lock, damaged file, no-clobber, stale export, restore and deletion. Extracted binary matched. Launched offline with prior profile, unlocked, confirmed deletion survived restart, checked Settings lock. Captured synthetic 320, 375, 414 and 1080 × 800 light and dark windows privately. Compared with actual v6.3 desktop in WebKitGTK. Navigation, green primary, grouped summary and Glance/Timeline hierarchy correspond. Differences include native date entry, wrapped narrow heading, simpler media cards, missing Patterns and different detail actions. No pixel parity, screen reader or physical acceptance claim.

## Requirements and next review

| Scope | Evidence or remaining gate |
| --- | --- |
| R01–02 M1 | Explicit picker, shortcut in focused app, new and append. Explicit GTK drop and image append verified. Paste, audio, live permissions, tray/global shortcut and OS desktop integration still open. |
| R03–05 M1 | Today, previous day, Glance, Timeline, detail and keyword search observed. Device filter matrix, richer media, typo search and later intelligence open. |
| R20–22 M1 | Responsive screenshots, restart, lock, backup, recovery, deletion and unsigned payload tested as scoped above. Full install, power loss, quota, concurrency, accessibility, memory budget and desktop acceptance open. No spend. |
| R09–11 M2 | Device/account, pairing and web hub await shared gate. |
| R06–08, R12–17 M3 | OCR, transcription, similarity, reminders, annotation, continuation, source controls, packs and reading await applicable milestones. |
| R14, R18–19 M4 and R20–22 through M5 | Continuation, insights, Patterns and cross-cutting qualification remain gated. |

Next qualify desktop integration and capture permissions on an installed system. Resolve the resource gap before resident adoption. No shared source changes or platform migrations here. Authenticated handoff per [#28](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8289463663) requires independent coordinator review.

## Review checkpoint · #35 and #36

The feature was originally pinned at 9edaaf6. The earlier review base was dev 7c1e9edf118ec84804708d22134eb0d3685750d4. Head 58d3018f1103d77d5573f7a56d004b7c06e0c698 on that combined tree (ce3d7d13fb475d5b17ae83fdd32f5959cf35ff59) built unsigned Debian SHA-256 2350758d1dc9d37fd6492bdefaf210d222f72abc734b2c234ba0653761a12359. Six Rust tests passed, including denied directory access as an ordinary user and injected failure between file sync and rename with byte-preserving retry. Combined debug GUI cancellation retained the encrypted bytes. Confirmation removed only the chosen root and descendants. This package predates direct injection.

Linux source a251bdde9041941b6fa442a5771e3a58f29677c4 (tree 78339df716790a7cfc664a389f355abf4de0c3ef) selects native.tsx when the canonical authority declaration is present at build time. This historical revision still had a legacy path for the pre-injection dev renderer. There is no runtime fallback. The build checks the module graph and scans chunks for browser persistence and PBKDF2. No app files are edited. Current dev renderer build passed. For a separate integration preview, populate an empty directory with linux/ from this source and app/ from the exact shared revision using git archive. Install the locked app dependencies and run in linux/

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
- At this checkpoint, shared integration was pending. Coordinate drop, draft attachment provenance and focus with #29. The synthetic GTK drag trial did not show an attachment. Determine how to meet the idle memory gate before any resident shell. Keep OS installation, physical media permissions and full v6.3 acceptance open.

## Reviews 12–13 · direct desktop integration

On 2 January 2027 UTC, merged dev 01aa9597d1e2a0b619a1f6d1292d19b33d76efa2 into the feature branch. Package source f8b03193226b495aadc8c2241be06e79ab3d49fd, linux tree e5238dad3abca97f6a1ddfa14639bcbdac1b8979 and unmodified app tree 115fa1c6d62c2646b0b223e051929dcb57b03f61. The desktop entry imports the reviewed #36/#37 App and types. No alternate renderer, browser storage module or browser service worker. No prototype changes, all 14 hashes passed. The direct build runs TypeScript and checks the resulting module graph and chunks.

One unsigned Debian 13 amd64 build with `./package.sh`. SHA-256 of the 2160512-byte deb is `60bb002df6ac4ac5c874a3a873d83e20c8c45393162017930fb5f6387b674ec7`. Extracted executable SHA-256 `fb9b2483f8d3f728fa6882929a80f6ea9e341f693077ded95a042cf56b936508`, equal to target/release/recall-linux. Same locally relocated WebKitGTK 2.52.6 test setup, 1080 × 760 on Xvfb and IP socket denial as above. These are payload runs. Full system install and physical acceptance remain open.

- `cargo test --locked` 8/8 and `node --test tests/bridge.test.mjs` 2/2. Two first-run native debug windows saw the same empty location. Creation in one made the second switch to Unlock on submit. File hash unchanged. A fresh restore losing that race returns stale too. Focus checks wait for the pending mutation receipt before verifying the previous revision. A deferred IPC test drives this order.
- Explicit Tauri drag and drop uses a one-shot native selection with three-second expiry. The renderer can request only that selection, with no path argument. The adapter rejects symlinks, non-files, empty and oversized originals. The user still chooses the memory and presses Save. A GTK text/uri-list drag into an open debug Capture appended a 105-byte PNG to an existing root. The decrypted event retained source Drop, correct target and identical bytes. Picker and drag provenance are separated by input position and content hash.
- Memory controls include serializing from the committed library without constructing a second event tree, avoiding a full library copy on export, moving the persisted envelope and trimming unused glibc pages. The full decrypted library and renderer snapshot are still resident while unlocked. Summed RSS includes shared pages. The test parent could read PSS for all three child processes. PSS apportions shared pages and varies with other running software. Earlier idle 327270400 bytes RSS and post-write 555196416 bytes RSS remain misses under their original workloads.

### Resource samples

One Recall instance at a time. Median of ten one-second process-tree samples taken after a two-second settle, using tests/resources.py from the launcher. Both libraries are synthetic. The small set has four captures. The larger 6.2 MiB encrypted set has 10,000 notes, links and PNG events over 313 days. Timings are observations on this cloud host.

| Library and state | Median RSS bytes | Median PSS bytes | CPU, one core |
| --- | ---: | ---: | ---: |
| Small, locked | 309297152 | 182003712 | 2.16% |
| Small, unlocked | 324755456 | 194447360 | 0.19% |
| 10,000, locked | 314806272 | 186007552 | 1.28% |
| 10,000, unlocked | 359604224 | 230597632 | 0.20% |

The 200 MB gate remains open. The small locked baseline alone exceeds the target by summed RSS. The larger unlocked library also exceeds it by PSS. These samples do not establish sustained background CPU or a physical desktop baseline. The release process exited on WM_DELETE_WINDOW with status zero. Ctrl+Shift+N is scoped to the unlocked focused window. There is no closed-state hotkey listener, so launch, authentication and shortcut times are separate. Measurements use monotonic time to the first visible matching pixels on the virtual display. Launch includes D-Bus startup. Unlock excludes typing time. Shortcut timing includes the X11 input tool.

| Library | Launch to locked, ms | Unlock to toolbar, ms | Ctrl+Shift+N median, four trials, ms |
| --- | ---: | ---: | ---: |
| Small | 1089.5 | 328.6 | 120.45 |
| Small reopened | 1266.7 | 478.1 | 83.25 |
| 10,000 | 1115.0 | 613.9 | 102.65 |
| 10,000 reopened | 1179.5 | 608.7 | 100.8 |

On the extracted executable with IP sockets blocked and the 10,000-event fixture, saved a text root, reopened Capture and dragged the PNG from an external GTK URI source. Selected the new root and saved. Three focus-out/in cycles were sent during each write. The window stayed unlocked and showed one memory with two items. The shared v1 reader verified 10,002 events, final photo source Drop, expected parent and byte equality to the original PNG. Earlier pre-injection package hashes remain separate.

Following those two writes the 15.3-second median was 457539584 bytes RSS and 319703040 bytes PSS, maximum RSS 458264576 bytes, CPU 0.46% of one core. The previous 555196416-byte workload followed six writes and is not a controlled comparison. Next isolate WebKit page cost from full-snapshot transfer and coordinate any change to snapshot granularity with the shared renderer owner. Retain the 200 MB gate.
