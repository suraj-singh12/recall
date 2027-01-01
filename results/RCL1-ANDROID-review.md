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

## Sequence 9 · REVIEW_READY

2027-01-01T06:00:52Z · devin-ai-integration[bot] · attempt 2 · correction 1

Review SHA-256 292aedf3cc6e48b76ef22320444c3870752209ec0c3c5418d48c48acef88a398

- dev at `b7ac398f41a9018adb7925112c3e50a8e156f95c`
- review/rcl1-04-android-capture-search at `dd14615dac965b036d81f1dca838ea8fec9ccde2`
- feature/rcl1-04-android at `0d8d6f808b77b42dc05ab355b9c8887d870b7615`
- feature/rcl1-backup-conformance at `606c4b9120c27614b7be15956c6049759bcfd25f`
- recall/RCL1-ANDROID/request at `7a4e7447d7948a0e8cedeeb80e3249a3b1479b5a`
- recall/RCL1-ANDROID/result at `5f9438d40a7bc9d4c36f4b44b8c702973f48fc48`

PASS · isolated backup control 1/1 connected, zero failures, errors or skips. No blocking findings for the requested emulator checks. See sequences 7 and 8 for the exact build and UI evidence. Additional spend ₹0, session usage 0 ACUs at final check. Local execution on the existing disposable API 34 emulator only. TalkBack unavailable, physical testing deferred. M1 and integration decisions remain with the coordinator.

Detached #12 generator with Node 24.22.3 ran `node --js-base-64 qualification/rcl1-backup/generate.mjs <fresh-directory>`. Both browser v1 round trips and retry checks passed. Copied only BackupLimitConformanceTest.kt under android/src/androidTest/java/org/recall/local and the two generated .enc files under android/src/androidTest/assets/rcl1-conformance in a second detached #16 checkout. Temporary index based on #16, three additions, git write-tree 75a6829772ea2c0aeb217eb3d949264acc6e7362. Envelopes are randomized per execution. From that copy's android/ ran `gradle --offline connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class=org.recall.local.BackupLimitConformanceTest`.

- Oversized original 3,145,728 bytes, payload 4,195,266, envelope 5,593,795. SHA-256 bf468811ea487808d1c15bf6f160819e0ef22528967fd9458cb09baa90e30101
- Compatible original 4,096 bytes, payload 6,426, envelope 8,675. SHA-256 7b87fdc87cdbd9710d9e75d155ec548e89a3d285fd4e4c2906a3e7427a784043
- Test source SHA-256 d59689dfbc0d188bcc57e97743b696acf493a40dfd19d8c737e0dcfd3925a0af
- Qualification debug APK identical to sequence 7, SHA-256 aa8db67977f877545a76007ead835dfd43eaf6efd7593c63e1136fa01f73b06f
- Qualification test APK SHA-256 3dc9810c68a0446f24270c42422a35eddab744932a6da7265bfcf83a053a0144
- Connected XML SHA-256 ae0a1db37eef6386b704428af04fdab0324fe5d93840cd32538f8f25ccc1fc21

Oversized input raised validation failure before writing. Reopening preserved the exact original empty account, device and event list. Small restore retained source account, historical devices, IDs, grouping, Unicode and exact bytes while keeping the installation ID. Replay produced one new event, encrypted export reopened identically and a second restore into the populated library was refused unchanged.

Both qualification signatures verified. The exact correction checkout remained clean. All APKs, generated assets and raw evidence remain private. Only this append-only report changed on the result branch. No CI, product pushes, merge or deployment. Attempt 2 ends here.
