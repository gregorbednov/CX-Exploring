# Windows workspace is ready

Open `E:\cx-proger` in Codex. The Git worktree is `nautilus`.
Start with `nautilus/docs/design/omron-windows-handoff.md`, then
`nautilus/docs/design/omron-cj1.md` and `nautilus/omron/README.md`.

## Verified on this VM

- Windows 10 Pro x64; CX-Programmer file version 9.6.1.1.
- Git bundle restored the original history at commit
  `2db093e1e2e967a3a1b6b09a32fb575a84791748`.
- All 3037 non-symlink workspace files matched the source SHA-256 manifest.
  The two original tracked symlinks in psu-lab were recreated using Git.
- Uncommitted modifications and new files were preserved; nothing was committed.
- Portable Go 1.26.10 and MinGit 2.56.0.windows.4 are under `tools`.
  Official ZIP SHA-256 checks passed before extraction.
- `go test ./omron/...` passed natively on Windows.
- `go build -o bin/naut.exe ./cmd/naut` passed; the executable inspected the
  CJ1M fixture successfully. See `research/windows-cj1m-inspect.json`.
- 32-bit COM ProgID Omron.CXP.KBase.KBaseComp2 is instantiable and exposes
  30 members. See `research/windows-probe-x86.json` for exact definitions.
  This is a knowledge-base interface; full program compilation through COM
  has NOT been established.
- Installed CX-Pdata.dll and KBaseComp.dll SHA-256 hashes exactly match
  the binaries previously examined on Linux.

## Start a development terminal

Run PowerShell with a session-only execution policy if the default blocks
scripts; no machine/user execution policy was changed by migration:

```powershell
powershell.exe -NoExit -ExecutionPolicy Bypass -File E:\cx-proger\Dev-Environment.ps1
```

The environment script adds portable Go/Git for that process, places all Go
caches on E:, disables CGO, and enters the Git worktree. Example commands:

```powershell
go test ./omron/...
.\bin\naut.exe omron --help
```

For compiler metadata experiments use x86 PowerShell:
`C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe`.
`Probe-CX-One.ps1` records library versions/hashes and COM metadata without
contacting a PLC. Research artifacts are in `research`; the original user
CXP/OPT examples are in `projects`. Original installation media was not copied;
CX-One is already installed and the source ZIP remains on the Linux host.

## Continue the original task

Implement the full independent Omron CJ1M/CJ1H target, not a reduced portable
LD subset. Windows/vendor tools are research oracles only. Native executable
compilation, the complete Omron LD palette, deployment and hardware qualification
are STILL outstanding. Keep Linux as the independence/Host Link test environment.
Do not contact controller IPs from the project files automatically.

CX-Simulator was not found in the standard installation directories or the
uninstall entries inspected so far. Establish its installation before simulation;
this does not prevent work on native compiler formats or CX-Programmer itself.

The Git origin initially points to the local bundle in `.transfer` as an offline
history snapshot. Coordinate changes with the Linux copy using explicit commits
and bundles. Avoid concurrent edits to the same files in both worktrees.
No SSH password was saved in these files.
