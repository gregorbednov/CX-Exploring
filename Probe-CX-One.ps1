param([string]$Output='E:\cx-proger\research\windows-probe-x86.json')
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$cx='C:\Program Files (x86)\OMRON\CX-One\CX-Programmer'
$result=[ordered]@{PointerBytes=[IntPtr]::Size; CXProgrammer=$null; Binaries=@(); Members=@(); ComError=$null; Simulator=@()}
$exe=Get-Item -LiteralPath (Join-Path $cx 'CX-P.exe')
$result.CXProgrammer=@{Path=$exe.FullName;Version=$exe.VersionInfo.FileVersion;SHA256=(Get-FileHash -LiteralPath $exe.FullName -Algorithm SHA256).Hash.ToLower()}
$result.Binaries=@(Get-ChildItem -LiteralPath $cx -File | Where-Object {$_.Name -match 'pdata|basecomp'} | ForEach-Object {@{Path=$_.FullName;Version=$_.VersionInfo.FileVersion;SHA256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLower()}})
$com=$null
try {$com=New-Object -ComObject 'Omron.CXP.KBase.KBaseComp2'; $result.Members=@($com | Get-Member | Select-Object Name,MemberType,Definition)} catch {$result.ComError=$_.Exception.ToString()} finally {if($null -ne $com){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($com)}}
$result.Simulator=@(Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue | Where-Object {$_.DisplayName -match 'CX-Simulator'} | Select-Object DisplayName,DisplayVersion,InstallLocation)
New-Item -ItemType Directory -Force (Split-Path $Output) | Out-Null
$result | ConvertTo-Json -Depth 8 | Out-File -LiteralPath $Output -Encoding UTF8
Write-Output ('REPORT='+$Output)
Write-Output ('POINTER_BYTES='+$result.PointerBytes)
Write-Output ('COMPILER_MEMBERS='+$result.Members.Count)
if($result.ComError){Write-Output ('COM_ERROR='+$result.ComError)}
$result.Binaries | ForEach-Object {Write-Output ($_.Path+' '+$_.SHA256)}
$result.Members | Where-Object {$_.Name -match 'Compile|Binary|Program|Mnemonic|PLC|Version'} | Format-Table Name,Definition -Wrap
