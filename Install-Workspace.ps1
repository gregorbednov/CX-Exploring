$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$base='E:\cx-proger'
$transfer=Join-Path $base '.transfer'
$git=Join-Path $base 'tools\git\cmd\git.exe'
$repo=Join-Path $base 'nautilus'
if((Get-FileHash -Algorithm SHA256 (Join-Path $transfer 'workspace.tar.gz')).Hash.ToLower() -ne 'ea573fbdc51d4a22a68af8efb84946afd51e1c983e8811ed7cb79710fdd34fd0'){throw 'Workspace archive hash mismatch'}
if((Get-FileHash -Algorithm SHA256 (Join-Path $transfer 'nautilus.bundle')).Hash.ToLower() -ne '3e3a25f2e3c9b5834ebf860500cffe0fa75cf7301a7d3009203dac5df1582395'){throw 'Git bundle hash mismatch'}
if(Test-Path $repo){throw 'Repository destination already exists'}
& $git clone --no-checkout (Join-Path $transfer 'nautilus.bundle') $repo
if($LASTEXITCODE -ne 0){throw 'Git clone failed'}
& $git -C $repo config core.autocrlf false
& $git -C $repo config core.filemode false
& $git -C $repo config core.longpaths true
& $git -C $repo checkout HEAD
if($LASTEXITCODE -ne 0){throw 'Git checkout failed'}
& tar.exe -xf (Join-Path $transfer 'workspace.tar.gz') -C $base
if($LASTEXITCODE -ne 0){throw 'Workspace extraction failed'}
$manifest=Get-Content -Raw (Join-Path $transfer 'manifest.json') | ConvertFrom-Json
$head=(& $git -C $repo rev-parse HEAD).Trim()
if($head -ne $manifest.head){throw 'Git HEAD differs from source'}
$bad=@();$checked=0
foreach($entry in $manifest.files){$path=Join-Path $base $entry.path; if(!(Test-Path -LiteralPath $path)){ $bad += ('MISSING '+$entry.path); continue }; $actual=(Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLower(); if($actual -ne $entry.sha256){$bad += $entry.path};$checked++}
if($bad.Count -gt 0){$bad | Write-Output;throw 'Workspace file checksum mismatch'}
Write-Output ('VERIFIED_FILES='+$checked)
Write-Output ('HEAD='+$head)
& $git -C $repo status --short
. (Join-Path $base 'Dev-Environment.ps1')
go version
git --version
go test ./omron/...
if($LASTEXITCODE -ne 0){throw 'Omron tests failed on Windows'}
go build -o bin\naut.exe ./cmd/naut
if($LASTEXITCODE -ne 0){throw 'Windows CLI build failed'}
& .\bin\naut.exe omron inspect .\omron\cxp\testdata\cj1m.cxp | Out-File -Encoding UTF8 (Join-Path $base 'research\windows-cj1m-inspect.json')
if($LASTEXITCODE -ne 0){throw 'Windows CLI inspection failed'}
Write-Output 'WINDOWS_WORKSPACE_READY'
