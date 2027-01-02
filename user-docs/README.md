# Recall · owner and user guide

[RCL1-01 · Local browser trial](../docs/RCL1.md) and [RCL1-02 · Mac trial](MAC_TRIAL.md) are integrated on `dev`. Full milestone acceptance remains open.

If the day changes while you are writing, keep your draft and choose New memory or a destination for today when prompted. Retry a pending save directly to avoid creating a second capture.

[Windows trial](WINDOWS_TRIAL.md) · [Android emulator trial](ANDROID.md). Use synthetic data. A desktop backup with an original over 2 MiB will be refused on Android. Keep the source library and backup intact.

## Try the browser library with sample data

Use Node 22.12 or newer with the `dev` checkout. Node 24 was verified. Run these commands in the repository root.

```sh
npm --prefix app ci --ignore-scripts --no-audit --no-fund
npm --prefix app run build
npm --prefix app run preview
```

Open http://127.0.0.1:4174/ in current Chrome. This runs the local React application. The [frozen design](COMMANDS.md#try-the-design) runs separately. Always use the same exact address and browser profile for the same library. Use a dedicated test profile for sample data. Only run trusted code on this origin. A prior compatible WEB-01 profile can upgrade on the same origin without a second library; keep verified encrypted backups. If port 4174 is already occupied, preserve that existing origin rather than replacing it; choose a different port for a separate trial.

1. Create a library with a unique passphrase of at least 12 characters. Losing it makes the data and backup unreadable.
   If another tab creates or restores a library first, Recall offers Unlock. Use the existing library’s passphrase. The winning library stays intact. A genuine storage error keeps the current form available for retry.
2. Choose Capture. Type or paste, choose files or stop a voice recording. Save as a new memory or select a memory from today. Wait for the saved receipt before closing. If another tab changes the library, **keep this tab open**. Unlock the same library here and [review the recovered draft](USING_RECALL.md#drop-or-append-in-the-web-trial). Reloading discards unsaved input.
3. Use Today, the date picker, Glance and Timeline. Search across dates by word, file name or YYYY-MM-DD. Open a memory to review and download originals. On small screens, Today’s Glance opens the list of captures. Choose one and use Memory to return to the list, then Back to return to the day. Search and Timeline open the matching item directly.
4. Under Settings, export an encrypted backup regularly and lock the library when finished. In a fresh browser profile open the same address, choose Restore encrypted backup and provide the file and original passphrase. Check counts and originals before relying on the backup.

In Settings, choose Light, Dark or System under Appearance. System follows this device. The choice stays in this browser profile, outside the encrypted backup. If the browser blocks preferences, the choice lasts for this session.

Restoring keeps the original device labels. New saves use a new device label, even when appended to an older memory. Choose all devices to see the full memory. If recording is unavailable, attach an audio file. If storage fails, keep the window open. Never clear site data to make space.

- **Storage unavailable or full.** Free space outside Recall and press Save again on the pending draft. Keep the same destination.
- **Local library limit reached.** Choose smaller attachments or reduce the draft while it is still editable. Freeing disk space does not change this limit.
- **After an update.** Finish saving in every open Recall tab. Close them all and reopen the same address to load the new version. Confirm the library opens before relying on offline access.

The trial allows 8 MiB per capture and 32 MiB total serialized data including encoded files. Browser limits can be smaller. Clearing site data or eviction can remove the library. Keep backups outside the browser. No sync or automatic upload.

[Current browser evidence and open checks](../app/tests/RCL_WEB_M1.md)

[Accepted RCL0 findings on dev](../docs/RCL0_REVIEW.md) · Windows quick capture favors a native window. Share registration and Android phone tests remain deferred. No product release.

Recall is designed to make saving and finding memories effortless across devices. The current repository contains the v6.3 interactive concept, not released software. Use sample data only.

| Guide | Use it to |
|---|---|
| [Try the prototype / everyday workflow](USING_RECALL.md) | Explore Today, capture, search, reminders and Patterns |
| [System map](SYSTEM_MAP.md) | See how devices, the browser extension and web account connect |
| [Architecture in plain words](ARCHITECTURE.md) | Understand memory, capture, search and synchronization |
| [Privacy and recovery](PRIVACY.md) | Understand what is stored, how it is protected and what happens offline |
| [Infrastructure and cost](INFRASTRUCTURE.md) | Understand services, limits and ₹0 rule |
| [Development cycle](DEVELOPMENT_CYCLE.md) | Understand the sequence and stable/integration branches |
| [Release cycle](RELEASE_CYCLE.md) | Know what testing and acceptance are still required |
| [Installation and access](DEPLOYMENT_CYCLE.md) | Run the reference, understand future install routes |
| [Android probe](../feasibility/rcl0/android/README.md) | Private synthetic testing and phone acceptance steps |
| [Quick commands](COMMANDS.md) | Copy-paste verified repository commands |

[Live state and next task](../docs/STATE.md) · [Full design and technical context](../docs/HANDOFF.md) · [Repository](../README.md)

## Find saved media

Choose the waveform for saved voice recordings or the picture for photos. Combine it with a filename or device. Choose the same button again to remove that filter, or Today to reset. Neither shortcut opens the microphone or camera. [Hands-on checks](RCL1_CHECKS.md).
