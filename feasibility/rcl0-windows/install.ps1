# Portable user-space proof only. Expect an empty, disposable destination.
param([Parameter(Mandatory)][string]$Binary,
      [Parameter(Mandatory)][string]$ExpectedHash,
      [Parameter(Mandatory)][string]$Destination)
$ErrorActionPreference='Stop'
if ((Get-FileHash -LiteralPath $Binary).Hash -ne $ExpectedHash) {throw 'Source hash mismatch'}
if (Test-Path -LiteralPath $Destination) {throw 'Destination exists'}
$dir=New-Item -ItemType Directory -Path $Destination
$exe=Join-Path $dir.FullName 'recall-probe.exe'
Copy-Item -LiteralPath $Binary -Destination $exe
if ((Get-FileHash -LiteralPath $exe).Hash -ne $ExpectedHash) {throw 'Installed hash mismatch'}
& $exe --init
if ($LASTEXITCODE) {throw 'Credential initialization failed'}
$data=Join-Path $dir.FullName 'fixture'
Copy-Item -LiteralPath "$PSScriptRoot/desktop/icons/icon.png" -Destination "$data/fixture.png"
[IO.File]::WriteAllBytes("$data/fixture.bin",[byte[]](0..255))
[IO.File]::WriteAllText("$data/unicode.txt",'नमस्ते · café · 東京 🌱')
Get-FileHash -LiteralPath $exe,$PSCommandPath | Format-List Hash
