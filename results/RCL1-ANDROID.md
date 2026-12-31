# RCL1-04 · Android trial output

Devin, existing Android session, attempt 1. Submitted for independent review at 2026-12-31T14:28:55Z. Additional spend ₹0 using included capacity per owner. Synthetic fixtures on Linux x86_64, JDK 17, Gradle 8.9, AGP 8.7.3, Kotlin 2.0.21, SDK 35 and API 34 AOSP x86_64 emulator at 320 dpi. Local debug builds only.

- Request 937081580dba81fab0b8cd5d8e2ce434e943c45a
- Scope SHA-256 a01d37ffb0a7b75fce9932db9bf41d52aa9431c3985afb22004570d4d2b28895
- Base dev b36c741c09404b08b4e991b33878f87e5b1c20b1
- Feature feature/rcl1-04-android at 0d8d6f808b77b42dc05ab355b9c8887d870b7615
- Draft [#11](https://github.com/suraj-singh12/recall/pull/11)
- Frozen prototype before and after 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386, 14 of 14 SHA-256 entries passed both times.

## Implementation

The feasibility probe lacked integrated targets, historical devices and v1 exchange. The separate native app now groups intentional text, links and content URI files into today's memories. A pinned batch commits atomically to one encrypted SQLCipher snapshot with a Keystore-wrapped key. Today, time rail, Glance, Timeline, device filter, details and normalized offline search use that library. Encrypted recovery authenticates and validates a complete candidate before an isolated transaction.

## Verification

- PASS · five JVM tests, zero failures. Covers grouping, best-effort normalized Unicode search, bounds, invalid hashes and times, exact duplicate retry, deliberate repeat and conflicting account, device, source or target.
- PASS · offline lint, zero findings. Both private debug APK signatures verified.
- PASS · default connected XML shows one recovery pass, zero failures and two mode-only skips. Explicit scripts below run both modes. Wrong password, modified ciphertext, aborted transaction, nonempty restore, missing database and missing envelope refused. Checked database bytes for selected identity and text markers. This is a sampled check.
- PASS · integrated app/library.mjs sealed a Unicode note and a 1,100,000-byte binary. Android died after writing before commit, reopened with the original empty-library digest, restored the account and historical devices, added one local event twice with the same ID and exported. JavaScript authenticated and compared both initial event objects exactly and verified the third event. No plaintext fallback.
- PASS · real API 34 UI with airplane mode and Wi-Fi disabled. Cancel kept zero events. Cold text plus append gave one memory with two captures. Android chooser accepted a PNG and file. Revoking the second grant prevented the batch. After source deletion, force-stop and offline reboot, two groups and four events remained. Verified exact PNG and text-file bytes, link, grouping and Unicode match.
- PASS · detail navigation and keyboard search. Instrumented views checked Ctrl+F focus, heading semantics, labeled focusable buttons and 48 dp targets across four widths. Compared rendered Today, capture and detail with the v6.3 mobile reference. Green primary action, pale selected state, grouped cards and destination follow the reference. Android uses a full-page capture form, system pickers and text navigation. Wide detail splits list and focus. The mobile header and wide form bounds were refined after inspection.

### Reproduction and evidence

Follow the [build and emulator procedure](https://github.com/suraj-singh12/recall/blob/0d8d6f808b77b42dc05ab355b9c8887d870b7615/docs/RCL1-ANDROID.md) on a disposable emulator. Private debug APKs stay under android/build/outputs/apk in this workspace. SHA-256 values identify these builds. receipt.json lists every changed path and its SHA-256. Recompute stdout hashes with LF endings using the commands in the procedure.

```
PASS: v1 app → Android → app, interrupted restore, binary fidelity, Unicode, retry
PASS cancel
PASS cold text and append
PASS Android chooser and pair
PASS grant revocation, deleted sources, force-stop
PASS detail, back and keyboard search
PASS offline reboot
PASS layout 320
PASS layout 375
PASS layout 414
PASS layout 900
```

- Recall-debug-androidTest.apk SHA-256 727e1f7f9c8f40eb2bc07a06167c9aba45ec20cb98382ec4c74f0cffe40d1370
- Recall-debug.apk SHA-256 f2748c12ee045ebd8334e9976dabe2f830e6d38a5418a8c9fb667bda1f0adbc0
- emulator_stdout_sha256 d27b7dcce71bef9c4b786ae24d3c1beae8396a6ecb41ba786b4679f3f9c61ebc
- exchange_stdout_sha256 5e4faeb72c25d836d2a244bb8889504e1482c0c5628b53715c947ad954d33558

## Limits and next step

- Emulator only. Physical M0-D, hardware key backing, TalkBack and OEM providers deferred.
- 500 events, 2 MiB per original, 6 MiB serialized library, strict v1 subset. Restore into empty installation only.
- In-memory drafts and prepared retries. Explicit re-share after process death is a new action.
- Manual document-provider UI for backup and Save original not qualified end to end.
- Visual comparison sampled, no pixel parity claim.

The integrated app allows 8 MiB originals and 32 MiB serialized payloads. Android rejects oversized, extended, noncanonical or invalid input as a unit. Android retains the installation device ID. File lengths and timing remain visible. Source records the share route and supplied URI, without guessing sender identity. Durable data survives process loss. Drafts do not. Full snapshot rewriting and in-memory scans limit scale.

Coordinator to review pinned diff and reproduce checks before integration. Physical acceptance remains separate. Shared records reserved for the coordinator.
