# Windows local library trial

Use a disposable local folder and synthetic material only. This is an unsigned desktop trial, with no installer or service. It needs ordinary x64 Windows with .NET Framework 4.8. The app has no cloud account or recovery service. Keep the passphrase somewhere safe.

## Open and capture

1. Open the private copy of Recall.exe. Without an argument it uses a Trial folder beside that executable. Start with an empty folder. Create a library with a passphrase of at least 12 characters and confirm it.
2. Choose **Capture**, type a note or choose one file up to 8 MiB. For a drop, verify that the filename appears before saving. Dropping a file from Explorer was verified in the Windows trial. Select **New memory** or an existing entry from today, directly in the destination list. If that memory becomes yesterday's before Save, choose a current destination again; your draft or selected file stays. Then **Save memory** or **Add to memory**. Ctrl+Enter also saves. Escape cancels.
3. Wait for confirmation. Saving identical text again deliberately creates a new capture. If storage writing fails, **Retry** uses the same original, ID, time and destination. If preparation rejects the size limit, keep the draft or choose a smaller original before saving again. A changed library requires locking and reopening. Cancelling or quitting discards an unsaved draft. If unsure after interruption, reopen and check the timeline before saving again.
4. Closing Today leaves Recall running and unlocked. Use Ctrl+Alt+Shift+F9 for capture and Ctrl+Alt+Shift+F10 for Today. The Recall notification icon also offers Capture, Today, Lock and Quit. Check hidden icons. If another program owns a shortcut, use the menu. Do not start a second copy for the same folder.

## Find and protect originals

Search with Ctrl+F. Typing searches across days with newest matching captures first. Select a date to narrow it again, or clear the date checkbox for all days. Use the device selector to restrict results. Select a capture in Timeline to see its time, source, device and memory. **Export original** writes an unencrypted copy to a new filename. Keep the correct extension for its format. Search covers literal text and metadata only. Attachments retain original bytes and filenames without extraction.

**Lock** closes library and capture windows and discards any unsaved draft. Reopen Today to unlock. There is no automatic lock. **Quit** from the tray exits completely.

## Backup and restore

**Backup** exports an encrypted snapshot to a new filename. Copy only that backup for a restore. Quit Recall, then start it using a different, empty local folder. For example, in PowerShell from the directory containing the executable, run the following with an unused destination.

```powershell
.\Recall.exe "$env:LOCALAPPDATA\Recall-Trial-Recovery-1"
```

Choose **Choose backup** before creating a new library, select the encrypted file, enter and confirm its original passphrase, then choose **Restore**. Check the expected originals. Restore preserves account, event IDs and recorded source devices, and assigns this local copy a fresh device ID. An existing library cannot be overwritten. Wrong passwords or damaged archives should leave the destination empty.

Keep encrypted backups separately before moving or removing any trial directory. Closing without locking leaves plaintext in process memory. File sizes, filenames of exports and Windows file dialog history can be visible. Only the encrypted library, temporary encrypted writes and an empty writer lock belong in the storage folder. Do not use synced or remote locations. No real personal data, installed integration, Windows Share registration, browser pairing, sync or production assurance is included.
