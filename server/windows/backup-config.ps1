<#
.SYNOPSIS
    Creates a timestamped backup zip of Jellyfin's config and database (excludes media files).

.EXAMPLE
    .\backup-config.ps1 -DestinationDir "D:\Backups\HomeMediaServer"
#>
[CmdletBinding()]
param(
    [string]$DestinationDir = (Join-Path $env:USERPROFILE "Backups\HomeMediaServer"),
    [string]$JellyfinDataDir = (Join-Path $env:ProgramData "Jellyfin\Server"),
    [switch]$AllowHotBackup
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $JellyfinDataDir)) {
    Write-Host "ERROR: Jellyfin data directory not found at $JellyfinDataDir" -ForegroundColor Red
    Write-Host "If you installed Jellyfin in a custom folder, pass -JellyfinDataDir <path>."
    exit 1
}

New-Item -ItemType Directory -Path $DestinationDir -Force | Out-Null

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$zipPath = Join-Path $DestinationDir "jellyfin-config-$timestamp.zip"

$pathsToBackup = @("config", "data") |
    ForEach-Object { Join-Path $JellyfinDataDir $_ } |
    Where-Object { Test-Path $_ }

if (-not $pathsToBackup) {
    Write-Host "ERROR: No config or data subfolders found inside $JellyfinDataDir" -ForegroundColor Red
    exit 1
}

$svc = Get-Service -Name "JellyfinServer" -ErrorAction SilentlyContinue
$stoppedService = $false

if ($svc -and $svc.Status -eq "Running") {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($identity)
    $isAdmin = $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

    if ($isAdmin) {
        Write-Host "Stopping JellyfinServer service for a consistent SQLite backup..." -ForegroundColor Yellow
        Stop-Service -Name "JellyfinServer" -Force
        $stoppedService = $true
    } elseif (-not $AllowHotBackup) {
        Write-Host "ERROR: JellyfinServer is running. Run PowerShell as Administrator so this script can pause Jellyfin during backup (or pass -AllowHotBackup)." -ForegroundColor Red
        exit 1
    }
}

try {
    Write-Host "Backing up Jellyfin config & database to $zipPath ..." -ForegroundColor Cyan
    Compress-Archive -Path $pathsToBackup -DestinationPath $zipPath -CompressionLevel Optimal -Force
    Write-Host "Backup complete: $zipPath" -ForegroundColor Green
} finally {
    if ($stoppedService) {
        Write-Host "Restarting JellyfinServer service..." -ForegroundColor Yellow
        Start-Service -Name "JellyfinServer"
    }
}
