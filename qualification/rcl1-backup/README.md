# RCL1 · cross-platform backup limit conformance

This is a qualification-only increment for R21/R02. It does not change product caps or declare M1 accepted. Android PR #11 ([0d8d6f8](https://github.com/suraj-singh12/recall/commit/0d8d6f808b77b42dc05ab355b9c8887d870b7615)) permits 2 MiB originals, 6 MiB serialized payload and 500 events; integrated browser permits 8 MiB originals and 32 MiB payload. Existing Android exchange evidence uses only a 1.1 MB binary, and does not isolate a desktop-valid oversized original. The Android restore must refuse the entire unsupported backup, not silently strip the file or commit the preceding valid note.

## Local evidence (31 December 2026)

Integrated source `b36c741c09404b08b4e991b33878f87e5b1c20b1`; Linux x86_64, Node 24.24.0. No added dependencies or data beyond generated synthetic bytes. From this checkout:

```sh
node --js-base-64 qualification/rcl1-backup/generate.mjs /tmp/recall-rcl1-fixtures-20261231
node --js-base-64 --test app/tests/library.test.mjs
```

Use a NEW output directory; the generator refuses overwrites. On Node versions supporting Uint8Array Base64/hex natively, omit the flag if unavailable. Initial plain Node 24 invocation failed for missing `toHex`; the flagged invocation succeeded. It uses actual `capture`, `append`, `derive`, `seal`, `open` and `decode` from `app/library.mjs`, not a replica of the crypto protocol. Both files contain a root Unicode note and appended original; their payload sizes are well below Android's total limit. Generated envelope contents and IDs vary by run.

| Check | Observed | Status |
|---|---|---|
| 3 MiB original | 3,145,728 bytes; serialized 4,195,266; envelope 5,593,795 | Browser module PASS |
| 4 KiB original | 4,096 bytes; serialized 6,426; envelope 8,675 | Browser module PASS |
| Both | Exact field/byte roundtrip; same-ID retry no-op; changed retry rejected | Browser module PASS |
| Existing browser library tests | 4/4 passed | PASS |
| Prototype | tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`; original 14/14 checksums | PASS |
| Android atomic refusal, compatible retry, export/reopen | Test source provided below; no Android SDK/adb/Gradle/emulator on this Linux host | NOT RUN |

Neither fixture is a physical desktop or Android test, and no universal compatibility claim is made. Do not commit generated `.enc` files; the test passphrase is public, synthetic-only.

## Pending Android runner procedure

Use a new disposable Android checkout at the exact PR #11 revision, with already available JDK 17, Gradle 8.9, Android SDK platform 35, cached dependencies and a fresh disposable AOSP API 34 emulator. Do not use a retained user installation, personal data, or paid runner. No product code modifications are needed. In the qualification branch checkout generate fresh synthetic fixtures and use absolute paths:

```sh
QUAL="$PWD/qualification/rcl1-backup"
OUTPUT=$(mktemp -d)/fixtures
node --js-base-64 "$QUAL/generate.mjs" "$OUTPUT"
# In a separate clean disposable Android checkout at 0d8d6f8:
cd /path/to/disposable-android-checkout
[ "$(git rev-parse HEAD)" = 0d8d6f808b77b42dc05ab355b9c8887d870b7615 ] || exit 1
mkdir -p android/src/androidTest/assets/rcl1-conformance
cp "$OUTPUT"/*.enc android/src/androidTest/assets/rcl1-conformance/
cp "$QUAL/BackupLimitConformanceTest.kt" android/src/androidTest/java/org/recall/local/
cd android
# Verify exactly one disposable Android emulator (and no physical devices) attached first.
gradle --offline connectedDebugAndroidTest \
  -Pandroid.testInstrumentationRunnerArguments.class=org.recall.local.BackupLimitConformanceTest
```

Expected: oversized restore raises a validation error before entering the writer, the original empty account/device/library remains identical on reopen, compatible import preserves source account, event IDs, captured device, group and original bytes while retaining local device, identical commit retry creates one event, re-encrypted export reopens exactly, and existing library refuses another restore unchanged. Test creates a separate temporary database/envelope in the test installation's cache and deletes only that directory. Keystore access is still scoped to the disposable installation. Do not commit copied assets/test files to the Android branch. Record the exact source head, generated input sizes/checksums, runner details and real test result; HQ may then review whether the isolated regression is suitable to integrate after #11. No staging, release or main promotion implied.
