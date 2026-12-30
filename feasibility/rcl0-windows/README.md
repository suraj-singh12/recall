# RCL0 Windows qualification

Disposable synthetic experiments only. No real captures, service, distribution or upgrade path. Adapted from the [PR 3 desktop shell and browser probes](https://github.com/suraj-singh12/recall/tree/9ab91938aaff83c9b3c4cefaa4c8ee43c43469d9/feasibility/rcl0), applying [PR 2 gates](https://github.com/suraj-singh12/recall/tree/41e153f0bf8da3e7679b93ac94f26bfa1ef8c145). See the [qualification receipt](https://github.com/suraj-singh12/recall/blob/recall/RCL0-WINDOWS/result/results/RCL0-WINDOWS.md) for results and limitations.

## Reproduction

Use an ordinary interactive x64 Windows account, a fresh checkout with the referenced Git objects and a new private disposable directory outside the checkout. Never reuse a previous test directory. Set LAB to its absolute path. Use PowerShell 7, MSVC 2022 with Windows SDK, Rust MSVC 1.101, WebView2, Edge, Node 24, Python 3.14 and a temporary Playwright 1.66.0 installation. Expose the latter via NODE_PATH. Set EDGE to the installed msedge.exe path. For cipher.py, expose the extracted sqlcipher3 0.7.0 Windows wheel via PYTHONPATH. From repository root run these steps separately, stopping on errors.

```powershell
$p=(Resolve-Path feasibility/rcl0-windows).Path
$d=Join-Path $env:LAB installed
$env:TEMP=$env:TMP=$env:LAB
$env:CARGO_HOME=Join-Path $env:LAB cargo
$env:CARGO_TARGET_DIR=Join-Path $env:LAB out
node "$p/reference.cjs"
py "$p/cipher.py"
Push-Location "$p/desktop"
cargo fetch --locked --target x86_64-pc-windows-msvc
cargo build --locked --offline --release -j 3
Pop-Location
$b="$env:CARGO_TARGET_DIR/release/recall-probe.exe"
& "$p/install.ps1" $b (Get-FileHash $b).Hash $d
$exe="$d/recall-probe.exe"
py "$p/desktop/check.py" $exe
```

The last command waits while the app runs. In a second shell with the same variables run `& "$p/measure.ps1" $d`. Tab to Capture and press Enter. For drop, compile the fixture source and run it above the proof window. Drag from the button to the lower right of the fixture window. It becomes transparent to reveal the target. Inspect the receipt for three saved drops. Unrecognized content must never produce success.

```powershell
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe "/out:$d\DropSource.exe" "$p\DropSource.cs"
& "$d/DropSource.exe"
```

Close the main window with Alt+F4. Confirm destroyed in fixture/receipt. Use Ctrl+Alt+Shift+F9 from the fixture source and Capture from the Recall RCL0 tray menu. Require windows=0 and a distinct saved row per action. With the app still closed run the bridge test once. It creates a random temporary HKCU Edge NativeMessagingHosts registration scoped to the isolated extension and removes it in finally. The first native commit intentionally drops its ACK.

```powershell
node "$p/edge.cjs" $exe
node "$p/host-test.cjs" $exe
& $exe --verify
```

Force-stop only the proof PID recorded in fixture/pid after checking its executable path. Relaunch via check.py with --kill to verify authenticated restart and terminate after readiness. Run the executable separately with --narrow and --zoom, quitting between runs. Run --batch for 50 more direct synthetic writer calls. Verify counts, timings and byte equality. Never run two GUI instances concurrently. No system network or DPI changes. The WebView uses an embedded page, restrictive CSP and process-only DNS/proxy simulation.

Before deleting the private test directory, quit all test processes, run `& $exe --clean` and require exit 0. This deletes only the random generic test credential. No keys or profiles belong in Git. An interrupted session may need cleanup of its own registration and credential. The database contains clear routing metadata and AES-GCM sealed payloads. SQLCipher is an independent compatibility probe. No production security, browser pairing, visual parity or Share Target acceptance is implied.


## Focused correction 1

The optional --resident switch starts without creating a WebView. Ctrl+Alt+Shift+F10 or Today on the tray opens one view, or focuses it if already open. Cancel or Escape destroys that view without saving. Ctrl+Alt+Shift+F9 commits the fixed shortcut fixture. For the physical tray gate use only the actual tray menu. Registration, a shortcut or a simulated menu callback cannot substitute.

For a matched profile use separate fresh installs of the pinned and corrected binaries. Supply -FixtureSource to install.ps1 to copy matching PNG, binary and Unicode inputs after byte comparison. Missing or different inputs fall back to the known synthetic bytes in the new installation. Use PowerShell 7.7 and the earlier environment. The commands below are separate runs. Stop one proof before the next.

```powershell
node "$p/interface.cjs"
py -u "$p/profile.py" $before --baseline
py -u "$p/profile.py" $d
```

Each profile warms up and kills one instance, then samples the proof tree approximately once per second to local CSV. Allow visible and closed states to settle. Close the window, check the receipt and invoke the capture shortcut from the fixture source. Baseline restarts automatically after eight seconds. In the corrected run use the Today shortcut to reopen, repeating three times, then stop only the verified test PID. Do not sum private bytes as a substitute for working set. Child CPU totals fall when children exit. CSV files stay local.

For the remaining attended gate, use the following with an independently recorded binary hash. The script creates its own temporary fixture, prompts for window closure, menu dismissal and actual Capture, verifies zero then one decrypted tray row and forces a restart. It removes the generated test credential and directory on completion. The script requires a person to confirm real tray interaction.

```powershell
& "$p/tray-check.ps1" -Binary $b -ExpectedHash $expected
```

The interface check uses real HTML and an IPC stub in isolated Edge. It checks accessible roles, tab order, contrast, overflow, repeat suppression and cancellation. Native accessibility, persistence, tray and cold startup require separate installed checks.
