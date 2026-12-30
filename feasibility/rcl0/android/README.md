# RCL0 Android · private feasibility probe

Use a disposable profile with synthetic inputs exclusively. This M0-D diagnostic activity exercises the [Capture](../../../docs/REQUIREMENTS.md) → New memory path. Tap once to authorize the import. Launch Recall probe separately for the local count, pending verification count and latest text or attachment count. Reopen to refresh. Product comparison with [v6.3](../../../prototype/docs/DESIGN_SYSTEM.md), Today, appending to existing memories, preview, accessibility and release acceptance remain open.

## Reproduce

From this directory use Linux x86_64, JDK 17, Gradle 8.9 on PATH and ANDROID_HOME with SDK 35, build tools 34.0.0 and adb. For instrumentation use rustup with Rust 1.100.0, both targets below, Python 3 and a single unlocked disposable Android 14 API 34 AOSP default x86_64 emulator with sqlite3 and run-as. Use the SDK Manager and Device Manager with a 720 × 1280 display at 320 dpi, 2 cores and 1800 MiB RAM. Keep system and app data synthetic. Start with clean disposable packages. The earlier unencrypted database is refused. First build needs Google Maven and Maven Central. Use --offline after dependencies are cached.

```sh
rustup target add x86_64-linux-android aarch64-linux-android
gradle clean assembleDebug testDebugUnitTest lintDebug assembleDebugAndroidTest
gradle --stop
# Start or confirm the disposable AVD before connected tests.
adb -e wait-for-device
gradle connectedDebugAndroidTest
apksigner verify --verbose build/outputs/apk/debug/RecallProbe-debug.apk
apksigner verify --verbose build/outputs/apk/androidTest/debug/RecallProbe-debug-androidTest.apk
sha256sum build/outputs/apk/{debug,androidTest/debug}/*.apk
adb -e install -r build/outputs/apk/debug/RecallProbe-debug.apk
adb -e install -r -t build/outputs/apk/androidTest/debug/RecallProbe-debug-androidTest.apk
# Reset ONLY disposable probe data before this scenario.
adb -e shell pm clear org.recall.probe
python3 emulator.py
```

The connected suite skips two mode-specific tests. The Python scenario invokes them individually, requires fresh app data, reboots the emulator offline, toggles airplane mode and Wi-Fi, leaves connectivity enabled and uses UIAutomator bounds for adb taps. The expected intentional process crash between an uncommitted insert and the restart test must be followed by OK, four saved records and eventually four pending records after reboot, one retried generic scan and zero pending records after reconnect. Inspect the RETRY and SUCCESS timestamps via `adb -e logcat -d -s WM-WorkerWrapper:I`. Run `adb -e logcat -d -s RCL0:I` after instrumentation for commit timings. Keep logs private. The JNI library is built by bridge.sh in the test APK only. It checks integer limits across Rust and Kotlin. The app APK builds with assembleDebug alone. A fresh debug signing identity changes the package hash.

## SQLCipher evidence

