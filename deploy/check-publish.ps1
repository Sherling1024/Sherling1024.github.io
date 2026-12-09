# 自检：用 Windows 凭据管理器里的 token 跑 .tmp/publish-check.mjs（模拟 /write/ 页面发布）
# 用法: powershell -NoProfile -ExecutionPolicy Bypass -File deploy\check-publish.ps1 add
param([string]$Cmd = "add")
$ErrorActionPreference = 'Stop'
$lines = @(
 'using System;','using System.Runtime.InteropServices;',
 'public static class Cred4 {',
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
$c = [Cred4]::Get('git:https://github.com')
if (-not $c) { throw 'no git:https://github.com credential' }
$env:GH_TOKEN = $c[1]
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
  & node .tmp/publish-check.mjs $Cmd
  exit $LASTEXITCODE
}
finally { Pop-Location }
