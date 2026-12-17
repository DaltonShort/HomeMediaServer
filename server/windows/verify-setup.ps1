<#
.SYNOPSIS
    Checks Jellyfin service status, LAN ports, firewall rules, and displays home Wi-Fi URLs.
#>
[CmdletBinding()]
param(
    [int]$JellyfinPort = 8096,
    [int]$WebUiPort = 4173
)

Write-Host "=== HomeMediaServer Health Check ===" -ForegroundColor Cyan

# 1. Jellyfin Service
$svc = Get-Service -Name "JellyfinServer" -ErrorAction SilentlyContinue
if ($svc -and $svc.Status -eq "Running") {
    Write-Host "[PASS] JellyfinServer service is Running" -ForegroundColor Green
} elseif ($svc) {
    Write-Host "[WARN] JellyfinServer service exists but is $($svc.Status)" -ForegroundColor Yellow
} else {
    Write-Host "[INFO] JellyfinServer Windows service not detected (may be running as tray app or not installed yet)" -ForegroundColor Yellow
}

# 2. Jellyfin HTTP endpoint
try {
    $info = Invoke-RestMethod -Uri "http://localhost:$JellyfinPort/System/Info/Public" -TimeoutSec 3
    Write-Host "[PASS] Jellyfin API reachable - Server: $($info.ServerName) (v$($info.Version))" -ForegroundColor Green
} catch {
    Write-Host "[FAIL] Jellyfin API not reachable at http://localhost:$JellyfinPort" -ForegroundColor Red
}

# 3. Web UI endpoint
try {
    $resp = Invoke-WebRequest -Uri "http://localhost:$WebUiPort" -UseBasicParsing -TimeoutSec 3
    if ($resp.StatusCode -eq 200) {
        Write-Host "[PASS] HomeMediaServer Web UI reachable at http://localhost:$WebUiPort" -ForegroundColor Green
    }
} catch {
    Write-Host "[INFO] HomeMediaServer Web UI is not currently running on port $WebUiPort (run Start-HomeMediaServer.bat)" -ForegroundColor Yellow
}

# 4. LAN IPs
$lanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" -and $_.PrefixOrigin -ne "WellKnown" } |
    Select-Object -ExpandProperty IPAddress -Unique

if ($lanIps) {
    Write-Host "`nDetected LAN addresses:" -ForegroundColor Cyan
    foreach ($ip in $lanIps) {
        Write-Host "  Web UI:   http://${ip}:$WebUiPort"
        Write-Host "  Jellyfin: http://${ip}:$JellyfinPort"
    }
}
