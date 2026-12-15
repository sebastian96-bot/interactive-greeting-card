# Run from the project root with pwsh. The only persistent output is under ignored work/dist/.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$')][string]$Theme,
    [switch]$Preview,
    [switch]$WebKit,
    [string]$Recipient,
    [string]$Probes
)
$ErrorActionPreference = 'Stop'
if (!(Test-Path -LiteralPath 'work/current-templates.json')) { throw 'Run in the greeting card project.' }
if ($Recipient -and $Preview) { throw 'Use either -Preview or -Recipient.' }
$source = if ($Recipient) { $Recipient } elseif ($Preview) { "work/dist/$Theme/$Theme.html" } else { "outputs/$Theme.html" }
$item = Get-Item -LiteralPath $source
if ($item.Extension -ne '.html') { throw 'Expected a local HTML file.' }
$engine = if ($WebKit) { 'webkit' } else { 'chrome' }
$session = 'card-' + $engine + '-' + [guid]::NewGuid().ToString('N').Substring(0,8)
$relative = "work/dist/$Theme/$session"
$dir = New-Item -ItemType Directory -Path $relative
$config = @{
    url = ([System.Uri]::new($item.FullName)).AbsoluteUri
    directory = $dir.FullName.Replace('\','/')
    editor = !$Recipient
    probes = @()
}
if ($Probes) {
    $config.probes = @(Get-Content -LiteralPath $Probes -Raw -Encoding utf8 | ConvertFrom-Json)
}
$test = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'verify.cjs') -Raw -Encoding utf8
$test.Replace('/*CONFIG*/null', ($config | ConvertTo-Json -Compress -Depth 8)) |
    Set-Content -LiteralPath "$relative/verify.cjs" -Encoding utf8
$opened = $false
try {
    playwright-cli.cmd "-s=$session" open about:blank "--browser=$engine" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Could not open $engine" }
    $opened = $true
    $raw = playwright-cli.cmd "-s=$session" --raw run-code "--filename=$relative/verify.cjs"
    if ($LASTEXITCODE -ne 0) { throw "Playwright CLI failed in $relative" }
    $report = ($raw -join [Environment]::NewLine) | ConvertFrom-Json
    $report | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath "$relative/result.json" -Encoding utf8
    Write-Output $dir.FullName
    Write-Output ($report | ConvertTo-Json -Compress -Depth 6)
    if ($report.ok -ne $true) { throw "Inspect $relative/result.json and the screenshots." }
} finally {
    if ($opened) { playwright-cli.cmd "-s=$session" close | Out-Null }
}
