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

## Correction round 1 · 30 December 2026

This section supersedes the earlier Android database, scheduler, APK and reproduction findings. Prior evidence above remains historical. Starting feature 120ec0611ec8194b5dfd14e0036e71e8fd487816 and result 301edcd477eba8ab600aec92ab3535ccd204cc35 matched remote refs before acknowledgement at 16:01 UTC. Same Devin worker, workspace, SDK, KVM AOSP API 34 x86_64 image and toolchain as above. Synthetic disposable inputs only. Additional expenditure **₹0**.

- Tested [Android source a61819e55d1da82050eb29a2cb302afdc24b2bdb](https://github.com/suraj-singh12/recall/commit/a61819e55d1da82050eb29a2cb302afdc24b2bdb) on draft [#4](https://github.com/suraj-singh12/recall/pull/4). Feature tip e1ea4ba8abbc0e8facff91042fba883ac43cac5e adds documentation.
- Private session ca624f8f636b4be49d10d5ff0d41beca → Artifacts → round 1 rebuilt pair. Select by hash because earlier APKs share filenames. Both passed apksigner v2 verification. Local debug signing identity affects reproducibility.
- RecallProbe-debug.apk SHA-256 `435690871d4180dd655b4708354322948ee02667cef99043eb2c246e521f431b`
- RecallProbe-debug-androidTest.apk SHA-256 `be74b2ae6135b2b9fae02ec9668707ac1176bf526b1bce1e80e415e40e0d0035`

### Database and dependency

One authoritative app-private SQLCipher library holds installation UUID, event ID, account, destination, pending flag, JSON payload, original attachment bytes and FTS5 external-content index. A transaction commits each capture with its pending state and trigger updates. Android Keystore wraps a random 32-byte database secret using AES-256-GCM with a fresh IV and database-specific authenticated data. The envelope is atomic in no-backup storage. Saved activity state wraps the event ID. Access fails closed on an existing database without a usable envelope. No plaintext migration or fallback.

- **PASS** — [Zetetic Android 4.14.1](https://github.com/sqlcipher/sqlcipher-android/tree/v4.14.1), coordinate `net.zetetic:sqlcipher-android:4.14.1`, AndroidX SQLite 2.6.2. Gradle pins the AAR, POM and module checksums for this component. AAR SHA-256 `468b3ca671eac27b100da0528b3e20a13cd12705e5e3a057ed2adf1a83f6699b` matched [Central metadata](https://repo.maven.apache.org/maven2/net/zetetic/sqlcipher-android/4.14.1/sqlcipher-android-4.14.1.module). Repository checksum verification only. No independent publisher signature verification or audit of other dependency groups.
- **PASS** — both packaged BSD-style notices matched [Android](https://github.com/sqlcipher/sqlcipher-android/blob/v4.14.1/LICENSE) and [core](https://github.com/sqlcipher/sqlcipher/blob/v4.14.0/LICENSE.md) tags. All four unstripped libsqlcipher.so files matched AAR bytes and contained ENABLE_FTS5. x86_64 runtime passed. arm64-v8a, armeabi-v7a and x86 runtime **NOT TESTED**.

### Emulator checks

| Status | Observation |
| --- | --- |
| PASS | Three JVM tests. Connected XML reported 10 cases, eight passed with two mode-only skips invoked separately below. Offline debug lint reported no issues. Test-only Rust JNI budget check passed. |
| PASS | App PRAGMA cipher_version returned `4.14.0 community`. FTS5 unicode61 matched École and Καλημέρα, removed the old matches after changing the indexed body to mañana, rebuilt the index, closed and reopened, found mañana, deleted the row and passed the FTS integrity command. This tests SQL triggers directly. No product editing UI. |
| PASS | Correct local key reopened the library. Missing envelope, wrong random database secret wrapped by the valid key, changed GCM tag and a flipped byte at offset 100 of page one all refused access on disposable copies. Checked original database and envelope bytes after trials. Keystore key encoding was unavailable. |
| PASS | Recovery used a closed encrypted snapshot plus a separately wrapped database secret. An independent ephemeral synthetic AES key authorized rewrapping under the local Keystore key after loss of the copy’s envelope. The restored record and search token matched. Ordinary reopen needed only the original envelope. |
| PASS | Same-event retry kept the same JSON, account and installation with one pending row. A distinct deliberate event created a different memory. An abort trigger rolled back insertion and allowed retry. Missing grants and file scheme were refused. |
| PASS | Online access was disabled for two cold SENDs (Unicode text and URL), image SEND and PNG plus text SEND_MULTIPLE. Revoking only the second grant before confirmation rejected a further pair. Deleted fixture sources and checked copied PNG and text bytes. |
| PASS | Intentional process kill after a 600,000-byte uncommitted insert. Restart and offline AVD reboot each returned four committed rows, four pending, no interrupted row or indexed token, and one match each for café and 東京. Rechecked event, account, installation and attachments after reconnect. |
| PASS | Generic WorkManager chain survived offline restart. First nonempty scan retried under connected constraint with linear 10 s backoff. Reconnect completed the chain with four records and zero pending. No event, destination, account or attachment inputs in work requests. Verification is local only. |

Initial old-format data was refused. Only disposable data was reset. Enabling WAL initially failed because SQLCipher reused a cleared passphrase for a pooled connection. Keeping that array until close fixed the failure. During the clean rebuild the AVD exited before connected testing. Restarted the same AVD and separated static and connected tasks. The APK hashes matched across reruns.

### Reproduction

Use the [updated setup and physical guide](https://github.com/suraj-singh12/recall/blob/e1ea4ba8abbc0e8facff91042fba883ac43cac5e/feasibility/rcl0/android/README.md#physical-m0-d-acceptance). Cache dependencies first. From the corrected checkout with the setup above run the following on a dedicated, empty, unlocked AOSP emulator. This resets disposable receiver data and reboots the AVD. The earlier direct shell SQLite commands against library.db apply only to the historical proof.

```sh
cd feasibility/rcl0/android
gradle --offline clean assembleDebug testDebugUnitTest lintDebug assembleDebugAndroidTest
gradle --stop
adb -e wait-for-device
adb -e shell 'until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 1; done'
adb -e shell wm dismiss-keyguard
gradle --offline connectedDebugAndroidTest
sha256sum build/outputs/apk/{debug,androidTest/debug}/*.apk
for apk in build/outputs/apk/{debug,androidTest/debug}/*.apk; do apksigner verify --verbose "$apk"; done
adb -e install -r build/outputs/apk/debug/RecallProbe-debug.apk
adb -e install -r -t build/outputs/apk/androidTest/debug/RecallProbe-debug-androidTest.apk
adb -e shell pm clear org.recall.probe
python3 -u emulator.py
adb -e logcat -d -s RCL0:I
```

### Observations and limits

- **PASS, bounded canary scan.** Live rollback journal, database, WAL and SHM were observed across journal modes. The no-backup directory included the wrapped secret, WorkManager database, WAL and SHM. Shared preferences contained no files. The capture checks scanned 27 text markers (UTF-8 and UTF-16LE) plus raw fixture bytes, including event, memory, installation, synthetic account, attachment identifiers, hashes and content. Separate live sidecar tests used a random searchable token. No matches in the scanned files or up to 2,000 app-visible log entries. Six fixed markers were absent from available adb log buffers before reboot and after draining. Pending is an encrypted integer column verified through app queries. A single bit cannot serve as a unique canary.
- **Residual exposure.** File names, sizes, change times, Keystore alias, generic worker class, job IDs, dependency chain, connectivity constraints, timing, counts and retries are observable. One job succeeded on attempt two and ten on attempt one, including empty scans. Android and sender handle share extras, grant URIs and source bytes. The synthetic account constant is in the APK. Authorized debugging and process memory can expose plaintext and keys in use. Scans exclude historical deleted blocks and inaccessible logs.
- **Measurements.** Cold adb TotalTime 1,405 ms for text and 1,235 ms for URL. Eleven link commits with an open library took 3,684–6,305 µs, median 4,540 µs. Offline sample after restart showed 36,952 KiB PSS, 144,688 KiB RSS, 32,768-byte database and 16,928-byte journal. App/test APK sizes were 9,894,927 and 408,728 bytes. Single emulator observations only.
- **PASS, frozen baseline.** All 17 prototype entries matched tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`. From repository root run `git rev-parse HEAD:prototype` and `git show 24ba2e394a9c51df227c13cb529b7d73848c25a9:prototype/SHA256SUMS | sha256sum -c -` on the feature revision. All 14 checks passed.
- **NOT TESTED.** Physical Keystore alias invalidation, hardware security level, arbitrary page tampering, rollback to older valid snapshots, recovery without authorized material, cross-device restore, production escrow, real accounts, cloud acknowledgement, large media, OEM power management and full product parity. Keep the 512 KiB combined limit and single synthetic destination for this proof. Fresh OS deliveries can create distinct events. Precommit loss can require sharing again.
- **BLOCKED, physical M0-D.** No authorized phone available. Follow the linked procedure with the rebuilt private pair on an approved disposable profile. Verify device ABI, chooser shares from real apps, revoked access, offline kill and reboot, encrypted search and copied bytes, snapshot recovery and network interruption. Retain sanitized counts and remove fixtures. Require independent review and physical evidence before acceptance.

**Final round 1 status — PASS on the Android 14 x86_64 emulator. Physical acceptance and production recovery remain open.** Keep the draft unmerged. Additional spend ₹0.
