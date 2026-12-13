# Publish current HEAD tree via GitHub REST API (works when github.com:443 is blocked).
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File deploy\push-api.ps1 <owner/repo> "message"
param([Parameter(Mandatory = $true)][string]$Repo, [string]$Message = "update site")
$ErrorActionPreference = 'Stop'
$lines = @(
 'using System;','using System.Runtime.InteropServices;',
 'public static class Cred {',
 '  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)] public struct CREDENTIAL {',
 '    public UInt32 Flags; public UInt32 Type; public string TargetName; public string Comment;',
 '    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;',
 '    public UInt32 CredentialBlobSize; public IntPtr CredentialBlob;',
 '    public UInt32 Persist; public UInt32 AttributeCount; public IntPtr Attributes;',
 '    public string TargetAlias; public string UserName; }',
 '  [DllImport("advapi32.dll", CharSet=CharSet.Unicode, SetLastError=true)] public static extern bool CredRead(string t, UInt32 ty, UInt32 f, out IntPtr c);',
 '  [DllImport("advapi32.dll")] public static extern void CredFree(IntPtr b);',
 '  public static string[] Get(string t) { IntPtr p; if(!CredRead(t,1,0,out p)) return null;',
 '    try { var c=(CREDENTIAL)Marshal.PtrToStructure(p,typeof(CREDENTIAL));',
 '      return new string[]{ c.UserName, Marshal.PtrToStringUni(c.CredentialBlob,(int)c.CredentialBlobSize/2) }; }',
 '    finally { CredFree(p); } } }'
)
Add-Type -TypeDefinition ($lines -join [Environment]::NewLine)
$c = [Cred]::Get('git:https://github.com')
if (-not $c) { throw 'no git:https://github.com credential' }
$env:GH_TOKEN = $c[1]
$root = Split-Path -Parent $PSScriptRoot
$git = 'git'
if (Test-Path 'D:\Program Files\Git\cmd\git.exe') { $git = 'D:\Program Files\Git\cmd\git.exe' }
Push-Location $root
try {
  # 对齐远端：能快进就快进，分叉就 rebase，冲突就停下——绝不用旧树覆盖远端。
  $ErrorActionPreference = 'Continue'
  & $git fetch origin main 2>&1 | Out-Null
  $behind = (& $git rev-list --count 'HEAD..origin/main' 2>&1 | Out-String).Trim()
  if ($behind -match '^[0-9]+$' -and [int]$behind -gt 0) {
    $mergeOut = (& $git merge --ff-only origin/main 2>&1 | Out-String)
    if ($LASTEXITCODE -ne 0) {
      $rebaseOut = (& $git rebase origin/main 2>&1 | Out-String)
      if ($LASTEXITCODE -ne 0) {
        & $git rebase --abort 2>&1 | Out-Null
        throw ('rebase onto origin/main failed:' + [Environment]::NewLine + $rebaseOut)
      }
      Write-Output ('rebased local onto origin/main (' + $behind + ' commit(s) behind)')
    } else {
      Write-Output ('pulled ' + $behind + ' commit(s) from origin/main')
    }
  }
  $ErrorActionPreference = 'Stop'
  $ErrorActionPreference = 'Stop'

  # Node cannot spawn git inside this sandbox (EPERM), so precompute inputs here.
  New-Item -ItemType Directory -Force -Path (Join-Path $root '.tmp') | Out-Null
  $gitFiles = & $git ls-files
  [IO.File]::WriteAllLines((Join-Path $root '.tmp/files.txt'), [string[]]$gitFiles, (New-Object System.Text.UTF8Encoding($false)))
  $env:FILES_FILE = Join-Path $root '.tmp/files.txt'
  $env:LOCAL_TREE = (& $git rev-parse 'HEAD^{tree}').Trim()
  $env:GH_NAME = (& $git config user.name).Trim()
  $env:GH_EMAIL = (& $git config user.email).Trim()
  & node deploy/push-api.mjs $Repo $Message
  exit $LASTEXITCODE
}
finally { Pop-Location }
