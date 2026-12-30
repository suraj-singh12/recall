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
