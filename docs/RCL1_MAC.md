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

## Remaining acceptance

Test complete interactive capture, append and backup dialogs on a disposable profile. Verify keyboard focus, VoiceOver, large-library latency, low-space behavior and exact prototype parity including the time rail and media previews. Global shortcut, voice recording, native sharing, full-text indexing, deletion, extensions and physical Windows/Android are outside this trial. No paid services, deployment, promotion or public binary. Roll back by closing the trial and reverting its source change. Preserve encrypted files and backups.
