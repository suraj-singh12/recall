# Offline manifest/schema experiment only. No identity registration or signing.
param([Parameter(Mandatory)][string]$Binary,
      [Parameter(Mandatory)][string]$Directory,
      [Parameter(Mandatory)][string]$MakeAppx)
$ErrorActionPreference='Stop'
if (Test-Path -LiteralPath $Directory) {throw 'Use a new directory'}
$base=(New-Item -Type Directory -Path $Directory).FullName
$src=(New-Item -Type Directory -Path "$base/source").FullName
Copy-Item -LiteralPath $Binary -Destination "$src/recall-probe.exe"
Copy-Item -LiteralPath "$PSScriptRoot/desktop/icons/icon.png" -Destination "$src/logo.png"
Copy-Item -LiteralPath "$PSScriptRoot/ShareTarget.xml" -Destination "$src/AppxManifest.xml"
& $MakeAppx pack /d $src /p "$base/probe.msix" /no
if ($LASTEXITCODE) {throw 'SDK package validation failed'}
& $MakeAppx unpack /p "$base/probe.msix" /d "$base/unpacked" /no
if ($LASTEXITCODE) {throw 'SDK unpack failed'}
foreach ($item in 'AppxManifest.xml','recall-probe.exe','logo.png') {
    if ((Get-FileHash "$src/$item").Hash -ne (Get-FileHash "$base/unpacked/$item").Hash) {
        throw "Unpack mismatch: $item"
    }
}
if (Test-Path "$base/unpacked/AppxSignature.p7x") {throw 'Unexpected signature'}
Get-FileHash "$base/probe.msix" | Format-List Hash
