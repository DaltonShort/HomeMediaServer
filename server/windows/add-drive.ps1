<#
.SYNOPSIS
    Creates standard Jellyfin media library folders on a specified HDD drive letter.

.EXAMPLE
    .\add-drive.ps1 -DriveLetter D
    .\add-drive.ps1 -DriveLetter E -RootFolder Media
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern("^[A-Za-z]:?$")]
    [string]$DriveLetter,

    [string]$RootFolder = "Media"
)

$ErrorActionPreference = "Stop"

$cleanDrive = $DriveLetter.TrimEnd(":").ToUpper()
$driveRoot = "${cleanDrive}:\"

if (-not (Test-Path $driveRoot)) {
    Write-Host "ERROR: Drive $driveRoot was not found. Make sure your HDD is connected and assigned a drive letter." -ForegroundColor Red
    exit 1
}

$mediaRoot = Join-Path $driveRoot $RootFolder
$subfolders = @("Movies", "TV Shows", "Music", "Audiobooks", "Photos")

Write-Host "Initializing media folders on $mediaRoot ..." -ForegroundColor Cyan

foreach ($folder in $subfolders) {
    $fullPath = Join-Path $mediaRoot $folder
    if (-not (Test-Path $fullPath)) {
        New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
        Write-Host "  Created: $fullPath" -ForegroundColor Green
    } else {
        Write-Host "  Exists:  $fullPath" -ForegroundColor DarkGray
    }
}

Write-Host "`nNext step: In Jellyfin Dashboard -> Libraries, add these folders to their matching libraries." -ForegroundColor Yellow
