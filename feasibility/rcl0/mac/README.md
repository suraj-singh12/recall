# RCL0-01 · Mac follow-up

30 December 2026, 14:51–14:59 UTC. [Tested sources](https://github.com/suraj-singh12/recall/commit/9282c08919f59b3aa180ab6eea1e1e0757676525) on physical Apple M3 arm64 macOS 27.3. ₹0. These results update the [first receipt](../README.md). Reuse the original Chrome and Brave tests, synthetic Linux checks and capacity worksheet. No production data or services.

| M0 gate | Observed result | Scope |
|---|---|---|
| A · PASS | Temporary .app installed under user Applications. Executable matched local build. Offline subprocess saved synthetic-01 and reopened a single unchanged record after forced exit. | Tauri 2.13.1 debug build. Child process outbound IP denied. No system network change, distribution or Gatekeeper claim. |
| B · PASS for document open | After the webview was destroyed, Launch Services delivered an unexpected input and the app refused it. An offline Chromium 160.0.8195.19 Blob download supplied a Unicode file. Explicit open delivered it to the running app without a webview. Saved bytes matched. Forced exit and identical delivery after relaunch returned Reopened with the same inode. | Fixed test folder and synthetic plaintext file. Automated open -a, no claim of direct browser Share, Finder or Photos UI. Menu bar, shortcut, drag gesture and signed Share extension NOT TESTED. |
| E · functional PASS | Playwright Firefox 162.0 build 1586 launched after creating profile parents in a disposable home. Same-page checks passed. Full relaunch recovered one record with route and nonextractable key intact. Wrong AAD and damaged bytes refused. OPFS present, persisted false. | Browser version matched Playwright metadata. macOS codesign verification subsequently failed for missing resources. Treat this as test-build evidence only. Signed stable Firefox and eviction behavior remain unverified. No protections changed. |
| F · PASS in fixtures | Four isolated Chromium worker launches. Missing native host refused without a web queue entry. Native reply lost then retried to one record. Separate encrypted web-only queue survived restart, refused account switch, logout and changed destination, retried identical identity against a synthetic deduplicating receiver, cleared only on simulated ACK and remained empty after restart. | Direct host tests rejected foreign sender, oversized, truncated, malformed schema, empty and changed destination frames with zero writes. No production web service, registered app pairing or live hostile-page test. |
| G · PASS | SQLCipher 4.12.0 Community, Python 3.12 sqlcipher3 0.6.2. Encrypted FTS5 lookup, Unicode note, binary media, crash rollback, lost ACK, deduplication, route refusal, wrong key, modified page and integrity checks passed. | Separate storage proof. SQLite primitives remain candidates. No production migration, key escrow or lost-device recovery. |
| G · PASS | Disposable file Keychain refused locked access (-25293), then unlocked, retrieved the test key and decrypted AES-GCM data. A fresh Python process used the recovered key to reopen the encrypted database and verify exact note and media. QA keychain deleted. | Swift 6.4.4, legacy macOS file Keychain API scoped to a new vault. Process-local prompts disabled. Synthetic key passed over anonymous pipe. No personal vault or product key tested. |
| I · PASS for proof | Today and Capture shell checked green fill, 14px font, 9px radius, size, focus and overflow in installed webview. Chromium shell test at 320, 440 and 1440 px passed Tab, visible focus, Enter, disabled state and status with simulated IPC. | Baseline previews reviewed separately. No full product UI, VoiceOver or physical mobile acceptance. |

Final executable SHA-256 bb4abb61a438797d734c37c58372f8e3408bc5e88293a8f00254fbfa82017b95. Offline ready 1125 / 277 ms, elapsed 1763 / 315 ms, parent RSS 97104 / 96960 KiB. Window destruction runs ready 276 / 334 ms. Single observations only. The first offline harness also restricted the observer's ps command. The corrected run restricts only the application child. Earlier Firefox startup failures are superseded only for the isolated test profile.

## Reproduction

Start in feasibility/rcl0 with isolated absolute QA, TMPDIR, CARGO_HOME and CARGO_TARGET_DIR, locked Rust 1.100.0 dependencies, Xcode command line tools, Node 26.12.1, Playwright 1.66.0 on NODE_PATH, bundled Chromium and SQLPY set to an absolute Python with sqlcipher3. Use only a disposable test environment authorized for temporary installation and keychain creation/removal.

```sh
(cd desktop && cargo build --offline --locked -j 2)
python3 mac/bundle.py "$CARGO_TARGET_DIR/debug/recall-probe"
python3 mac/host_test.py
node extension.cjs
node mac/interface.cjs
"$SQLPY" -IB mac/store.py
swiftc -module-cache-path "$QA/swift-cache" mac/vault.swift -o "$QA/vault"
"$QA/vault" "$SQLPY" "$PWD/mac/store.py"
```

Browser scope now covers Chrome, Brave and Edge. Earlier Firefox measurements are historical only.

Proceed with evidence review only. M0 remains open for cross-platform proof. No new architectural commitment, release or promotion.


## M0-B follow-up on physical Mac

[Tested source ee49f7b](https://github.com/suraj-singh12/recall/commit/ee49f7b41fa6b3adc8ca42058b6d5e9999aa1d15). Run `bash feasibility/rcl0/mac/menu-test.sh` from the repository root in a graphical session. Installed Swift tools only, ₹0. The temporary AppKit accessory attached a status menu without a main window. Empty input refused. Synthetic Unicode on a private pasteboard matched the atomic file byte for byte. The first shifted shortcut failed. Local Command-K passed, retry reopened one event and a deliberate second event created exactly two files. Temporary build removed. The independent route suite passed rollback, retry identity, lost ACK, quota, replay, framing and authenticated media. Its default SQLite lacked cipher_version. See the prior separate SQLCipher receipt.

This demonstrates AppKit menu dispatch and a synthetic local key equivalent alongside the earlier installed Tauri document-open proof. No global shortcut, manual menu selection, signed Share extension, Finder/Photos chooser, product UI integration or encryption claim for this disposable file. Keep native Share conditional. No system settings changed.
