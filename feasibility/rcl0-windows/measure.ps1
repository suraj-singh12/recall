param([Parameter(Mandatory)][string]$Directory)
$ErrorActionPreference='Stop'
$exe=(Resolve-Path "$Directory/recall-probe.exe").Path
$rootId=[int](Get-Content "$Directory/fixture/pid")
if ((Get-Process -Id $rootId).Path -ne $exe) {throw 'Stale proof PID'}
function Measure-ProofTree {
    $nodes=Get-CimInstance Win32_Process -Filter "Name='recall-probe.exe' OR Name='msedgewebview2.exe'" -Property ProcessId,ParentProcessId
    $ids=@($rootId)
    do {
        $more=@($nodes | Where-Object { $_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids } | Select-Object -ExpandProperty ProcessId)
        $ids+=$more
    } while ($more.Count)
    $tree=Get-Process -Id $ids
    [PSCustomObject]@{
        Children=$ids.Count-1
        ParentMiB=[math]::Round((Get-Process -Id $rootId).WorkingSet64/1MB,2)
        TotalMiB=[math]::Round(($tree | Measure-Object WorkingSet64 -Sum).Sum/1MB,2)
        PrivateMiB=[math]::Round(($tree | Measure-Object PrivateMemorySize64 -Sum).Sum/1MB,2)
        CPUSeconds=($tree | Measure-Object CPU -Sum).Sum
    }
}
Measure-ProofTree
Start-Sleep -Seconds 5
Measure-ProofTree
