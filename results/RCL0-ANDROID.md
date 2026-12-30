# RCL0-ANDROID · native feasibility receipt

**Partial PASS — Android emulator. Physical M0-D acceptance BLOCKED.** Devin, one cloud workspace, 30 December 2026 approximately 14:49–15:02 UTC. All fixture data synthetic. **Actual additional expenditure ₹0**. Local builds and KVM only, no paid runners, production services, inference, deployment or distribution. One draft [PR #4](https://github.com/suraj-singh12/recall/pull/4) into dev. Independent review and physical acceptance pending. M0 remains open.

## Revisions and environment

- Verified dev and main at 1b19f89ffce322fdb9ce998817acf5145c2e523c. No existing Android assignment in live branches, PRs, open issues, worktrees or result path. Both new branches start on that dev commit. This result branch contains evidence only.
- [PR #3](https://github.com/suraj-singh12/recall/pull/3) at 9ab91938aaff83c9b3c4cefaa4c8ee43c43469d9 left Android open. [PR #2](https://github.com/suraj-singh12/recall/pull/2) at 41e153f0bf8da3e7679b93ac94f26bfa1ef8c145 supplied the standing gates. Neither branch was integrated.
- Tested [source a1246be8cfc6f105fa6736ba8bb830672d740547](https://github.com/suraj-singh12/recall/commit/a1246be8cfc6f105fa6736ba8bb830672d740547). Feature tip 120ec0611ec8194b5dfd14e0036e71e8fd487816 adds documentation only. [Build and phone guide](https://github.com/suraj-singh12/recall/blob/120ec0611ec8194b5dfd14e0036e71e8fd487816/feasibility/rcl0/android/README.md).
- Ubuntu 22.04.5 x86_64, kernel 6.8.0-1060-aws, 7.7 GiB RAM, KVM. OpenJDK 17.0.21.1, Gradle 8.9, Android Gradle plugin 8.7.3, Kotlin 2.0.21, WorkManager 2.9.1, AndroidX runner 1.6.2 and ext JUnit 1.2.1, JUnit 4.13.2, Rust 1.100.0 with rust-lld.
- SDK 35 r2, target 35, min 26, build tools 34.0.0, platform tools 37.0.3, adb 1.0.41. Emulator 37.3.10 build 16970787, AOSP default x86_64 API 34 Android 14 UE1A.230829.036.A1, 720 × 1280 at 320 dpi, 2 cores, 1800 MiB RAM, headless SwiftShader. No physical device attached.

## Private artifacts

The authorized location is the originating private Devin session's pinned Artifacts, accessible to authorized session participants. No public binary or signing key. Verify the original downloads before use. Other debug signing keys or builds can change hashes.

| File | SHA-256 |
|---|---|
| RecallProbe-debug.apk (2,281,525 bytes) | cf7ba17a88399e5949fb6e42628410dd11a265118a1d9b4dfad079380ca5b73b |
| RecallProbe-debug-androidTest.apk | 8b77b715182fdad3e2fbe1916aaac15c42dd5ee6ddff53d5b6d184ed70dd38c8 |

## Observations

Kotlin uses a native diagnostic Activity, explicit New memory confirmation and a serialized app-private SQLite writer. Each committed row atomically contains one sealed capture with its copied originals and one pending flag. A unique WorkManager job checks the record locally when connected. It deliberately retries once. No upload occurs. The separate test APK supplies a different UID, private content provider and Rust JNI test.

| Check | Status | Expected and observed |
|---|---|---|
| Build, install and signature | PASS | Debug and instrumentation APKs built and installed. apksigner verified app v2, one signer. |
| JVM | PASS | 3/3 exact boundary, overflow and empty stream. |
| Lint | PASS | Zero errors, four newer dependency notices. |
| Connected suite | PASS | XML recorded six passes, zero failures, two mode-specific skips exercised separately below. |
| ACTION_SEND text and link | PASS | Package-scoped implicit intents resolved after force-stop. Cold note and URL each added one record, exact text and link kind verified after restart. |
| Image and ACTION_SEND_MULTIPLE | PASS | Cold PNG and warm PNG plus TXT from test UID. Counts 3 then 4. Decoded 2-pixel-wide PNG, matched PNG bytes across shares and exact paired text after deleting sources. |
| Denied and revoked grants | PASS | Rejected file scheme and missing read grant. Revoked second stream before confirmation, visible failure, count remained four. No partial multi-file commit. |
| Keystore and authentication | PASS | AES-256-GCM round trip. Key encoding unavailable, wrong event AAD and altered ciphertext rejected. Readback survived reboot. Hardware backing unverified. |
| Transactions and identity | PASS | Injected SQLite AFTER INSERT abort left no capture. Same ID retried once committed, repeat ID remained single, fresh ID created a separate memory. |
| Process loss | PASS | Explicit kill with a 600,000-byte uncommitted insert produced expected instrumentation crash. Separate restart verification passed, interrupted row absent, four records readable. SQLite integrity_check returned ok. |
| Offline and network return | PASS | No default network. Four captures, four pending checks, zero attempts. Reconnect yielded four RETRY results then four SUCCESS results about 10.1 seconds later. Four rows and zero pending, two attempts per job. |
| Full restart | PASS | Cold launcher reopened with four pending while offline. After completion an emulator reboot and repeat postRestart test recovered all four with zero pending. |
| JNI | PASS | Test-only native Rust integer budget function loaded and executed on x86_64 at zero, limit and overflow. arm64-v8a packaged, runtime NOT TESTED. |
| Unified model | PASS (subset) | Version, synthetic account, installation ID, zoned timestamp, day, memory, event/capture ID, source route, kind, asset ID, URI, MIME, SHA-256 and bytes. Distinct memory per intentional share. Append, shared Rust domain, interoperability and multiple accounts NOT TESTED. |
| Stock SQLite 3.39.2 FTS5 | FAIL | Emulator sqlite3 returned no such module: fts5. Host Linux FTS results do not qualify Android. |
| SQLCipher | BLOCKED | Stock PRAGMA cipher_version returned no value. Separate audited build NOT TESTED. |
| Physical M0-D | BLOCKED | No approved phone in workspace. Real Gallery, browser and Files chooser, OEM power management and physical Keystore NOT TESTED. |
| Product M0-I | NOT TESTED | Diagnostic Capture flow only. Full Today, visual parity, accessibility, responsive product comparisons, release and staging remain open. |
| Prototype | PASS | Original and PR tip tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386, 17 entries, clean including ignored files, all 14 original SHA-256 checks OK. |

### Performance and storage

Final emulator am start -W TotalTime in ms was 1132 for text, 1227 for URL, 1911 for cold PNG including sender, 347 for warm multiple and 928 for cold reopen. Single samples exclude confirmation. Eleven in-process synthetic link saves measured median 5.403 ms, range 4.076–30.317 ms. These timings exclude picker and scheduling. Release targets and image p95 remain unqualified. After reopen dumpsys reported PSS 36,553 KiB and RSS 145,028 KiB. SQLite file 20,480 bytes with sealed values 424, 447, 735 and 953 bytes. WorkManager DB 106,496 bytes plus transient WAL 416,152 and SHM 32,768 bytes after draining.

### Corrections

Aligned Java/Kotlin targets to 17. Replaced a missing test FileProvider dependency with a bounded fixture provider and moved standalone sender code to Java because the test UID lacked Kotlin runtime. Loaded JNI directly from the test APK. Forced separate sender tasks after Android reused a prior activity. An offline connected build lacked the UTP plugin, so fetched build dependencies and reran successfully. Used Google's Maven Central mirror in the workspace after Central returned HTTP 429. The test native library packaged unstripped. The final scenario verified each save, second-grant revocation and retry states.

## Reproduction

Use the linked guide's disposable AVD and toolchain. Start from a separate checkout of the feature tip, with SDK tools on PATH. These commands clear only the dedicated probe's synthetic data and alter emulator connectivity.

```sh
git switch --detach 120ec0611ec8194b5dfd14e0036e71e8fd487816
base=24ba2e394a9c51df227c13cb529b7d73848c25a9
tree=8dc2f39b79e1b3735102a3a670bb8fc95a9f7386
test "$(git rev-parse "$base:prototype")" = "$tree"
test "$(git rev-parse HEAD:prototype)" = "$tree"
test -z "$(git status --porcelain --untracked-files=all --ignored -- prototype/)"
git show "$base:prototype/SHA256SUMS" | shasum -a 256 -c -
cd feasibility/rcl0/android
rustup target add x86_64-linux-android aarch64-linux-android
gradle clean assembleDebug testDebugUnitTest lintDebug assembleDebugAndroidTest connectedDebugAndroidTest
apksigner verify --verbose build/outputs/apk/debug/RecallProbe-debug.apk
sha256sum build/outputs/apk/debug/*.apk build/outputs/apk/androidTest/debug/*.apk
adb -e install -r build/outputs/apk/debug/RecallProbe-debug.apk
adb -e install -r -t build/outputs/apk/androidTest/debug/RecallProbe-debug-androidTest.apk
adb -e shell pm clear org.recall.probe
python3 emulator.py
adb -e shell 'run-as org.recall.probe sqlite3 databases/library.db "pragma integrity_check;select length(sealed),pending from captures"'
adb -e shell "sqlite3 :memory: 'pragma cipher_version;'"
adb -e shell "sqlite3 :memory: 'create virtual table sample using fts5(body)'"
adb -e reboot
adb -e wait-for-device
adb -e shell 'until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 1; done'
adb -e shell wm dismiss-keyguard
adb -e shell am instrument -w -e probe verify -e class org.recall.probe.LibraryTest#postRestart org.recall.probe.test/androidx.test.runner.AndroidJUnitRunner
adb -e shell 'run-as org.recall.probe sqlite3 databases/library.db "select count(*),sum(pending) from captures"'
```

## Physical handoff and decisions

Follow the [physical procedure](https://github.com/suraj-singh12/recall/blob/120ec0611ec8194b5dfd14e0036e71e8fd487816/feasibility/rcl0/android/README.md#physical-m0-d-acceptance) with verified private APKs on an authorized disposable phone. Record model, OS, ABI, build, signer and battery settings. Share only synthetic text, URL, image and paired files from real apps while cold and offline. Check one increment per confirmed save, zero on cancellation or revocation. Remove sources, interrupt a transaction, restart and reboot. Verify original bytes and count before and after connectivity changes. Record OEM delays, errors and any missing checks. Remove disposable packages afterward. Keep private evidence off Git.

Retain Kotlin and Android Keystore as candidates. The debug proof caps eight nonempty assets at 512 KiB combined and text at 32 KiB. In-memory Base64, provider stalls or premature EOF, key loss, exposed IDs, flags, byte lengths, installation preference and scheduling metadata require review. Same-event replay is idempotent only while identity survives. A fresh OS share is distinct. Death before commit can require re-sharing. Recovery scans run on launch and after save. WorkManager has no continuous execution guarantee. The app lacks Internet and broad storage permissions.

Require independent review, physical evidence, a bounded streaming design, key recovery strategy and Android encrypted database/search qualification before adopting the architecture. Keep JNI optional until shared contracts exist. No RCL1, merge or release.
