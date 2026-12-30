# RCL0 Android · private feasibility probe

Use a disposable profile with synthetic inputs exclusively. This M0-D diagnostic activity exercises the [Capture](../../../docs/REQUIREMENTS.md) → New memory path. Tap once to authorize the import. Launch Recall probe separately for the local count, pending verification count and latest text or attachment count. Reopen to refresh. Product comparison with [v6.3](../../../prototype/docs/DESIGN_SYSTEM.md), Today, appending to existing memories, preview, accessibility and release acceptance remain open.

## Reproduce

From this directory use Linux x86_64, JDK 17, Gradle 8.9 on PATH and ANDROID_HOME with SDK 35, build tools 34.0.0 and adb. For instrumentation use rustup with Rust 1.100.0, both targets below, Python 3 and a single unlocked disposable Android 14 API 34 AOSP default x86_64 emulator with sqlite3 and run-as. Use the SDK Manager and Device Manager with a 720 × 1280 display at 320 dpi, 2 cores and 1800 MiB RAM. Keep system and app data synthetic. First build needs Google Maven and Maven Central. Use --offline after dependencies are cached.

```sh
rustup target add x86_64-linux-android aarch64-linux-android
gradle clean assembleDebug testDebugUnitTest lintDebug assembleDebugAndroidTest connectedDebugAndroidTest
apksigner verify --verbose build/outputs/apk/debug/RecallProbe-debug.apk
sha256sum build/outputs/apk/debug/RecallProbe-debug.apk
adb -e install -r build/outputs/apk/debug/RecallProbe-debug.apk
adb -e install -r -t build/outputs/apk/androidTest/debug/RecallProbe-debug-androidTest.apk
# Reset ONLY disposable probe data before this scenario.
adb -e shell pm clear org.recall.probe
python3 emulator.py
```

The connected suite skips two mode-specific tests. The Python scenario invokes them individually, requires fresh app data, toggles airplane mode and Wi-Fi, leaves connectivity enabled and uses UIAutomator bounds for adb taps. The expected intentional process crash between an uncommitted insert and the restart test must be followed by OK, four saved records and eventually four successful jobs with zero pending. Inspect the RETRY and SUCCESS timestamps via `adb -e logcat -d -s WM-WorkerWrapper:I`. Run `adb -e logcat -d -s RCL0:I` after instrumentation for commit timings. Keep logs private. The JNI library is built by bridge.sh in the test APK only. It checks integer limits across Rust and Kotlin. The app APK builds with assembleDebug alone. A fresh debug signing identity changes the package hash.

## Contract and limitations

- A new share creates a random event ID retained across instance state restoration. Same-ID replay reads the existing authenticated event before opening streams. A fresh OS delivery has a new identity even after a lost acknowledgement. A single process writer reads up to eight nonempty content streams, 512 KiB combined and 32 KiB text. Use EXTRA_TEXT and EXTRA_STREAM or URI ClipData fallback. The confirmation must complete while access lasts. A slow or faulty provider may stall, truncate or mislabel the stream. Precommit death can require sharing again.
- One app-private SQLite row contains versioned AES-256-GCM ciphertext, including originals, SHA-256, URI, MIME, timestamp, zone, day, memory, capture, installation and synthetic account. The platform generates IVs. AAD binds version, account and event. SQLite commits the pending flag with the ciphertext. The event ID, flag, sizes, installation preference and scheduling metadata remain visible. No SQLCipher, key recovery, multi-account isolation or scalable blob store. Uninstall, clearing data or losing the key can lose all records.
- On launch and after save, pending IDs enqueue unique connected WorkManager checks. First attempt deliberately retries, next decrypts locally. Scheduling is best effort. A scheduler failure leaves the pending flag for reopening. There is no Internet permission, server acknowledgement or sync. Diagnostic APKs are debuggable. Keep them private.

## Physical M0-D acceptance

1. Use an owner-approved disposable phone/profile with authorized adb access and no personal content. Record model, OS, ABI, build, viewport, battery policy, test time, exact commit, APK hashes and signer locally. Verify the two private APKs and install as above using `adb -s SERIAL` instead of -e. Stop if installation requires bypassing a restriction. Start with empty probe data. Keep the test package for fixture steps only.
2. Enable airplane mode and disable Wi-Fi. Before each share force-stop org.recall.probe, confirm its PID is absent, then select Recall probe via the real system chooser. Try selected synthetic note text, a synthetic browser URL, a tiny generated PNG from Gallery and a PNG plus TXT from Files. Keep within limits. Check the preview, tap New memory once, expect Saved locally, reopen and check exactly one increment per action. Repeat a deliberate save. Verify cancel and oversized input add zero.
3. Send the two-file fixture using `adb -s SERIAL shell am start -W -f 0x18000000 -n org.recall.probe.test/org.recall.probe.FixtureActivity --es mode multiple`. Repeat with mode revoke before confirming. The second URI should become unreadable. Expect visible failure and unchanged count. Deny optional access in a source app and record whether it even delivers a share. The receiver requests no broad file permission.
4. For exact fixture readback on a fresh synthetic run, also share the literal cold-note and https://example.invalid/share as plain text, send modes image and multiple successfully, then revoke. Delete the generated fixtures using the run-as command in emulator.py. Run the two am instrument commands from that script with probe kill and verify, using the phone serial. Expect one intentional crash then OK. Reopen after force-stop and after reboot. Confirm local count, text, image and paired bytes persist and the uncommitted row is absent.
5. Restore Wi-Fi, interrupt it during retry, then reconnect. Use an already available no-cost network only. Reopen after scheduling settles. Verify pending reaches zero, retries cause no duplicates and saved count is stable. Record any OEM delay, background restriction, Keystore failure or inability to verify. Measure cold launch, confirmation-to-save, memory and disk separately. Retain sanitized counts and failures only. Remove the two disposable packages after testing. Keep the physical gate open for any missing evidence.
