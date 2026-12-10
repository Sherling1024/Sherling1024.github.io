# Commit local changes and push to GitHub (uses the stored git credential).
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File deploy\push.ps1 "message"
param([string]$Message = "update site")
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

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
$cred = [Cred]::Get('git:https://github.com')
if (-not $cred) { throw 'no git:https://github.com credential' }
$b64 = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("$($cred[0]):$($cred[1])"))

$git = 'git'
if (Test-Path 'D:\Program Files\Git\cmd\git.exe') { $git = 'D:\Program Files\Git\cmd\git.exe' }

function Invoke-Git {
  param([string[]]$GitArgs)
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $out = (& $git @GitArgs 2>&1 | Out-String)
  $code = $LASTEXITCODE
  $ErrorActionPreference = $prev
  return [pscustomobject]@{ Out = $out; Code = $code }
}

Push-Location $root
try {
  & $git add -A
  $hasChanges = $true
  & $git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) { $hasChanges = $false }
  if ($hasChanges) {
    $msgFile = Join-Path $env:TEMP ('site-msg-' + [guid]::NewGuid().ToString('N') + '.txt')
    [IO.File]::WriteAllText($msgFile, $Message, (New-Object Text.UTF8Encoding($false)))
    & $git commit -F $msgFile 2>&1 | ForEach-Object { $_ }
    Remove-Item $msgFile -ErrorAction SilentlyContinue
  } else { Write-Output 'no local changes to commit' }

  # 对齐远端：手机上写过文章时本地可能是旧的。能快进就快进，分叉就 rebase，冲突就停下。
  $fetch = Invoke-Git @('fetch', 'origin', 'main')
  $rev = Invoke-Git @('rev-list', '--count', 'HEAD..origin/main')
  $behind = $rev.Out.Trim()
  if ($behind -match '^[0-9]+$' -and [int]$behind -gt 0) {
    $merge = Invoke-Git @('merge', '--ff-only', 'origin/main')
    if ($merge.Code -ne 0) {
      Write-Output ('diverged from origin/main by ' + $behind + ' commit(s), rebasing local onto it')
      $rebase = Invoke-Git @('rebase', 'origin/main')
      if ($rebase.Code -ne 0) {
        $null = Invoke-Git @('rebase', '--abort')
        throw ('rebase onto origin/main failed, resolve manually before pushing:' + [Environment]::NewLine + $rebase.Out)
      }
      Write-Output $rebase.Out.Trim()
    } else {
      Write-Output ('pulled ' + $behind + ' commit(s) from origin/main')
    }
  }
  $ErrorActionPreference = 'Stop'

  $pushRes = Invoke-Git @('-c', 'http.sslBackend=openssl', '-c', "http.extraheader=AUTHORIZATION: basic $b64", 'push', 'origin', 'main')
  $pushOut = $pushRes.Out
  $pushCode = $pushRes.Code
  Write-Output $pushOut.Trim()
  if ($pushCode -eq 0 -or $pushOut -match 'Everything up-to-date') {
    Write-Output 'push ok'
  }
  else {
    Write-Output 'git push failed (github.com blocked?), falling back to GitHub API'
    $url = (& $git remote get-url origin).Trim()
    if ($url -match 'github\.com[:/](?<o>[^/]+)/(?<r>[^/]+?)(\.git)?$') {
      & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'push-api.ps1') "$($Matches.o)/$($Matches.r)" $Message
    }
    else { Write-Output 'cannot derive repo from remote url' }
  }
}
finally { Pop-Location }
