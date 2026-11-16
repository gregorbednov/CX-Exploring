param([string]$Directory)
$ErrorActionPreference='Stop'
if([IntPtr]::Size -ne 4){throw 'x86 required'}
$cxDirectory='C:\Program Files (x86)\OMRON\CX-One\CX-Programmer'
$env:PATH=$cxDirectory+';'+$env:PATH
[IO.Directory]::SetCurrentDirectory($cxDirectory)
[IO.File]::WriteAllText((Join-Path $Directory 'ready.txt'),[string]$PID)
$deadline=[DateTime]::UtcNow.AddSeconds(45)
while(-not (Test-Path -LiteralPath (Join-Path $Directory 'stop.txt')) -and [DateTime]::UtcNow -lt $deadline){Start-Sleep -Milliseconds 100}
