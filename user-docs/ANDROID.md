# Recall on Android · local trial

Use a disposable emulator with synthetic material. The debug trial keeps a single encrypted library on this installation. Clearing storage, losing the device key or uninstalling can make that library unrecoverable.

## Capture

From another app, choose **Share → Recall**. Review the text, link or file list and the destination on this device. Or open **+** in Recall, enter a thought or link and optionally choose **Attach files**. Leave **New memory** selected or choose a memory directly from today's list. If your selected memory becomes yesterday's before saving, choose a current destination again; your draft and attachments are kept. Tap **Save memory** once. A batch belongs to one memory. Close with **×** or Back to discard the draft.

For a voice note choose **Record voice**. Microphone access is optional. After granting permission, tap **Record voice** again to start. Up to eight attachments share a 4 MiB limit, including voice, with 2 MiB per attachment. **Stop** attaches the clip to this draft and **Discard** drops it. Recording stops when you leave the foreground or reach 60 seconds. Use **Remove voice recording** to start over. Tap **Save memory** to keep the original WAV locally. If Android denies access, type or attach an audio file instead.

Wait for **Saved locally**. If **Retry save** appears, it reuses the prepared events. For a revoked file grant, cancel and share again from the source. After a forced shutdown, check Today before starting another share. Drafts are temporary and a new share is a separate capture.

## Find and review

**Today** shows local capture times and counts. Use the arrows or the calendar to revisit another day. **Glance** groups a memory, **Timeline** lists individual captures. Tap a time range to jump to that part of the day or use the hour slider in Timeline. Use **All devices** to filter historical devices from an imported library. **Search** spans dates, puts the newest matching capture first, and finds notes, URLs, dates, times, filenames, types, device IDs and source information offline. On a phone, open a Glance card to see the capture list, then choose a capture. Use **+ Add** to append to a memory from today. On wider screens the list sits beside the selected capture. Timeline opens the capture directly. Use **Previous** and **Next** within a memory. **Play audio** plays supported voice files locally. Leaving the app stops playback.

**Save original** writes a readable copy outside the encrypted library to the location you choose. For a protected copy of the library use **Settings → Backup and restore** instead.

With a keyboard use Ctrl+N to capture, Ctrl+F to focus search, Tab to move, Enter to activate a focused button and Escape to go back.

## Delete a memory

Open a capture and choose **Delete memory…**. Check the original title, date and total count. **Delete memory** removes the whole memory from this device, including captures hidden by filters. Cancel to keep it. The action cannot be undone. Existing backups and copies on other devices are unaffected.

## Backup and recovery

1. Choose **Settings → Backup and restore**, enter and confirm a unique passphrase of at least 12 characters and tap **Export encrypted backup**. Choose a local file. Wait for **File saved**. Discard any incomplete output.
2. Keep the passphrase separately. Retain the original installation and verify the file on a second empty trial installation before relying on it.
3. On the empty installation select **Settings → Backup and restore → Restore encrypted backup**, choose the file, enter the exact passphrase and tap **Restore**. Check dates, counts and original files. The new installation retains its own device ID.
4. If restore fails, check the passphrase, file integrity and size. Restore only accepts a complete supported v1 library. A populated library blocks restore.

The trial accepts up to eight attachments per save, 2 MiB per original, 4 MiB combined attachments, 32 KiB typed or shared text, 500 captures and 6 MiB of serialized library including encoding overhead. Large or incompatible integrated-app backups may exceed these limits. Keep the source copy.
