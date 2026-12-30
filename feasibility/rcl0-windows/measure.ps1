# Sample the complete descendant tree of one verified proof process.
param([Parameter(Mandatory)][string]$Directory, [int]$Samples=2,
      [int]$IntervalMs=5000, [string]$Csv)
$ErrorActionPreference='Stop'
$exe=(Resolve-Path "$Directory/recall-probe.exe").Path
$rootId=[int](Get-Content "$Directory/fixture/pid")
$parent=Get-Process -Id $rootId
if ($parent.Path -ne $exe) {throw 'Stale proof PID'}
$started=$parent.StartTime
$known=@{}
function Measure-ProofTree {
    $nodes=Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId
    $ids=@($rootId)
    do {
        $more=@($nodes | Where-Object { $_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids } | Select-Object -ExpandProperty ProcessId)
        $ids+=$more
    } while ($more.Count)
    # Keep previously attributed children in scope even if an intermediate exits.
    foreach($id in $ids) {
        $proc=Get-Process -Id $id -ErrorAction SilentlyContinue
        if ($proc -and $proc.StartTime -ge $started) {$known[$id]=$proc.StartTime}
    }
    $tree=@(foreach ($id in @($known.Keys)) {
        $proc=Get-Process -Id $id -ErrorAction SilentlyContinue
        if ($proc -and $proc.StartTime -eq $known[$id]) {$proc} else {$known.Remove($id)}
    })
    $root=$tree | Where-Object Id -eq $rootId
    if (!$root) {return}
    $children=@($tree | Where-Object Id -ne $rootId)
    $ws=[long]($tree | Measure-Object WorkingSet64 -Sum).Sum
    $private=[long]($tree | Measure-Object PrivateMemorySize64 -Sum).Sum
    $cpu=($tree | Measure-Object CPU -Sum).Sum
    [PSCustomObject]@{
        Utc=[DateTime]::UtcNow.ToString('o')
        State=(Get-Content "$Directory/fixture/receipt" -Tail 1)
        Children=$children.Count
        WebView2=@($children | Where-Object ProcessName -eq msedgewebview2).Count
        ParentWS=$root.WorkingSet64
        ChildWS=$ws-$root.WorkingSet64
        TotalWS=$ws
        TotalMiB=[math]::Round($ws/1MB,2)
        ParentPrivate=$root.PrivateMemorySize64
        ChildPrivate=$private-$root.PrivateMemorySize64
        PrivateBytes=$private
        PrivateMiB=[math]::Round($private/1MB,2)
        ParentCPU=$root.CPU
        ChildCPU=$cpu-$root.CPU
        CPUSeconds=$cpu
        ChildWorkingSets=($children.WorkingSet64 -join '+')
    }
}
for($i=0;$i -lt $Samples -and !$parent.HasExited;$i++){
    $row=Measure-ProofTree
    if (!$row){break}
    if ($Csv) {$row | Export-Csv -LiteralPath $Csv -Append -NoTypeInformation}
    else {$row}
    if ($i+1 -lt $Samples) {Start-Sleep -Milliseconds $IntervalMs}
}
