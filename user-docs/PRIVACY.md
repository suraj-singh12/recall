# Privacy, storage and recovery

## Current local web trial

The browser stores the encrypted library in IndexedDB. Unlocking makes the library readable in the open app. Lock it when finished. A paused draft can remain in memory in the same tab until you unlock or close it. The offline cache holds app files. Appearance preferences are outside the encrypted library.

**Keep an encrypted backup and its passphrase.** Clearing site data or losing the profile can remove the library. Check the downloaded backup in a separate empty profile before deleting anything. Original downloads are ordinary files outside the library. Deleting a memory leaves earlier exports and downloads intact. See [recovery steps](README.md#try-the-browser-library-with-sample-data).

## Product design and future services

**Intentional capture only.** Recall is not a screen recorder, clipboard tracker, browsing-history collector or people-monitoring tool. Selected sources and permissions are explicit. No cloud AI by default.

**Local by default.** Native devices retain their own memory library. The proposed sync hub should store encrypted content rather than readable original memories, keywords or transcripts; it still knows necessary account/routing, size and timing information. Websites and browser extensions have their own storage and permission limits.

**Accounts and devices.** Each account has an independent library. Explicitly authorize new devices. Removing a device stops future access; it cannot guarantee deletion of previously decrypted offline copies. Login recovery and vault-key recovery are different; losing both the key and recovery material may mean losing access.

**Offline.** Local saves should remain usable. A web-only extension can keep an encrypted pending queue, not a separate permanent library. A browser may clear/evict local data, so an item is not a confirmed online memory until a durable receipt. Never assume an unsynchronized item is backed up.

**Export/delete.** A real release must prove user-controlled export/restore, deletion, lost-device recovery and pending transfer states. The prototype simulates them only. Do not enter sensitive data or rely on it as backup. Real account security and encrypted sync have not passed product acceptance.
