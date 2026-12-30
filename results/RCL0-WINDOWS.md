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
