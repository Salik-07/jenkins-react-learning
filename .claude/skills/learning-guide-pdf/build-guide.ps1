# Renders docs/guides/source/<Name>.html -> docs/guides/<Name>.pdf using headless Chrome (or Edge).
# Usage:  powershell -File .claude/skills/learning-guide-pdf/build-guide.ps1 [-Name 01-cicd-fundamentals]
param([string]$Name)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path "$PSScriptRoot\..\..\..").Path
$guides = Join-Path $projectRoot 'docs\guides'
$source = Join-Path $guides 'source'

$browser = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Chrome or Edge not found.' }

$profileDir = Join-Path $env:TEMP 'learning-guide-pdf-chrome'
$files = if ($Name) { @(Get-Item (Join-Path $source "$Name.html")) } else { Get-ChildItem $source -Filter '*.html' }

foreach ($f in $files) {
  $out = Join-Path $guides ($f.BaseName + '.pdf')
  $url = 'file:///' + ($f.FullName -replace '\\', '/')
  if (Test-Path $out) { Remove-Item $out -Force }
  # Chrome writes harmless warnings to stderr; PowerShell 5.1 would treat them as errors under 'Stop'.
  $ErrorActionPreference = 'Continue'
  & $browser --headless=new --disable-gpu --no-pdf-header-footer "--user-data-dir=$profileDir" "--print-to-pdf=$out" $url 2>&1 | Out-Null
  $ErrorActionPreference = 'Stop'
  $deadline = (Get-Date).AddSeconds(30)
  while (-not (Test-Path $out) -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 300 }
  if (Test-Path $out) { "Built $out ($([math]::Round((Get-Item $out).Length / 1KB)) KB)" } else { "FAILED: $out" }
}