The [Zetetic Android release](https://github.com/sqlcipher/sqlcipher-android/tree/v4.14.1) supplies SQLCipher 4.14.0 community. Gradle verifies the 4.14.1 AAR, POM and Gradle module hashes for net.zetetic. Other groups are outside this pin. Compare the [Maven Central metadata](https://repo.maven.apache.org/maven2/net/zetetic/sqlcipher-android/4.14.1/sqlcipher-android-4.14.1.module) and inspect the packaged BSD-style notices and ABIs.

```sh
sha256sum ~/.gradle/caches/modules-2/files-2.1/net.zetetic/sqlcipher-android/4.14.1/*/*
unzip -l build/outputs/apk/debug/*.apk | grep -E 'libsqlcipher.so|SQLCipher.*LICENSE'
gradle dependencyInsight --configuration debugRuntimeClasspath --dependency androidx.sqlite:sqlite
```

CipherTest checks the app database, FTS5 unicode61 triggers and rebuild, journal and WAL canaries, refusal and recovery. LibraryTest verifies café and 東京 matches after kill, offline reboot and retry. Only WorkManager diagnostics use shell sqlite3. Inspect RCL0 log entries before reboot. The fixture scan covers current files and bounded app logs. The script also checks six constant markers in available adb log buffers. Retain aggregate results only.

## Contract and limitations

- A new share creates a random event ID retained across instance state restoration. Same-ID replay reads the existing authenticated event before opening streams. A fresh OS delivery has a new identity even after a lost acknowledgement. A single process writer reads up to eight nonempty content streams, 512 KiB combined and 32 KiB text. Use EXTRA_TEXT and EXTRA_STREAM or URI ClipData fallback. The confirmation must complete while access lasts. A slow or faulty provider may stall, truncate or mislabel the stream. Precommit death can require sharing again.
- One SQLCipher database holds the installation ID, capture event, pending flag, text index and versioned JSON with original bytes, hashes, URI, MIME, time, zone, day, memory and synthetic account. FTS5 indexes a derived text column in the same transaction. A random 32-byte secret is wrapped by an Android Keystore AES-256-GCM key with a fresh IV and database binding. The atomic envelope lives in no-backup storage. The SQLCipher passphrase remains available while its connection pool is open. Restored activity state uses a wrapped event ID.
- Missing envelopes on existing databases, unreadable keys and failed authentication stop access. No plaintext migration. The recovery experiment uses a closed copy and a second in-memory AES key. Uninstall, clearing data or key loss can permanently lose real records. Production recovery, multi-account isolation, rollback protection and scalable media remain open.
- Launch and save append generic connected WorkManager checks. The first nonempty attempt deliberately retries, then verifies event, account and installation locally. Further scans can find an empty queue. Failure leaves unverified rows pending for relaunch. Scheduling is best effort. There is no Internet permission, server acknowledgement or sync.
- Debug builds expose live data to authorized debugging. File sizes, names, timing, generic scheduler state and attempt counts remain observable. Android and the sending app process the original share and URI grants. Keep both APKs private.

## Physical M0-D acceptance

1. Use an owner-approved disposable phone/profile with authorized adb access and no personal content. Record model, OS, ABI, build, viewport, battery policy, test time, exact commit, APK hashes and signer locally. Verify the two private APKs and install as above using `adb -s SERIAL` instead of -e. Stop if installation requires bypassing a restriction. Start with empty probe data. Run the following on a fresh disposable profile. Expect three passing tests, a cipher version and clean canary checks. This exercises authorized snapshot recovery separately from ordinary reopen. Record device Keystore security level if available. Never export keys. Reset only these synthetic records before sharing.

   ```sh
   adb -s SERIAL shell am instrument -w -e class org.recall.probe.CipherTest org.recall.probe.test/androidx.test.runner.AndroidJUnitRunner
   adb -s SERIAL logcat -d -s RCL0:I
   adb -s SERIAL shell pm clear org.recall.probe
   ```

2. Enable airplane mode and disable Wi-Fi. Before each share force-stop org.recall.probe, confirm its PID is absent, then select Recall probe via the real system chooser. Try selected synthetic note text, a synthetic browser URL, a tiny generated PNG from Gallery and a PNG plus TXT from Files. Keep within limits. Check the preview, tap New memory once, expect Saved locally, reopen and check exactly one increment per action. Repeat a deliberate save. Verify cancel and oversized input add zero.
3. Send the two-file fixture using `adb -s SERIAL shell am start -W -f 0x18000000 -n org.recall.probe.test/org.recall.probe.FixtureActivity --es mode multiple`. Repeat with mode revoke before confirming. The second URI should become unreadable. Expect visible failure and unchanged count. Deny optional access in a source app and record whether it even delivers a share. The receiver requests no broad file permission.
4. For exact fixture readback, reset only the disposable receiver via pm clear as in step 1. While offline, share the literal `cold-note café 東京` and `https://example.invalid/share` as plain text, send modes image and multiple successfully, then launch multiple again and revoke before confirming. Delete the generated fixtures using the run-as command in emulator.py. Force-stop the receiver and run the following. Expect one intentional crash then OK. Reboot offline, unlock and repeat the verify command. Expect four pending and successful Unicode searches.

   ```sh
   adb -s SERIAL shell am instrument -w -e probe kill -e class org.recall.probe.LibraryTest#interruptedTransaction org.recall.probe.test/androidx.test.runner.AndroidJUnitRunner
   adb -s SERIAL shell am instrument -w -e probe verify -e class org.recall.probe.LibraryTest#postRestart org.recall.probe.test/androidx.test.runner.AndroidJUnitRunner
   ```

   Confirm local count, text, image and paired bytes persist and the uncommitted row is absent.
5. Restore Wi-Fi, interrupt it during retry, then reconnect. Use an already available no-cost network only. Reopen after scheduling settles. Repeat the verify command with `-e probe drained`. Verify pending reaches zero, retries cause no duplicates and saved count is stable. Record any OEM delay, background restriction, Keystore failure or inability to verify. Measure cold launch, confirmation-to-save, memory and disk separately. Retain sanitized counts and failures only. Remove the two disposable packages after testing. Keep the physical gate open for any missing evidence.
