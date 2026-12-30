# Portable user-space proof only. Expect an empty, disposable destination.
param([Parameter(Mandatory)][string]$Binary,
      [Parameter(Mandatory)][string]$ExpectedHash,
      [Parameter(Mandatory)][string]$Destination, [string]$FixtureSource)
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
$expected=@{
    'fixture.png'=[IO.File]::ReadAllBytes("$PSScriptRoot/desktop/icons/icon.png")
    'fixture.bin'=[byte[]](0..255)
    'unicode.txt'=[Text.Encoding]::UTF8.GetBytes('नमस्ते · café · 東京 🌱')
}
foreach ($name in $expected.Keys) {
    $bytes=$expected[$name]
    if ($FixtureSource) {
        $source=Join-Path $FixtureSource $name
        $item=Get-Item -LiteralPath $source -ErrorAction SilentlyContinue
        if ($item -and !$item.LinkType -and !$item.PSIsContainer -and $item.Length -eq $bytes.Length) {
            $candidate=[IO.File]::ReadAllBytes($item.FullName)
            if ([Linq.Enumerable]::SequenceEqual[byte]($candidate,$bytes)) {
                $bytes=$candidate
                Write-Output "Verified input $name"
            }
        }
    }
    [IO.File]::WriteAllBytes("$data/$name",$bytes)
}
Get-FileHash -LiteralPath $exe,$PSCommandPath | Format-List Hash
