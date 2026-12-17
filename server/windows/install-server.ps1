<#
.SYNOPSIS
    Installs Jellyfin Server natively on Windows, configures Private-network firewall rules,
    and optionally initializes media folders on a chosen HDD drive letter.

.EXAMPLE
    .\install-server.ps1 -DriveLetter D
#>
[CmdletBinding()]
param(
    [string]$DriveLetter = "",
    [int]$JellyfinPort = 8096,
    [int]$WebUiPort = 4173,
    [switch]$NoPause
)

$ErrorActionPreference = "Stop"

function Test-IsAdmin {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($identity)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

if (-not (Test-IsAdmin)) {
    Write-Host "Requesting Administrator privileges (UAC prompt)..." -ForegroundColor Yellow
    $argList = @(
        "-NoProfile",
        "-ExecutionPolicy", "Bypass",
        "-File", "`"$PSCommandPath`"",
        "-JellyfinPort", $JellyfinPort,
        "-WebUiPort", $WebUiPort
    )
    if (-not [string]::IsNullOrWhiteSpace($DriveLetter)) {
        $argList += @("-DriveLetter", $DriveLetter)
    }
    if ($NoPause) {
        $argList += "-NoPause"
    }
    try {
        Start-Process -FilePath "powershell.exe" -Verb RunAs -ArgumentList $argList
        exit 0
    } catch {
        Write-Host "ERROR: Administrator permission was declined or unavailable." -ForegroundColor Red
        if (-not $NoPause) { Read-Host "Press Enter to close" }
        exit 1
    }
}

try {

Write-Host "=== HomeMediaServer - Native Windows Setup ===" -ForegroundColor Cyan

# 1. Install Jellyfin Server via winget
Write-Host "`n[1/4] Checking for Jellyfin Server..." -ForegroundColor Yellow
$jellyfinService = Get-Service -Name "JellyfinServer" -ErrorAction SilentlyContinue
if ($jellyfinService) {
    Write-Host "Jellyfin Server service is already installed ($($jellyfinService.Status))." -ForegroundColor Green
} elseif (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "Installing Jellyfin Server via winget..."
    winget install --id Jellyfin.Server --exact --accept-package-agreements --accept-source-agreements
} else {
    Write-Host "winget not found. Download the official Windows installer from:" -ForegroundColor Yellow
    Write-Host "  https://jellyfin.org/downloads/windows/" -ForegroundColor White
    Write-Host "Choose 'Service Install' during setup so Jellyfin starts automatically with Windows."
}

# 2. Configure Private-network Windows Firewall rules
Write-Host "`n[2/4] Configuring Windows Defender Firewall (Private network only)..." -ForegroundColor Yellow
$rules = @(
    @{ Name = "HomeMediaServer - Jellyfin HTTP ($JellyfinPort)"; Port = $JellyfinPort },
    @{ Name = "HomeMediaServer - Web UI ($WebUiPort)"; Port = $WebUiPort }
)

foreach ($rule in $rules) {
    $existing = Get-NetFirewallRule -DisplayName $rule.Name -ErrorAction SilentlyContinue
    if (-not $existing) {
        New-NetFirewallRule `
            -DisplayName $rule.Name `
            -Direction Inbound `
            -Protocol TCP `
            -LocalPort $rule.Port `
            -Profile Private `
            -Action Allow | Out-Null
        Write-Host "  Added rule: $($rule.Name)" -ForegroundColor Green
    } else {
        Write-Host "  Rule already exists: $($rule.Name)" -ForegroundColor DarkGray
    }
}

# 3. Register HTTP URL ACL so non-admin users can run start-web-ui.ps1 over LAN
Write-Host "`n[3/4] Registering LAN HTTP listener permission for port $WebUiPort..." -ForegroundColor Yellow
$urlAcl = "http://+:$WebUiPort/"
$aclCheck = netsh http show urlacl url=$urlAcl 2>$null
if ($LASTEXITCODE -ne 0 -or -not ($aclCheck -match [regex]::Escape($urlAcl))) {
    $usersGroup = ([System.Security.Principal.SecurityIdentifier]::new("S-1-5-32-545")).Translate([System.Security.Principal.NTAccount]).Value
    $aclOutput = netsh http add urlacl url=$urlAcl user="$usersGroup" 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to register URL ACL ($urlAcl) for ${usersGroup}: $aclOutput"
    }
    Write-Host "  Registered URL ACL: $urlAcl (for $usersGroup)" -ForegroundColor Green
} else {
    Write-Host "  URL ACL already registered: $urlAcl" -ForegroundColor DarkGray
}

# 4. Initialize HDD media folders if requested
Write-Host "`n[4/4] Media Drive Setup..." -ForegroundColor Yellow
if ([string]::IsNullOrWhiteSpace($DriveLetter)) {
    $DriveLetter = Read-Host "Enter HDD drive letter for media folders (e.g. D), or press Enter to skip"
}

if (-not [string]::IsNullOrWhiteSpace($DriveLetter)) {
    $addDriveScript = Join-Path $PSScriptRoot "add-drive.ps1"
    & $addDriveScript -DriveLetter $DriveLetter
} else {
    Write-Host "  Skipped drive initialization. Run .\add-drive.ps1 -DriveLetter D later when your HDD is connected." -ForegroundColor DarkGray
}

# Summary with detected LAN IP
$lanIps = Get-NetIPAddress -AddressFamily IPv4 |
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" -and $_.PrefixOrigin -ne "WellKnown" } |
    Select-Object -ExpandProperty IPAddress -Unique

Write-Host "`n=== Setup Complete ===" -ForegroundColor Cyan
Write-Host "1. Open Jellyfin wizard: http://localhost:$JellyfinPort"
Write-Host "2. Start the custom Web UI: .\Start-HomeMediaServer.bat"
if ($lanIps) {
    Write-Host "3. Access from other devices on your home Wi-Fi:"
    foreach ($ip in $lanIps) {
        Write-Host "   - Web UI:   http://${ip}:$WebUiPort" -ForegroundColor Green
        Write-Host "   - Jellyfin: http://${ip}:$JellyfinPort" -ForegroundColor Green
    }
}

} catch {
    Write-Host "`nERROR: $($_.Exception.Message)" -ForegroundColor Red
    $exitCode = 1
} finally {
    if (-not $NoPause) {
        Write-Host ""
        Read-Host "Press Enter to close"
    }
}

if ($exitCode) { exit $exitCode }
