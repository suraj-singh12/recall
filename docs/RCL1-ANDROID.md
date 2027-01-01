# RCL1-04 · Android local trial

The feasibility receiver tested storage and delivery, but lacked integrated memory targets, historical devices, user-facing review and v1 exchange. This standalone Kotlin app reuses the RCL0 Keystore envelope, SQLCipher dependency and synthetic sender. It uses the integrated event shape and the frozen mobile design as its reference. See the [trial guide](../user-docs/ANDROID.md).

## Storage and retry

One SQLCipher database holds a bounded v1 snapshot split into 1 MiB rows to fit Android cursor windows. The wrapped random database secret lives in no-backup storage. The Keystore key stays on the installation. An initialization marker detects a missing database. SQLCipher corruption, missing keys and invalid envelopes stop opening. File lengths and filesystem timing remain observable. The app requests no network or broad storage permission.

Save reads every content URI while its grant is valid and freezes the batch before committing. The source records the input route and file URI where supplied. Android shares can omit sender identity. The app makes no sender attribution from untrusted intent extras. Prepared attempts retain IDs, account, installation, source, timestamp, destination and bytes for retry. A single writer checks against the latest library inside the transaction. Exact replay succeeds and conflicting reuse fails. Deliberate new shares have new IDs. Unsaved drafts and uncommitted retry state are memory-only. Process loss requires checking Today and sharing again if absent.

Search scans the decrypted in-memory events using normalized substring matching. It covers note/link content and metadata. Attachments stay in the encrypted snapshot. This small-library trial rewrites the snapshot on change and builds visible cards eagerly. Large-library scaling, attachment transcription and background delivery are outside this trial.

## Exchange boundary

The app uses the v1 JSON envelope from the integrated library, PBKDF2-HMAC-SHA256 with 600,000 rounds, a 16-byte salt, AES-256-GCM with a 12-byte IV and Recall.local.v1 as additional authenticated data. Restore authenticates, decodes and checks all fields, hashes, unique IDs and same-day root links before touching the live library. The write transaction rechecks emptiness, adopts the backup account and retains the local installation ID. Historical event devices remain intact.

The integrated app allows an 8 MiB original and 32 MiB payload. Android accepts 2 MiB originals, 500 events, a 6 MiB serialized snapshot including JSON escaping and a 10 MiB envelope. It requires exact fields, canonical Base64, nonblank identities, ISO instants, valid local dates and valid UTF-8 notes and links. Unsupported imports fail as a unit. Export to a document provider is subject to external write failures. Preserve an earlier verified copy.

## Reproduction

Use JDK 17, Gradle 8.9, Android platform 35, platform tools, Python 3 and Node 24.22.3. Set ANDROID_HOME and put adb on PATH. Use only one fresh disposable AOSP API 34 x86_64 emulator with 320 dpi and 720×1280 display, unlocked, Wi-Fi on and airplane mode off. The commands below clear the trial package between independent suites. The lifecycle script temporarily changes connectivity and resolution, reboots the emulator and resets these settings. Keep all artifacts private.

From the repository root verify the frozen tree and all 14 files.

```sh
git rev-parse HEAD:prototype
git show b36c741c09404b08b4e991b33878f87e5b1c20b1:prototype/SHA256SUMS | sha256sum -c -
```

Expect 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386. From the android directory run the following with cached dependencies. Omit --offline for initial dependency resolution if necessary.

```sh
gradle --offline assembleDebug assembleDebugAndroidTest testDebugUnitTest lintDebug connectedDebugAndroidTest
sha256sum build/outputs/apk/debug/*.apk build/outputs/apk/androidTest/debug/*.apk
adb -e install -r build/outputs/apk/debug/Recall-debug.apk
adb -e install -r -t build/outputs/apk/androidTest/debug/Recall-debug-androidTest.apk
adb -e shell pm clear org.recall.local
node --js-base-64 exchange.mjs
adb -e shell pm clear org.recall.local
python3 -u emulator.py
```

The default connected run exercises isolated recovery. Two fixture modes are skipped there and invoked explicitly by the scripts. Exchange kills the process inside a restore, verifies the pre-import digest, retries and checks the returned library with the actual integrated JavaScript module. The emulator scenario uses Android UI Automator and instrumented native views. It checks the chooser, revoked access, offline restart and reboot, search, navigation and 320/375/414/900 dp layouts. The layout fixture draws synthetic Today, capture and detail views to the test installation's cache for private inspection. Production views use FLAG_SECURE. Debug signing keys and build environments can affect APK hashes.

Physical acceptance is deferred. On an approved disposable phone repeat cold shares from real providers, lock/unlock, reboot, interrupted writes, recovery to a clean installation, keyboard and TalkBack navigation. Validate key protection on the device and compare local original file digests before considering release.

## Android M1 follow-up · #33

Source `a6aef6553e274bb430c951f719955e40355cf6e8` includes the #27 visual trial integrated in dev `9fddbb0`. Native Views keep the existing capture, preview and storage code. There is no measured benefit to a Compose migration in this increment.

- R01–R05 and R20 retain offline Share, append, review, search and adaptive navigation. The Share test rotates away and back before committing a selected append. R07 recording uses 16 kHz mono PCM in a WAV, up to 60 seconds. Microphone access is requested only on Record voice. Pause stops recording. Saving uses the normal preparation and retry path.
- R21 removes a root and its entire local group after confirmation. Transaction-time equality rejects stale confirmation even if only a hidden capture changed. This is logical deletion in the existing snapshot. It neither erases earlier backups nor propagates a deletion.
- R09–R11 await M2 contracts. R06–R08 and R12–R17 await local engine and source gates in M3, with continuation in M4 alongside R18–R19. R20–R22 remain cross-cutting through M5. No sync, cloud processing, release or physical acceptance is implied.

From android/ with SDK 35, Build Tools 34.0.0, JDK 17 and Gradle 8.9, run `gradle assembleDebug assembleDebugAndroidTest testDebugUnitTest lintDebug`. Ten JVM tests passed and lint was clean. Both APKs verified with `apksigner verify --verbose` (v2). [Checksums and progress](https://github.com/suraj-singh12/recall/issues/31#issuecomment-8289317781).

Use separate disposable API 34 emulator profiles with fresh synthetic data for each flow. Install both debug APKs. Run `adb -e shell am instrument -w -e class org.recall.local.RecoveryTest#isolationAndRetry org.recall.local.test/androidx.test.runner.AndroidJUnitRunner` for recovery, stale confirmation and deletion rollback. Run `python3 voice_emulator.py` on an English profile for denial, discard, recording, save and revocation. Run `python3 emulator.py` for the offline append rotation and existing lifecycle suite. Microphone quality, audible playback and live TalkBack require separate observations.
