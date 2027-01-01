# RCL1-03 · Windows local library trial

[User guide](../user-docs/WINDOWS_TRIAL.md) · [Windows result](https://github.com/suraj-singh12/recall/blob/recall/RCL1-WINDOWS/result/results/RCL1-WINDOWS.md) · [Mac exchange contract](RCL1_MAC.md)

## Scope and constraints

Base b36c741c09404b08b4e991b33878f87e5b1c20b1. Run on an ordinary physical x64 Windows 11 PC. One worker, no dependency installation or CI. The earlier WebView quick-capture trial missed the 200,000,000 byte target at 358.41 MiB. Keep that evidence separate. Adapt the RCL0 native WinForms focus, layout and capture approach, with a windowless ApplicationContext, notification icon and process-lifetime shortcuts. The full UI and capture view use one writer. There is no parallel browser library in the app.

Before implementation the key risks were snapshot interoperability, write refusal, interrupted acknowledgements, capacity, shortcut conflicts, shell delivery and an incomplete visual match. Map the frozen Today date, summary, search, device, day, timeline and focused detail to the desktop split. Put source, draft, New memory, today's destinations, save and cancel in a separate compact window. No Share registration, sync, voice recording, extensions, indexing or installer work.

## Build and reproduce

Use PowerShell 7, the existing .NET Framework 4.8 x64 compiler, Node 24.17.0 with the V8 byte-array flag, existing Playwright 1.62.1 on NODE_PATH and the installed Edge executable. Use a fresh local lab outside the checkout. Keep at least 8 GiB free and wait for idle compiler and memory headroom before capacity tests or profiling. Run stages separately from the repository root, stopping on failure.

```powershell
$lab = (New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid()))).FullName
$env:TEMP = $env:TMP = $lab
$env:CHROME = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
node --js-base-64 --test app/tests/library.test.mjs
node app/tests/browser.cjs
& ./windows/build.ps1 -Output "$lab/bin" -Tests
& "$lab/bin/TrialTests.exe" "$lab/synthetic"
node --js-base-64 windows/exchange.mjs "$lab/synthetic"
& "$lab/bin/TrialTests.exe" exchange "$lab/synthetic"
& "$lab/bin/TrialTests.exe" capacity "$lab/synthetic"
$exe = "$lab/bin/Recall.exe"
$p = Start-Process $exe -ArgumentList ('"' + "$lab/interactive" + '"') -PassThru
```

The suite loads the compiled application assembly. It kills only its own test child after the encrypted write. It exercises actual WinForms controls with synthetic dispatch and invokes the managed drop handler with a generated file. It does not run the shell file chooser or click the Windows notification area. Run the suite on one local calendar day. Use fresh directories for each run. Node 24 without the flag failed on missing toHex and toBase64. The first loaded Edge run missed transient feedback. The unchanged suite later passed after load fell.

For an interactive check create a synthetic passphrase, close Today, press Ctrl+Alt+Shift+F9 from another test surface, write a note and use Ctrl+Enter. Repeat to append. Ctrl+Alt+Shift+F10 opens Today. Check one group with two events, search, lock, unlock and force-stop only the verified test PID. Reopen the same folder. For narrow or enlarged capture pass --narrow or --large after the quoted directory. No OS display changes.

For memory samples leave only the quick view visible with Today closed. Run the next three commands at separate stages. Press Escape after the first, verify the view was destroyed, and use the registered F9 chord after the second.

```powershell
& ./windows/measure.ps1 $p.Id $exe visible
& ./windows/measure.ps1 $p.Id $exe closed
& ./windows/measure.ps1 $p.Id $exe reopened
```

## Data and failure behavior

The sole authoritative file is library.recall. Windows CNG implements PBKDF2-HMAC-SHA256 with 600,000 iterations and a random 16-byte salt. AES-256-GCM uses a fresh 12-byte IV per rewrite, a 16-byte tag and the UTF-8 v1 label Recall.local.v1. Passwords are not stored. An exclusive cooperative lock guards an exact previous-envelope comparison and atomic move or replacement after flushing the encrypted temporary file. A failed write retains an immutable in-session draft for retry. A replay with the same event ID and fields returns the existing result. A conflicting event, cross-account or invalid same-day root is rejected. An interrupted draft has no persistent outbox. Check the library after ambiguous process death.

Restore authenticates and validates first, requires a fresh location, retains the original account and recorded device fields, and assigns a new local device ID. Original data is verified by SHA-256. Limits are one note or file per action, 8 MiB per original, 10,000 events, 32 MiB serialized snapshot and 44 MiB envelope. Encoding overhead can make the effective limit smaller. Synchronous memory-resident rewrites, linear search, metadata in RAM, visible file sizes, no automatic lock, no rollback protection against external file replacement and no key recovery constrain this trial. File replacement is not a power-loss guarantee. No production security review.

## Evidence and open gates

Compiled app source 702d4b889998206a806c3eb226f0b8cd6e4df66e, tests and measurement guide code through a3846902c851ec6a835d6f026d1fea31425750f3. Windows 11 x64 build 26300, 31 December 2026. See the result for executable hash, exact commands and limitations.

- **PASS** Four integrated library tests with flag. Actual Edge 159.0.4402.78 headless on loopback with fresh profiles passed full offline restart, recovery and refusal, original bytes, cache isolation, system and saved theme, synthetic media, aborted write and a single retry.
- **PASS** Synthetic native writer and forms, wrong password, ciphertext damage, restore, Unicode, binary export, stale writer, lock contention, same-ID replay, deliberate repeats and bidirectional exchange with app/library.mjs. Two 8 MiB originals persisted. A third exceeded the serialized cap without changing the prior file. No real disk exhaustion.
- **PASS** Actual shortcut from a separate synthetic window, new note, append, cancellation, lock and restart. Final binary reopened both records and saved a third, intentional repeat. Integrated JS authenticated all three after a forced stop. Corrected the device filter to withhold a parent title from another device and tested this at both scales.
- **PASS within scope** Matched seven-sample whole-process working set medians of 78,098,432 B visible, 81,960,960 B closed and 88,752,128 B reopened. No child processes or compiler activity detected in these intervals. Managed memory stayed resident after closing. No long-duration, large-library or full-workspace memory claim.
- **Observed** Compared running native views with the frozen desktop and 320 px reference, and inspected the responsive Edge trial. Date hierarchy, green action, one search, chronology, detail, feedback and focused destination were present. Checked native accessible names, Ctrl+F, Tab, Enter, Escape and Ctrl+Enter. The native list uses standard Windows selection, a light theme and a bounded desktop split. It lacks the full Glance cards, media previews, sidebar and theme choices. No whole-product visual parity, mobile native, touch or screen-reader acceptance.
- **BLOCKED** Actual notification-area selection was inaccessible. Separate synthetic menu-command dispatch through the app passed. OLE source reported Copy without confirmed attachment in the target. File dialog focus was unreliable. Managed file delivery, save and export passed separately. Verify the real menu, chooser and shell drop before acceptance. Do not infer these results from RCL0.

Rollback by quitting the trial and leaving the draft unmerged. Preserve encrypted snapshots and backups. No system installation, registration or migration to reverse.
