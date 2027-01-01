param([Parameter(Mandatory)][string]$Output, [switch]$Tests)
$ErrorActionPreference='Stop'
if(Test-Path -LiteralPath $Output){throw 'Use a new output directory'}
$dir=(New-Item -ItemType Directory -Path $Output).FullName
$csc="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$flags=@('/nologo','/codepage:65001','/optimize+','/platform:x64','/unsafe',
    '/r:System.Runtime.Serialization.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll')
function Invoke-TrialCompiler([string[]]$Files){
    $proc=[Diagnostics.Process]::new()
    $proc.StartInfo.FileName=$csc
    $proc.StartInfo.UseShellExecute=$false
    $proc.StartInfo.CreateNoWindow=$true
    $proc.StartInfo.RedirectStandardOutput=$true
    $proc.StartInfo.WorkingDirectory=$PSScriptRoot
    $proc.StartInfo.Arguments=(($flags+$Files | ForEach-Object {'"'+$_+'"'}) -join ' ')
    $proc.StartInfo.EnvironmentVariables['TEMP']=$dir
    $proc.StartInfo.EnvironmentVariables['TMP']=$dir
    $null=$proc.Start()
    if(!$proc.HasExited){$proc.PriorityClass='BelowNormal'}
    $proc.StandardOutput.ReadToEnd()
    $proc.WaitForExit()
    if($proc.ExitCode){throw 'Compiler failed'}
}
Invoke-TrialCompiler @('/target:winexe',"/out:$dir\Recall.exe",'Cng.cs','Vault.cs','Capture.cs','Timeline.cs','Resident.cs')
Get-FileHash "$dir\Recall.exe" | Format-List Hash
if($Tests){
    Invoke-TrialCompiler @('/target:exe',"/out:$dir\TrialTests.exe","/r:$dir\Recall.exe",'TrialTests.cs')
}
