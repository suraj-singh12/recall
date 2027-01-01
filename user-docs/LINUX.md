# Recall for Linux · M1 test candidate

Use a disposable Debian 13 amd64 desktop profile and synthetic data only. This is an unsigned engineering build. Installation requires a compatible WebKitGTK 4.1 runtime (2.52 or newer). Build from the exact source in [the qualification record](../docs/RCL1_LINUX.md). From the repository root, an administrator can install it with `apt install ./linux/target/recall-linux-amd64.deb`. Open Recall from Applications or run `recall-linux`. System installation and desktop menu discovery still need independent verification.

Create a passphrase of at least 12 characters. Keep it separately. In an unlocked window press Ctrl+Shift+N or choose Capture. Type a note, paste or select a file. Choose New memory or one of today's memories. Save, then check Today, Glance or Timeline. Search for text or a filename and open a capture for details. Save original writes a separate unencrypted copy where you choose. Use a new filename.

In Settings, export an encrypted backup before deletion or profile changes. Keep copies outside the app data directory. Restore from the welcome screen or an empty unlocked library with the original passphrase. Check the restored originals before relying on that copy. Deleting a memory removes all its captures on this device. Previous backups and separately saved files remain. Lock from Settings when finished.

The encrypted library lives under `$XDG_DATA_HOME/org.recall.linux/library.recall` (usually `~/.local/share/org.recall.linux/library.recall`). Keep this directory private. Each original is limited to 8 MiB and the serialized library to 32 MiB including base64 overhead. A lost passphrase cannot be recovered. If storage fails, keep the original and reopen before retrying. Avoid concurrent windows while testing.
