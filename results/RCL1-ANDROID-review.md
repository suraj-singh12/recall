# RCL1-04 · Android correction 1

## Sequence 6 · ACK

2027-01-01T05:48:23Z · devin-ai-integration[bot] · attempt 2 · correction 1

Review SHA-256 292aedf3cc6e48b76ef22320444c3870752209ec0c3c5418d48c48acef88a398

- dev at `b7ac398f41a9018adb7925112c3e50a8e156f95c`
- review/rcl1-04-android-capture-search at `dd14615dac965b036d81f1dca838ea8fec9ccde2`
- feature/rcl1-04-android at `0d8d6f808b77b42dc05ab355b9c8887d870b7615`
- feature/rcl1-backup-conformance at `606c4b9120c27614b7be15956c6049759bcfd25f`
- recall/RCL1-ANDROID/request at `7a4e7447d7948a0e8cedeeb80e3249a3b1479b5a`
- recall/RCL1-ANDROID/result at `4917b48c013e47996a8d6b136e38365f31190edc`

Direct owner dispatch in the original session. Included capacity per owner, session usage 0 ACUs, ₹0. Verified GitHub viewer, pinned refs, #16 ancestry of #11, existing API 34 emulator and absence of competing active Android worker or claim. Local offline verification only. Stop within 90 minutes of this ACK.

## Sequence 7 · IN_PROGRESS

2027-01-01T05:50:17Z · devin-ai-integration[bot] · attempt 2 · correction 1

Review SHA-256 292aedf3cc6e48b76ef22320444c3870752209ec0c3c5418d48c48acef88a398

- dev at `b7ac398f41a9018adb7925112c3e50a8e156f95c`
- review/rcl1-04-android-capture-search at `dd14615dac965b036d81f1dca838ea8fec9ccde2`
- feature/rcl1-04-android at `0d8d6f808b77b42dc05ab355b9c8887d870b7615`
- feature/rcl1-backup-conformance at `606c4b9120c27614b7be15956c6049759bcfd25f`
- recall/RCL1-ANDROID/request at `7a4e7447d7948a0e8cedeeb80e3249a3b1479b5a`
- recall/RCL1-ANDROID/result at `28100cae4868e37195a7a5f4ebb8de90c3d80045`

Clean detached #16 tree aed0d42d61adea87c663d7b8f1abaef42f7a67a5, Android subtree f9c4a0e43ef351f3872d75e74c18637b83967409. From android/ ran `gradle --offline assembleDebug assembleDebugAndroidTest testDebugUnitTest --tests org.recall.local.ModelTest lintDebug` with the existing Gradle 8.9, JDK 17 and SDK 35. PASS 7/7 JVM tests, 0 skipped, lint clean, both signatures verified with apksigner. SQLCipher native library packaged unstripped. Model tests cover timestamp precision and stable ties, grouped hits, stale root invalidation and prepared batch replay. Emulator verification underway. ₹0.

- Debug APK SHA-256 aa8db67977f877545a76007ead835dfd43eaf6efd7593c63e1136fa01f73b06f
- Test APK SHA-256 d04fa2ea5562a1a3427440fc5fd3af89e2e7e308fb19a37d83af57c6de45fada

## Sequence 8 · IN_PROGRESS

2027-01-01T05:58:53Z · devin-ai-integration[bot] · attempt 2 · correction 1

Review SHA-256 292aedf3cc6e48b76ef22320444c3870752209ec0c3c5418d48c48acef88a398

- dev at `b7ac398f41a9018adb7925112c3e50a8e156f95c`
- review/rcl1-04-android-capture-search at `dd14615dac965b036d81f1dca838ea8fec9ccde2`
- feature/rcl1-04-android at `0d8d6f808b77b42dc05ab355b9c8887d870b7615`
- feature/rcl1-backup-conformance at `606c4b9120c27614b7be15956c6049759bcfd25f`
- recall/RCL1-ANDROID/request at `7a4e7447d7948a0e8cedeeb80e3249a3b1479b5a`
- recall/RCL1-ANDROID/result at `6345109ec4e2f5225a1780fb4efe19a43775773d`

PASS · #16 exact APK pair on the single existing API 34 x86_64 AOSP emulator at 320 dpi. Ran `adb -e install -r` for the debug app, `adb -e install -r -t` for the test app, cleared only disposable org.recall.local data and ran `python3 -Bu emulator.py`. Ten of ten checkpoints passed, stdout SHA-256 d27b7dcce71bef9c4b786ae24d3c1beae8396a6ecb41ba786b4679f3f9c61ebc. Cancel, cold text and direct append, chooser pair, revoked grant and deleted sources after force-stop, detail and keyboard search, offline reboot, and four LayoutTest runs at 320/375/414/900 dp. New memory was checked by default and the existing root visible before interaction. Radio selection changed and the list stayed within 160 dp. Heading, Ctrl+F, labels, button bounds and 48 dp targets passed. A separate Tab → Down → Center check moved focus to and selected the second radio. TalkBack unavailable on this image.

Additional private UI Automator checks on the same binaries, with synthetic data only

- PASS · searched capture.txt across the Unicode root and appended URL. One memory, two matching captures, newest URL first with recorded date, opened detail 2 of 2 with the same date.
- PASS · using emulator cmd time_detector and cmd alarm set-time, selected today's root at 23:56 UTC and advanced to 00:01. In separate text and two-URI shares, Save refused the stale target twice, left all radios unchecked and retained the draft or both filenames. Explicit New memory saved the text and the PNG/file pair. An auxiliary check initially expected no other next-day roots, then mistook a resumed prior Recall activity for failed close. Verified stored counts, isolated the sender and repeated successfully with the existing next-day roots.
- PASS · temporarily moved the closed disposable database aside after selecting a root, attempted Save and restored the file before retry. The prepared destination stayed checked and disabled across midnight. Retry produced one match in the original group, detail 3 of 3 at 23:56 on the original day. The JVM test verifies exact replay identity and no duplicate events. UI checks cannot expose internal event IDs. Automatic time and display size restored.

₹0. Isolated backup instrumentation pending.
