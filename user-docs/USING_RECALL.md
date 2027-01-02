# Everyday Recall

The [local browser trial](README.md#try-the-browser-library-with-sample-data) saves an encrypted library in one browser profile. Use synthetic data and keep a verified backup. The v6.3 design uses sample data to demonstrate the wider plan.

To explore it, start the [local prototype](COMMANDS.md#try-the-design), then try these flows.

| What you want to do | Flow in the intended product |
|---|---|
| Save an idea | Share to Recall → New memory or a visible memory from today. No mandatory title or classification. |
| See the day | Today → a quick glimpse and time rail → select a moment. Filter all devices or a particular one. |
| Reopen a memory | Select a memory, choose the capture. See the original and the available time, device and source. |
| Find something | Use one Search bar. Type a clue, use voice or provide an image example when supported. Open supporting originals. |
| Remember later | Set a reminder linked to the memory. Contextual reminders rely on explicitly supplied context and platform permissions. |
| Resume a thought | Reopen the related memory/decision chain; continue with notes, links or pictures. |
| See recurring interests | Open Patterns, select a recurring theme, inspect its evidence graph. A new or sparse account has no established pattern. |
| Keep important material offline | Select memories/captures in an offline pack. Add or edit packs without overwriting existing data. |
| Manage privacy | Settings → Data & privacy. Manage selected sources, devices, account, export/restore. |

In the demo all content, transport states and account switching are synthetic simulations. Changing devices is a screen preview, not a live connection. The voice samples are bundled demonstration clips. For technical delivery status see [live state](../docs/STATE.md).

### Browse a day in the local web trial

In **Today**, choose the previous or next day or pick a date. Choose a device to narrow both the summary and the list. Select a time range to jump to its first memory in **Glance** or its first capture in **Timeline**. In Timeline, drag the slider or choose a marked hour. With the keyboard, adjust the hour with the arrow keys and press Enter to focus the first capture at or after that hour, or the last capture if none is later. Open it and press Escape to return.

### View an original in the local web trial

Open a capture. On a small screen, select an item from the memory list if shown. Choose **Previous** or **Next** to move between captures. Use **Actual size** to inspect a picture and **Fit image** to return. Supported recordings and videos play locally. New recordings use the format your browser creates, such as voice.webm or voice.m4a. Downloading preserves the recorded bytes. Text files show up to 64 KiB. **Original details** includes size and SHA-256. **Download original** saves a copy outside the encrypted library, even when a preview is unavailable. Open downloaded files only if you trust their source.

### Search the local web trial

Enter a few clues in **Find anything**. For example, `budget 2026-12-30` finds a capture containing “budget” on that day. You can combine parts of a note, link, filename, type, source, device label, date or time in any order. All terms must match the same capture. Glance shows the newest match in each memory. Timeline lists individual matches. Select a result to open the original. Text inside photos, recordings and attached documents is outside this search.

### Checking a media filter

In browser Search, the result count starts with “Photos” or “Voice recordings” while that filter is active. Switch between them even if each returns one capture. Clear returns to the unfiltered view.

### Delete a memory in the local web trial

Open a memory and select a capture. Choose **Delete memory**. Check the date and total before choosing **Delete permanently**. This removes the whole memory from this browser profile, including appended captures and files hidden by filters. **Cancel** keeps everything. Use one editing tab at a time. When another tab saves or deletes, Recall locks the stale view. For a paused draft, unlock the same library in the same tab, check for a previous save and choose a destination again. Closing or reloading the tab discards unsaved input. Unfinished recordings cannot be recovered. Existing downloads, backups and other devices are unchanged. Restoring an older backup in a fresh profile can bring the memory back. Export a backup first if you may need it.

### Drop or append in the web trial

Drop files, selected text or a link onto the unlocked workspace to open Capture. Review the draft before choosing **Save**. Select **New memory** or one of today’s memories. With more than eight choices you can search by the displayed time or title. Changing the filter clears an existing selection. You can also open a capture from today and choose **Add to memory**.

If another tab changes your library during a save, unlock the same library. Recall checks each item. If the whole batch was saved, the draft closes. Otherwise, Recall excludes confirmed items from the draft and flags any items with different saved content. Review the list if shown, edit the remaining draft, confirm your review and choose a destination before saving again.
