# Optional attended check. Only for the isolated local fixture kit.
param([Parameter(Mandatory)][string]$Binary, [Parameter(Mandatory)][string]$ExpectedHash)
$ErrorActionPreference='Stop'
if ((Get-FileHash -LiteralPath $Binary).Hash -ne $ExpectedHash) { throw 'Unexpected executable' }
$dir=Join-Path ([IO.Path]::GetTempPath()) ("recall-tray-"+[guid]::NewGuid().ToString('N'))
$exe=Join-Path $dir 'recall-probe.exe'
$receipt=Join-Path $dir 'fixture/receipt'
function Test-TrayRows([int]$count) {
    $lines=@(& $exe --verify)
    if ($LASTEXITCODE -or $lines[-1] -ne "verified $count" -or
        @($lines | Where-Object {$_ -eq 'tray 12 bytes'}).Count -ne $count) {
        throw 'Unexpected count, source or payload'
    }
}
function Wait-ProofLine([string]$pattern) {
    $until=[DateTime]::UtcNow.AddMinutes(5)
    while (!$app.HasExited -and [DateTime]::UtcNow -lt $until) {
        if ((Test-Path $receipt) -and (Select-String -LiteralPath $receipt -Pattern $pattern -Quiet)) { return }
        Start-Sleep -Milliseconds 250
    }
    throw 'Proof exited or no receipt'
}
$app=$null
if (Test-Path -LiteralPath $dir) {throw 'Unexpected existing path'}
try {
    & "$PSScriptRoot/install.ps1" $Binary $ExpectedHash $dir
    $app=Start-Process -FilePath $exe -WindowStyle Hidden -PassThru
    Wait-ProofLine '^ready_ms='
    Write-Host 'Close the main Recall window with Alt+F4.'
    Wait-ProofLine '^destroyed$'
    Wait-ProofLine '^resident windows=0$'
    Read-Host 'Dismiss the Recall RCL0 tray menu without selecting an item, then press Enter here' | Out-Null
    Test-TrayRows 0
    Write-Host 'Choose Capture once from the actual Recall RCL0 tray menu.'
    Wait-ProofLine '^tray windows=0$'
    Wait-ProofLine '^tray Saved '
    Start-Sleep -Seconds 2
    Test-TrayRows 1
    $app.Kill()
    $app.WaitForExit()
    py "$PSScriptRoot/desktop/check.py" $exe --kill
    if ($LASTEXITCODE) { throw 'Restart failed' }
    Test-TrayRows 1
    Write-Host 'PASS if attended menu actions were performed. One authenticated tray row after restart.'
} finally {
    if ($app -and !$app.HasExited) {$app.Kill(); $app.WaitForExit()}
    if (Test-Path "$dir/fixture/id") {
        & $exe --clean
        if ($LASTEXITCODE) {throw 'Check fixture credential cleanup'}
    }
    if ((Test-Path $dir) -and (Resolve-Path $dir).Path -eq $dir -and
        (Split-Path $dir -Leaf) -match '^recall-tray-[a-f0-9]{32}$' -and
        !(Get-Item $dir).LinkType -and !(Get-ChildItem -LiteralPath $dir -Recurse -Attributes ReparsePoint)) {
        Remove-Item -LiteralPath $dir -Recurse -Force
    }
}
