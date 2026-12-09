# 打版本 tag 并推到 GitHub。
# 用法: powershell -NoProfile -ExecutionPolicy Bypass -File deploy\tag-release.ps1 v1.1
param([Parameter(Mandatory = $true)][string]$Version, [string]$Message = "")
$ErrorActionPreference = 'Stop'
$lines = @(
 'using System;','using System.Runtime.InteropServices;',
 'public static class Cred2 {',
 '  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)] public struct CREDENTIAL {',
 '    public UInt32 Flags; public UInt32 Type; public string TargetName; public string Comment;',
 '    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;',
 '    public UInt32 CredentialBlobSize; public IntPtr CredentialBlob;',
 '    public UInt32 Persist; public UInt32 AttributeCount; public IntPtr Attributes;',
 '    public string TargetAlias; public string UserName; }',
 '  [DllImport("advapi32.dll", CharSet=CharSet.Unicode, SetLastError=true)] public static extern bool CredRead(string t, UInt32 ty, UInt32 f, out IntPtr c);',
 '  [DllImport("advapi32.dll")] public static extern void CredFree(IntPtr b);',
 '  public static string Get(string t) { IntPtr p; if(!CredRead(t,1,0,out p)) return null;',
 '    try { var c=(CREDENTIAL)Marshal.PtrToStructure(p,typeof(CREDENTIAL));',
 '      return Marshal.PtrToStringUni(c.CredentialBlob,(int)c.CredentialBlobSize/2); }',
 '    finally { CredFree(p); } } }'
)
Add-Type -TypeDefinition ($lines -join [Environment]::NewLine)
$token = [Cred2]::Get('git:https://github.com')
if (-not $token) { throw 'no git:https://github.com credential' }
$basic = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("x-access-token:$token"))

$git = 'git'
if (Test-Path 'D:\Program Files\Git\cmd\git.exe') { $git = 'D:\Program Files\Git\cmd\git.exe' }
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
  $exists = (& $git tag -l $Version)
  if (-not $exists) {
    if (-not $Message) { $Message = "$Version" }
    & $git tag -a $Version -m $Message
  }
  $out = (& $git -c http.sslBackend=openssl -c "http.extraheader=AUTHORIZATION: basic $basic" push origin "refs/tags/$Version" 2>&1 | Out-String)
  Write-Output $out.Trim()
  if ($LASTEXITCODE -ne 0) { throw "push tag $Version failed" }
  Write-Output "tag $Version pushed"
}
finally { Pop-Location }
