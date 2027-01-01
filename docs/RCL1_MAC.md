# RCL1-02 · Mac local library trial

[Source e123e86](https://github.com/suraj-singh12/recall/commit/e123e8619f961a5d027d32a9e95d7fe822f4e923) from dev 2ac55ae. See [trial guide](../user-docs/MAC_TRIAL.md). Browser draft #7 is separate. Do not run a parallel browser store for native captures.

## Design and boundaries

SwiftUI supplies a bounded native window and session state. The installed command-line tools lacked the SwiftUI State macro plugin. ObservableObject storage avoids another toolchain download. Use native CryptoKit AES-GCM with CommonCrypto PBKDF2 and the same version 1 fields as the browser trial. Preserve explicit null root targets, account, original bytes and event provenance. Restore to a fresh path with a fresh device ID. The local file is the sole authority. Writes compare the previous encrypted snapshot under a cooperative file lock and replace atomically. Keep the same event IDs during in-session retry. Never write the passphrase to disk.

This tests a small passphrase-protected snapshot, not a production database. A full rewrite per change, linear search, in-memory plaintext while unlocked, synchronous operations and a 32 MiB serialized cap limit scale. No production key management, automatic locking, SQLCipher integration, account sync, hardware security or power-loss durability claim. Verify capacity, migration, privacy and responsiveness before expanding use.

## Reproduction and evidence

Run on an Apple silicon Mac with Swift 6.4.4. Supply the module from [browser revision 480a727](https://github.com/suraj-singh12/recall/blob/480a7278b4e2150bd322c3029f9d302b56396e6f/app/library.mjs) in a separate checkout for optional exchange. Node 26.12.1 ran that exact module. No installer or new dependencies required.

```sh
bash mac/test.sh ../recall/app/library.mjs
bash mac/build.sh "$PWD/../Recall-Mac-Local"
```

| Check | Observed locally |
|---|---|
| Native binary | Built, Info.plist validated, ad hoc signature verified. App launched and process observed after three seconds. Local executable SHA-256 40af87732fc5caccb403d7e7b1affa559b4f27d5bb59080109b7b7d2fdf91c2e. Local builds can differ. |
| Restart | Synthetic note plus binary append. Immediate process exit after commit, independent reopen, same-ID retry retained two events. Unicode search found the note. |
| Negative paths | Rejected stale writer, mixed-account batch, overwrite on restore, wrong password and damaged ciphertext. Refusals preserved the source. |
| Recovery | Fresh vault retained both events and original bytes, used a new device identity and reopened after a third intentional save. |
| Exchange | Browser module decrypted native backup, checked the three binary bytes and appended a note. Swift reopened all three events. No live browser connection. |
| Visual | Reviewed synthetic Today in light and dark with AppKit host rendering. Plain ImageRenderer omitted native controls, so use Preview.swift. Synthetic previews are local only. |

## Follow-up on 079ea6adf7007c580b6d10b3225b52834acdb7f8

Run the commands above with fresh output. The test script also compiles the SwiftUI interaction executable and an optimized capacity probe. Both operate on generated data only. Apple silicon, 31 December 2026. The local optimized binary passed strict ad hoc verification. Its SHA-256 is fd052f20672f0c4519f213051a70ad935cd70e485ecf79c803bbc1b390d6f904.

- Passed synthetic mouse and keyboard events sent directly to an isolated 890 × 580 AppKit window hosting the SwiftUI views. Return created a library, a click saved a note, selecting a visible destination and Command-Return appended a second. Command-F focused search, Unicode results opened the right capture and Escape returned with the query intact. Export, lock, unlock, restore to another directory and original file bytes passed. Tests inject paths instead of operating system file pickers. Coordinates depend on this OS and layout.
- Checked secure field names or placeholders, focus and keyboard behavior. The offscreen accessibility tree was incomplete. This does not establish VoiceOver acceptance. AppKit logged unavailable XPC services. An initial file test reproduced a failure when Launch Services could not report a type. Optional metadata now falls back to generic binary without losing the original.
- Reviewed light and dark Today. Same-minute time links now group together. The dark link color uses the brighter presentation from the reference.
- One local optimized sample with 1,003 records including three large attachments took 151 ms for the batch, 328 ms to unlock, 11 ms for a matching search and 118 ms to append a note. At 1,004 records the serialized content was 33,238,969 bytes and the encrypted envelope was 44,318,731 bytes. A further 1 MiB attachment was refused without changing either the file or the event count. This is an application limit test, not physical disk exhaustion or a latency guarantee.

## Remaining acceptance

Physical VoiceOver, native file chooser interaction, actual low-space behavior, broader design parity, assistive hardware and distribution remain unverified. Global shortcut, voice recording, native sharing, full-text indexing, deletion, extensions and physical Windows/Android are outside this trial. No paid services, deployment, promotion or public binary. Roll back by closing the trial and reverting its source change. Preserve encrypted files and backups.

## Hands-on review

Integration base 6e2fbfd, 1 January 2027. Synthetic data only.

- macOS 27.3 trial. Picker cancellation preserved the draft. Saving, quitting, reopening, exporting the original and restoring an encrypted backup into an empty profile preserved the note and file. The exported 24 bytes matched.
- Windows. The coordinator dismissed the actual tray menu, opened Capture once, dropped one Explorer file and saved once. Windows verification found one picker file and one dropped file after restart, with both IDs and all 308 bytes unchanged.
- Installed Edge passed offline combined filters in light and dark, Glance, Timeline, recovery, keyboard navigation and exposed control states. Search width, date controls, device labels, preview size and dark background differ from the baseline. Spoken output remains unverified.
- Mac candidate supersedes the earlier minute grouping. Each visible memory has its own day rail target with capture summary. Today and Search expose selection, Capture has a green action style, and the header shows the weekday. VoiceOver count requests omit query text and are delayed until input settles. Verify keyboard navigation on the candidate. No storage changes, migration, phone acceptance or promotion.

Local evidence on this branch includes 980 × 580 light and dark synthetic renders, separate same-minute memory targets and six passing interaction groups at 890 × 580. The sandbox denied ancillary spelling services. Storage, cross-runtime backup and capacity checks passed on unchanged library code. The preview test checks distinct roots and append grouping. It does not assert spoken output.

## Platform review plan

1. Browser. Compare desktop and compact views with v6.3. At 26dbda1 installed Edge passed eight offline media selections across both themes, including equal counts, focus, correct records and updated status. The subsequent style pass caps the search field at 580 px, uses 76 px previews, separates date arrows and uses the dark shell paper color. Chrome passed Glance, Timeline, detail, capture, settings and offline reload at 320, 375, 414 and 1200 px. Keep native date input and truthful device identifiers where platform names are unavailable.
2. Mac. Check selection, rail targets, keyboard focus and capture against v6.3. Reuse unchanged picker and recovery evidence.
3. Windows. Compare the native application independently of Edge. Check Today, search, capture, append, detail, settings and recovery at ordinary and enlarged scaling. Keep confirmed tray and drop results.
4. Android. Compare compact layouts and share, back, append, restart and restore in the emulator. Physical phone testing remains deferred.
5. Review shared patterns for spacing, typography, controls, focus, empty and error states across platforms. Reuse components within each implementation. Check real data transitions and regressions before accepting each surface. Live screen reader trials excluded by owner. Preserve the frozen prototype and keep synchronization closed.

## PR 26 local comparison

1 January 2027 · [3cb5cda](https://github.com/suraj-singh12/recall/commit/3cb5cda9155f26859d755c3997c35ca20c70cd7e) over 3386512 · macOS 27.3 arm64, Swift 6.4.4, Node 26.12.1. Synthetic libraries only. Run `bash mac/test.sh "$PWD/app/library.mjs"` from the repository root and use the build command above with an unused absolute destination. The local optimized executable passed plist and strict ad hoc signature checks. SHA-256 `b84253fac06bd695961299d66c64f8a799ed7fb831b6c380f48911629c637ca1`. No published binary.

- Compared the running reference with separate SwiftUI views hosted by AppKit. Inspected Today at 790 × 540, 980 × 580 and 1280 × 800 in light and dark. The date and totals now precede the time rail, device and view controls. Glance includes thumbnails or type icons, ranges and sources. Timeline has one chronological row per capture. The system date picker and segmented controls retain native styling. Settings groups appearance, export and lock. Focus, capture destinations, selected item and media filters have explicit labels or selected state.
- At 890 × 580 synthetic AppKit input exercised Return to create, click to capture, Command-Return append, Command-F search across days, Unicode matching, detail arrow navigation, an original byte check, Escape, Settings export and lock, unlock and restore. Checked a file, overnight draft refusal and explicit reselection, day arrows, Timeline and Glance, a same-minute rail jump, Space activation of the intended second memory, filter intersection and Today reset. Initial Space activation failed. The corrected card now takes keyboard focus and uses a separate scroll identifier from the rail. The harness injects file paths. Reuse the earlier real picker result only for its unchanged input/output adapters.
- Reviewed the unavailable-audio message and retained Save original with invalid bytes. A separate local AVAudioPlayer check using a generated one-second silent PCM WAV (mono 8 kHz, 16-bit) started and paused with normal audio services. Sandboxed playback returned false. No audible-content or browser codec compatibility claim. Mac capture still accepts a note or link and one optional file. Recording on Mac remains outside this bounded trial.
- Storage tests passed restart, retry, wrong password, tamper, stale writer, isolated recovery, Mac → browser library → Mac exchange, and overflow refusal with 33,238,969 serialized bytes retained. AppKit reported unavailable ancillary spelling/XPC services. No physical low-space, live screen reader, signed distribution, or installation/update result. For rollback use a separate checkout of 3386512 and preserve the existing encrypted library and backup. No storage change.

See [browser comparison](RCL1_INTEGRATION.md#compact-memory-review) and [owner steps](../user-docs/MAC_TRIAL.md).
