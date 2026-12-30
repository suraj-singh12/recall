# RCL0 Windows qualification

**Verdict — PARTIAL PASS. Keep RCL0 open.** The portable Windows proof saved via a global shortcut with the main window destroyed, received three files in one real drop and recovered a native Edge commit after a lost reply. Actual tray selection and Share Target activation remain blocked. Idle working set exceeded the provisional budget. No acceptance, merge, staging, RCL1 or release.

## Provenance

30 December 2026, approximately 14:55–15:58 UTC, single Codex desktop worker on the assigned physical Windows x64 computer. Local interactive Windows and headless installed Edge, synthetic data exclusively. No additional worker, hosted CI, production endpoint, remote desktop change or Engineering HQ access. **Actual additional expenditure ₹0.**

- [Draft PR 5](https://github.com/suraj-singh12/recall/pull/5) from feature/rcl0-windows to dev. Tested source [c679af1db61d183c284863ec83a73bbe5f27cc67](https://github.com/suraj-singh12/recall/commit/c679af1db61d183c284863ec83a73bbe5f27cc67). Final candidate 174157513c67cfb2b5a63d1eae3288c9b3b8c69b adds only STATE and HANDOFF. Same proof content.
- Verified dev and main 1b19f89ffce322fdb9ce998817acf5145c2e523c. Both stayed untouched. Result branch created separately from this dev. Initial refs, open issues, Windows PR search, reference discussions and pre-push refs showed no competing Windows execution or result. Honored the assigned reservation. Other platform branches kept separate.
- Reused [PR 3](https://github.com/suraj-singh12/recall/pull/3) at 9ab91938aaff83c9b3c4cefaa4c8ee43c43469d9 including the shell, icon, browser, extension and route checks. Live PR advanced to d16d6af6145471eb2db67881158da8f6f58208e3 during execution with separate Mac/browser work. Kept the requested pin. Applied [PR 2](https://github.com/suraj-singh12/recall/pull/2) 41e153f0bf8da3e7679b93ac94f26bfa1ef8c145 including D24–D29.
- **PASS** frozen v6.3 before and after. Original 24ba2e394a9c51df227c13cb529b7d73848c25a9 and candidate prototype tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386. All 17 raw working files matched Git blobs, all 14 original SHA256SUMS entries matched. No dirty, ignored or untracked prototype entries. Git fsck and diff checks passed.

## Environment and artifact integrity

Windows 11 Home Single Language 26H2 build 26300.9974 x64. PowerShell 7.7.0, Git 2.45.2, VS 2022 Build Tools MSVC 14.44.35207, SDK 10.0.26100.0. Rust 1.101.0 (4fe83d837), Cargo 1.101.0 (6b5fa4792), x86_64-pc-windows-msvc, LLVM 23.1.8. Tauri 2.13.1, tauri-plugin-global-shortcut 2.4.1, rusqlite 0.37.0, SQLite 3.50.2. Installed Edge and WebView2 159.0.4402.78. Node 24.17.0, npm 11.13.0, Playwright 1.66.0. Python 3.14.5, stdlib SQLite 3.50.4, sqlcipher3 0.7.0 cp314 win_amd64, SQLCipher 4.22.0 community with SQLite 3.55.0.

| Artifact | SHA-256 |
|---|---|
| Optimized recall-probe.exe, 10,654,208 bytes, build and installed copy before and after runs | 870e408b0fb7a961d55c433e6d3e4d435c6ab3948a6325cd192590b0aedd3ba7 |
| Portable installer install.ps1, LF checkout | 9677fdaaf999761e46b683df736d3fbfbf3fc063449fb0762822eb5e86c7d97d |
| SQLCipher wheel verified against PyPI | dbfeaac40caccf685da0e096066727a77c5a51dab1a7f9ad867119163bfde209 |

Unsigned local build. No MSI, NSIS, MSIX or signed installer was produced. Hashes identify this run and do not establish publisher identity or reproducible builds across machines. No binaries uploaded.

## Qualification matrix

PASS applies only to the stated observation. Physical means executed on the assigned computer. All payloads and account labels were synthetic.

| Gate and evidence type | Status | Expected and observed |
|---|---|---|
| A · native build and compatibility, physical | PASS | Locked offline release compiled and linked with MSVC. Embedded UI and IPC ran in WebView2. Installed and source hashes identical. |
| A · user-local installation, physical | PASS | Script copied to a new disposable user directory and initialized isolated credential and files. Launched installed path. No system installation or elevation. |
| A · offline simulation, physical | PASS | First launch, capture and reopen used packaged assets, restrictive CSP and process-local resolver/proxy constraints. No backend or dev server. |
| A · physically disconnected host | NOT TESTED | No adapter or firewall changes. No packet-level assurance. Signed upgrades and production removal untested. |
| C · tray registration | PASS | Tauri created the tray and Capture/Quit menu, registered shortcut and remained resident after window destruction. |
| C · actual tray Capture selection | BLOCKED | Windows automation exposed neither taskbar nor overflow surface. Registration alone does not prove menu activation. |
| C · genuine closed-window shortcut | PASS | Alt+F4 removed the visible window, emitted Destroyed and removed it from desktop inventory. Ctrl+Alt+Shift+F9 from the separate fixture source logged zero WebViews then durable save in 6.103 ms. No hide call. Background process alive. |
| C · physical OLE drag and drop | PASS | First drag reported Copy without a Recall receipt. Its destination could not be confirmed. Only synthetic files were involved. Refocused the target immediately beneath synthetic source. Second drag produced all three native drop receipts. Source was a dedicated WinForms fixture, not Explorer. |
| C/G · originals | PASS | Decrypted exact UTF-8 Hindi, accented Latin, Japanese and emoji (42 bytes each via button and file), 105-byte PNG and binary 0–255 (256 bytes), plus 12-byte shortcut and bridge fixtures. Independent equality against compiled samples. No arbitrary file importer. |
| C · Windows Share Target | BLOCKED | Installed process GetCurrentPackageFullName returned 15700 (no package). [Microsoft's Win32 guidance](https://learn.microsoft.com/en-us/windows/apps/develop/windows-integration/integrate-sharesheet-receive) requires identity and registration. No approved trusted package identity provided. No trust, signing, Store or policy changes. Actual Share sheet activation NOT TESTED. |
| E · installed Edge, headless | PASS | Loopback secure context, WebCrypto AES-GCM, changed AAD and ciphertext rejected. Two puts left one record. Full isolated browser shutdown and relaunch restored nonextractable key, plaintext and identical ID/account/destination. OPFS available, persisted false. Eviction NOT TESTED. |
| F · actual Edge MV3 worker | PASS | Network-offline isolated launches retained encrypted IndexedDB note. Logout, other account and destination refused. Explicit one-byte mock cap returned quota and retained item. Local mock ACK then removal confirmed on relaunch. No live hub. |
| F · native messaging | PASS | Missing host returned unavailable with no web fallback. Exact runtime extension origin and unique temporary HKCU Edge host. With main WebView destroyed, browser launched installed executable in stdio mode. First commit exited before ACK. Full browser relaunch retried synthetic-01 / fixture / native and received committed. Exactly one decrypted edge row after both attempts. |
| F · host refusal | PASS | Seven direct process tests rejected wrong origin, oversized and interrupted frames, changed ID, account, destination and additional field with no output. Fixed fixture only. Real adversarial page, live attachment interruption, multi-profile pairing and uninstall NOT TESTED. |
| G · crash durability | PASS | Killed only the verified resident PID after six records. Relaunched and authenticated all six. After 50 further direct writer calls, another process restored all 56. Separate SQLite child died after an uncommitted insert, leaving only prior committed data. |
| G · SQLCipher and FTS5 | PASS | Separate verified Python wheel reopened encrypted DB, rejected wrong key, recovered from forced child kill during 2 MB uncommitted write, integrity_check ok, one original row. FTS5 matched 100/10,000. Node SQLite reported no cipher_version. SQLCipher integration into Tauri NOT TESTED. |
| G · Windows credentials | PASS | CredWriteW and CredReadW round trip using a random per-install generic target, re-read across processes. CredDeleteW succeeded, subsequent verification refused with 1168. No existing targets enumerated. |
| G · authenticated media and retries | PASS | Rust AES-256-GCM, fresh nonce and version/ID/account/destination/source AAD. Changed bytes and AAD refused. Node/WebCrypto independent 23-byte fixture became 51 bytes. Lost ACK preserved one ID. Deliberate repeated calls retained distinct IDs. |
| H · capacity | PASS | Local mock rejection kept pending data. Live quotas, eviction, disk-full injection and real network service NOT TESTED. No provisioning. |
| I · keyboard and responsive shell | PASS | Visible Tab focus, Enter saved, focus returned, Saved feedback. Native 440×360, 320×480 and maximized 1536×794 at 125% had zero horizontal overflow. At 150% WebView zoom effective 293×240 and DPR 1.875, vertical scrolling available, action and status visible. |
| I · design acceptance | FAIL | Inspected running v6.3 at 320 and 1440, measured 320/375/414/1440 at height 900, 28 buttons and no horizontal overflow. Native Today, green Capture, rounded card and concise status align locally. Single fixture card omits date rail, grouped previews, search, navigation, destination selection and full interaction hierarchy. No product parity. Touch, screen reader and physical mobile NOT TESTED. |
| I · idle working set | FAIL | Parent plus six WebView2 children exceeded provisional 200 MB. See measurements. |

## Measurements

- First fresh-profile startup 461 ms to ready callback and 540 ms wall to observed count. Next 411/476 ms. After forced termination with six records 610/693 ms. After 56 records 720/828 ms. Resolution includes 20 ms polling. Process starts, no reboot or cold filesystem cache guarantee.
- Idle parent 26.15 MiB, summed working set 348.02 MiB and private bytes 132.04 MiB. Aggregate CPU unchanged across five seconds. Zoomed 356.68–356.92 MiB working set, 152.71–152.69 MiB private and 0.015625 CPU seconds over five seconds. Shared pages may be counted repeatedly. No long-duration guarantee.
- Interactive button commit 9.026 ms. Fifty direct mixed writes included 13 text calls with 9.974 ms median and 13 tiny PNGs with 28.428 ms nearest-rank p95. Remaining 12 binary and 12 Unicode fixtures. Excludes picker, UI and large assets. Main DB 12,288 bytes at six rows, 28,672 at 56. WebView profile snapshot 3,882,995 bytes.
- Independent SQLCipher DB 897,024 bytes. 100 warm count queries, 10,000 generated rows, p95 0.3098 ms. Node FTS5 one query 0.5152 ms. Small artificial corpus, no realistic search SLA.

## Reproduction and corrections

Use the [step-by-step commands](https://github.com/suraj-singh12/recall/blob/c679af1db61d183c284863ec83a73bbe5f27cc67/feasibility/rcl0-windows/README.md) in a fresh temporary checkout with core.autocrlf=false. Keep the original Git history and PR 3 object available. Set the documented environment variables. Run from repository root with the proof directory in $p.

```powershell
git rev-parse HEAD:prototype
git status --porcelain --untracked-files=all --ignored -- prototype/
git show 24ba2e394a9c51df227c13cb529b7d73848c25a9:prototype/SHA256SUMS | ForEach-Object {
  $sum,$file=$_ -split '\s+',2
  if ((Get-FileHash $file).Hash -ne $sum) {throw $file}
}
node "$p/reference.cjs"
py "$p/cipher.py"
Push-Location "$p/desktop"
cargo build --locked --offline --release -j 3
Pop-Location
# Follow install.ps1 and the interactive sequence in the guide.
& "$p/measure.ps1" $d
node "$p/edge.cjs" $exe
node "$p/host-test.cjs" $exe
& $exe --verify
py "$p/desktop/check.py" $exe --kill
& $exe --batch
& $exe --verify
& $exe --clean
```

Stop the verified resident PID before restart. Run cleanup only after all checks. Windows reports status 1 and no Unix SIGKILL signal for the reference crash. Added a post-insert marker and checked both exit and rollback. A command session reset left zero-filled temporary files. Rebuilt using a fresh cache populated only with matching lockfile hashes, restored the test adapter, rechecked Git and ran the corrected locked build. Fixed Windows dependency declarations and scaling argument dispatch before qualification. Rust components verified against the 2026-12-24 stable manifest, npm integrity-checked with install scripts disabled. No global tool installation.

## Security, cleanup and decision

The native DB stores encrypted payloads but exposes routing metadata and row sizes. Same-user malware, key recovery, credential revocation and production pairing are outside this proof. The fixed host example writes the same store via a separate process, with SQLite serialization. No authenticated app-level IPC or permanent extension library. Queue tests use fixed accounts and a mock receiver. The native retry regenerates a fixed event. Browser persistence cannot guarantee survival of eviction.

**Cleanup confirmed.** Verified zero remaining proof/source processes, removed the exact temporary browser registration and credential, confirmed absent credential, removed the isolated lab including binaries, synthetic data, development dependencies, browser profiles, screenshots and generated schemas. No permanent installer entry, system setting, security exception or global Git trust change. Retained repository evidence and branch worktrees. No personal information, keys, profiles or screenshots published.

Keep the shortcut/drop path as a candidate. Require a direct tray-menu selection with the main window destroyed, genuine disconnected-host run, memory profiling and independent accessibility/design review. Qualify signed identity separately only with owner authorization and a verified ₹0 route. Require integrated encrypted metadata and durable real queue/pairing before any real data. Reconcile parallel PR records before integration. No gate waiver.

## Focused correction 1 · 30 December 2026

**PARTIAL PASS — keep RCL0 open.** Single Codex desktop worker, same physical Windows x64 PC and ordinary user. 16:14–16:33 UTC, about 19 minutes through cleanup and feature push. Additional expenditure ₹0. No new PR, CI, release, promotion, main/dev change or RCL1. The prior receipt above remains intact.

### Scope and integrity

- Confirmed dev 1b19f89ffce322fdb9ce998817acf5145c2e523c, [draft PR 5](https://github.com/suraj-singh12/recall/pull/5) 174157513c67cfb2b5a63d1eae3288c9b3b8c69b, original executable source c679af1db61d183c284863ec83a73bbe5f27cc67, result 1478914b04332f454fe2db2df14c507c5aff6ee7, standing rules 41e153f0bf8da3e7679b93ac94f26bfa1ef8c145 and read-only Mac tip d16d6af6145471eb2db67881158da8f6f58208e3. Android's latest public handoff reported completion. No competing correction or active substantial worker found. Rechecked pins before push.
- Tested executable source 7da7ec403422d26bd974e2bb774798e4e395c0ca plus profiling driver 768658b35e895a0e6ae358c90ab2b6c86ad131be. [Final feature SHA 3bc5d7259527de53970f129a813aa8b4ff002d6d](https://github.com/suraj-singh12/recall/commit/3bc5d7259527de53970f129a813aa8b4ff002d6d) includes the attended helper, removes an obsolete CSV option and documents the run. Same Rust and UI content. Only feasibility/rcl0-windows changed. Shared tracker untouched.
- **PASS** Before and after, original 24ba2e394a9c51df227c13cb529b7d73848c25a9 and candidate tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386, 17 exact blobs, 14 original SHA-256 entries, clean including ignored files. Restored fixture originals read only, equal to known source bytes before and after. Copies in fresh installations also matched.
- Windows 11 26H2 26300.9974, SDK MakeAppx 10.0.26100.7705, MSVC 14.44, Rust/Cargo 1.101.0, locked Tauri 2.13.1, SQLite 3.50.2, installed WebView2 and Edge 159.0.4402.78, Node 24, Playwright 1.66.0, Python 3.14, PowerShell 7.7. Both local builds optimized x64 release. Baseline 7m55s including dependency build, correction 1m42s with cache. Verified Rust component hashes against previous official pins and Playwright package integrity. Rebuild hash differs from original receipt. No deterministic-build claim.

| Artifact | SHA-256 |
|---|---|
| Pinned baseline rebuild | bffc9788cf3cb3fcff97fb2f3816b0e9f63a12a7338ca67d1535bc099ee7dbcb |
| Corrected executable and attended local copy | b588fb93b8fc6b733a34889bdfddd1acbfdc1a7d01fa6b7c69586cc1e9dbfa35 |
| Portable installer script | 7845cc574351c6110e4b4ea36d5bb562a3e5c6c618fb98784f51a10ed0e0c92d |
| fixture.png, 105 bytes | faebf1d23b740c3068b7fb4c3a4ed4089d9f0753e6a9d58470982736a37e6e6e |
| fixture.bin, 256 bytes | 40aff2e9d2d8922e47afd4648e6967497158785fbd1da870e7110266bf944880 |
| unicode.txt, 42 bytes | bb9dca183f5310228d49b539b0d064bdc40710e75e012d6e9bf6baeb51f49acc |

### Physical gates and fixes

| Check | Status | Expected and observed |
|---|---|---|
| Tray registration and lifetime | PASS | Actual resident process, menu registered, Destroyed then zero WebViews and a responsive shortcut. |
| Physical notification-area menu selection | BLOCKED | Permitted desktop inventories exposed proof windows but neither taskbar nor hidden-icon overflow. No blind input or taskbar changes. No tray event observed. Menu dismissal, exact one-row tray save and its recovery NOT TESTED. Programmatic tray invocation NOT TESTED and would not qualify. |
| Closed shortcut | PASS | Real Ctrl+Alt+Shift+F9 from a separate synthetic WinForms window saved exactly one 12-byte event per cycle with windows=0. Three baseline and three corrected events verified. |
| Window lifetime | PASS | New optional --resident defers WebView creation. Ctrl+Alt+Shift+F10 reopens Today or focuses the single view. Repeated request logged existing view, no second window. Cancel, Escape and Alt+F4 each destroyed the view. All six WebView2 children exited on each close. No accumulating child count over three cycles. Long-run leak freedom NOT TESTED. |
| Visible idle working set | FAIL | Expected under 200,000,000 bytes for the complete tree. Both release builds exceed it. No trimming, protection changes or excluded children. |
| Windowless idle | PASS | New cold --resident registration in 336 ms wall including polling. Zero WebViews, one console child. Parent 18,108,416 + child 11,223,040 = 29,331,456 bytes (27.97 MiB). Private 2,994,176 + 1,986,560 = 4,980,736 (4.75 MiB). CPU 0.140625 + 0.046875 s unchanged over 5.3 s. This state alone meets the target. |
| Windows Share Target | BLOCKED | Both processes returned 15700 from GetCurrentPackageFullName. SDK present, no package identity or registered proof handler. Genuine chooser NOT TESTED. [Microsoft Win32 guidance](https://learn.microsoft.com/en-us/windows/apps/develop/windows-integration/integrate-sharesheet-receive) requires MSIX or external-location identity, windows.shareTarget declaration and activation handler for selected formats. [Store-certified MSIX signing](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options) is a conditional ₹0 candidate. First authorize an isolated trusted identity, handler and chooser test. Separate owner approval and eligibility verification required before any Store onboarding or submission. No signing, registration, trust or Developer Mode changes. |
| Keyboard and cancellation | PASS | Actual Tab focus ring reached Capture then Cancel. Enter on Cancel returned to zero views and verified zero rows. Escape after first reopen retained one. New Cancel is secondary. A real double-click on Capture added one row in 6.172 ms, with visible save feedback. Repeated Enter suppression also passed in the isolated IPC stub. |
| Accessible labels and scaling | PASS | Windows accessibility tree exposed Today, New memory, Capture, Cancel and count. Screen reader speech NOT TESTED. Actual 320×480, 440×360, 1536×794 at 125% and 293×240 effective at 150% WebView zoom all had zero horizontal overflow. Compact spacing kept status bottom at 202.67 of 240 px. Isolated Edge DOM tests at 293/320/375/414/1440 passed. Normal body, primary and secondary text contrast 12.70, 6.52 and 13.41 to 1. |
| Reference comparison | FAIL | Inspected running frozen narrow 320 and desktop 1440 alongside native captures. Today and green Capture remain recognizable. Date rail absent. Grouped previews replaced by a single synthetic card. Search absent. Navigation lacks the desktop sidebar and narrow destinations. Destination selection absent because the route is fixed. Each remains a product gap. No redesign or RCL1 implementation. |
| Drop and restart integrity | PASS | One actual OLE gesture received all three verified copies. Corrected process forcibly terminated with eight records. Restart verified three shortcuts, one button, PNG, binary, Unicode and one Edge record. Exact decrypted bytes, event identity, fixture account and native destination validated. Ready 575 ms, wall 655 ms. |
| Queue and native messaging | PASS | Actual isolated Edge worker reboots retained encrypted pending input, refused logout/account/destination substitution and mock quota, cleared only after local ACK. Absent bridge refused. With main window destroyed, native commit lost reply. Relaunch retried same ID, exactly one authenticated row before and after. Seven malformed/unauthorized direct frames rejected. Temporary registration removed. Mock receiver only. |
| Storage and offline boundaries | PASS within simulation | Reference rollback and FTS5 checks passed. Independent SQLCipher/FTS5 evidence above reused. Integrated SQLCipher NOT TESTED. App used embedded assets and process-only resolver/proxy simulation. Host disconnect NOT TESTED. Network, remote desktop, taskbar and security policies untouched. |

**Minimum attended verification** — run the preserved local Verify-Tray.ps1 in PowerShell 7 and follow its single tray test. Close Recall, dismiss the real Recall RCL0 menu once and confirm, then select Capture once. The helper checks zero rows, one authenticated tray row, forced restart and cleanup. Its startup, destruction and cleanup on missing interactive input were exercised. An unattended run stopped at the prompt as expected. No tray PASS inferred.

### Matched memory evidence

B = pinned release, C = corrected release. One warm-up each (619 and 602 ms internal). Three manual visible → destroyed → closed shortcut cycles. Baseline had no reopen command, so each following visible interval required a fresh process. Corrected intervals reused one PID. Baseline ready 479/673/726 ms (541/756/816 ms wall). Corrected first ready 552 ms (619 wall), then 546/525/529 ms to reopened ready callback. Closed commits B 7.607/8.958/6.941 ms, C 18.851/16.845/6.251 ms.

Working set (WS) and private bytes as parent + all children, total bytes (MiB). CPU in cumulative seconds for parent + live children at sample time, not utilization. Exited children drop out. Visible rows include six WebView2 children and one console host. Closed rows include the console host alone. Last settled samples before transition and first post-commit samples at roughly one-second intervals, not instantaneous peaks.

| State | Children | WS bytes | WS total (MiB) | Private bytes | Private total (MiB) | CPU seconds |
|---|---:|---:|---:|---:|---:|---:|
| B1 visible | 7 | 30203904 + 339537920 | 369741824 (352.61) | 5492736 + 138104832 | 143597568 (136.95) | 0.234375 + 2.34375 |
| B1 closed | 1 | 30834688 + 8519680 | 39354368 (37.53) | 5513216 + 1466368 | 6979584 (6.66) | 0.3125 + 0.03125 |
| B1 capture | 1 | 31027200 + 8519680 | 39546880 (37.71) | 5582848 + 1466368 | 7049216 (6.72) | 0.3125 + 0.03125 |
| B2 visible | 7 | 30277632 + 340656128 | 370933760 (353.75) | 5525504 + 144646144 | 150171648 (143.21) | 0.34375 + 2.015625 |
| B2 closed | 1 | 31035392 + 8617984 | 39653376 (37.82) | 5664768 + 1585152 | 7249920 (6.91) | 0.359375 + 0.03125 |
| B2 capture | 1 | 31191040 + 8617984 | 39809024 (37.96) | 5734400 + 1585152 | 7319552 (6.98) | 0.375 + 0.03125 |
| B3 visible | 7 | 30404608 + 339480576 | 369885184 (352.75) | 5644288 + 140869632 | 146513920 (139.73) | 0.375 + 2.03125 |
| B3 closed | 1 | 31133696 + 8613888 | 39747584 (37.91) | 5783552 + 1576960 | 7360512 (7.02) | 0.390625 + 0.03125 |
| B3 capture | 1 | 31170560 + 8613888 | 39784448 (37.94) | 5726208 + 1576960 | 7303168 (6.96) | 0.390625 + 0.03125 |
| C1 visible | 7 | 30392320 + 347316224 | 377708544 (360.21) | 5677056 + 145993728 | 151670784 (144.64) | 0.515625 + 2.640625 |
| C1 closed | 1 | 30765056 + 8519680 | 39284736 (37.46) | 5509120 + 1454080 | 6963200 (6.64) | 0.5625 + 0.015625 |
| C1 capture | 1 | 30978048 + 8519680 | 39497728 (37.67) | 5513216 + 1454080 | 6967296 (6.64) | 0.5625 + 0.015625 |
| C1 reopen / C2 visible | 7 | 33513472 + 344166400 | 377679872 (360.18) | 6250496 + 150036480 | 156286976 (149.05) | 0.9375 + 2.15625 |
| C2 closed | 1 | 33640448 + 8601600 | 42242048 (40.29) | 6225920 + 1540096 | 7766016 (7.41) | 0.96875 + 0.015625 |
| C2 capture | 1 | 33517568 + 8601600 | 42119168 (40.17) | 6037504 + 1540096 | 7577600 (7.23) | 0.96875 + 0.015625 |
| C2 reopen / C3 visible | 7 | 33804288 + 342753280 | 376557568 (359.11) | 6270976 + 151851008 | 158121984 (150.8) | 1.390625 + 2.015625 |
| C3 closed | 1 | 33775616 + 8601600 | 42377216 (40.41) | 6230016 + 1540096 | 7770112 (7.41) | 1.46875 + 0.015625 |
| C3 capture | 1 | 33681408 + 8601600 | 42283008 (40.32) | 6164480 + 1540096 | 7704576 (7.35) | 1.46875 + 0.015625 |
| C3 reopen | 7 | 33898496 + 343429120 | 377327616 (359.85) | 6340608 + 150093824 | 156434432 (149.19) | 1.6875 + 1.640625 |

B median 352.75 MiB including console host, close to the original 348.02 MiB using the earlier narrower process filter. C visible median across first three intervals 360.18 MiB. No visible-memory improvement established. A representative C reopen had six WebView2 working sets of 75,714,560 / 37,011,456 / 20,803,584 / 64,004,096 / 10,731,520 / 125,595,648 bytes, plus console 8,601,600. Shared pages can be counted repeatedly. Private bytes are a separate metric. The shell already destroyed WebViews on close. This correction avoids creating one before it is needed and allows reopening in place. Next measure a minimal native capture surface with deferred WebView against the same visible workflow before changing architecture. Do not waive the visible target.

### Reproduction and cleanup

Follow the [focused guide](https://github.com/suraj-singh12/recall/blob/3bc5d7259527de53970f129a813aa8b4ff002d6d/feasibility/rcl0-windows/README.md#focused-correction-1). Extract 1741575 with git archive into a separate directory. Build from each desktop directory with `cargo build --release --locked -j 3`, adding --offline after cache preparation. Use the hash-checked portable installer with -FixtureSource and fresh directories. Run separately with paths from the guide.

```powershell
node "$p/interface.cjs"
node "$p/reference.cjs"
py -u "$p/profile.py" $before --baseline
py -u "$p/profile.py" $d
node "$p/edge.cjs" $exe
node "$p/host-test.cjs" $exe
& $exe --verify
py "$p/desktop/check.py" $exe --kill
& $exe --narrow
& $exe --zoom
& $exe --resident
& "$p/measure.ps1" $d
```

Run bridge checks with the main window destroyed. Stop only the verified proof PID between independent GUI launches. For direct launches record that PID in fixture/pid before sampling from another shell. Use --clean after testing each installation.

Both disposable test keys removed, no proof processes left, isolated profiles, tools and builds removed. Preserved the requested local attended kit without a credential, local measurement evidence, prior lab and original inputs. No private evidence or binary uploaded. No acceptance or promotion.
