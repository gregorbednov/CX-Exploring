$ErrorActionPreference='Stop'
$base=$PSScriptRoot
$env:Path="$base\tools\go\bin;$base\tools\git\cmd;"+$env:Path
$env:GOPATH=Join-Path $base '.cache\gopath'
$env:GOMODCACHE=Join-Path $base '.cache\gomod'
$env:GOCACHE=Join-Path $base '.cache\go-build'
$env:GOTOOLCHAIN='local'
$env:CGO_ENABLED='0'
New-Item -ItemType Directory -Force $env:GOPATH,$env:GOMODCACHE,$env:GOCACHE | Out-Null
Set-Location (Join-Path $base 'nautilus')
