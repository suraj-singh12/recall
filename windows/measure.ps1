# Run once per settled state. Includes every descendant of this verified process.
param([Parameter(Mandatory)][int]$ProcessId,
      [Parameter(Mandatory)][string]$Binary,
      [Parameter(Mandatory)][ValidateSet('visible','closed','reopened')]$State)
$ErrorActionPreference='Stop'
if((Get-Process -Id $ProcessId).Path -ne (Resolve-Path $Binary).Path){throw 'Unexpected process'}
function Read-Tree([int]$Root){
    Get-Process -Id $Root
    foreach($child in Get-CimInstance Win32_Process -Filter "ParentProcessId=$Root" -Property ProcessId){
        Read-Tree $child.ProcessId
    }
}
$rows=foreach($i in 1..7){
    $busy=@(Get-Process cl,csc,rustc,msbuild,cargo -ErrorAction SilentlyContinue).Count
    if($busy){throw 'Wait until compiler activity has finished'}
    $tree=@(Read-Tree $ProcessId)
    $names=@($tree[0].MainWindowTitle)
    if(($State -eq 'closed' -and $tree[0].MainWindowHandle -ne 0) -or
       ($State -ne 'closed' -and $names[0] -ne 'Recall · Capture')){throw 'Unexpected main window'}
    [pscustomobject]@{
        State=$State
        Utc=[DateTime]::UtcNow.ToString('o')
        Children=$tree.Count-1
        WS=($tree|Measure-Object WorkingSet64 -Sum).Sum
        Private=($tree|Measure-Object PrivateMemorySize64 -Sum).Sum
        CPU=($tree|Measure-Object CPU -Sum).Sum
    }
    if($i -lt 7){Start-Sleep -Milliseconds 1000}
}
$rows|ConvertTo-Csv -NoTypeInformation
"Median WS $(($rows.WS|Sort-Object)[3]), private $(($rows.Private|Sort-Object)[3]), delta CPU $($rows[-1].CPU-$rows[0].CPU)"
