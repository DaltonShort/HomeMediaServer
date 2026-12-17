<#
.SYNOPSIS
    Serves the built HomeMediaServer custom web UI over your home Wi-Fi using .NET HttpListener.
    No Node.js or Python installation is required on the Windows mini PC.

.EXAMPLE
    .\start-web-ui.ps1
    .\start-web-ui.ps1 -Port 4173
#>
[CmdletBinding()]
param(
    [int]$Port = 4173,
    [string]$DistPath = ""
)

$ErrorActionPreference = "Stop"

# Locate built static assets (release zip layout: ..\..\web-dist or repo layout: ..\..\web\dist)
if ([string]::IsNullOrWhiteSpace($DistPath)) {
    $candidates = @(
        (Join-Path $PSScriptRoot "..\..\web-dist"),
        (Join-Path $PSScriptRoot "..\..\web\dist"),
        (Join-Path $PSScriptRoot "web-dist")
    )
    foreach ($candidate in $candidates) {
        if (Test-Path (Join-Path $candidate "index.html")) {
            $DistPath = (Resolve-Path $candidate).Path
            break
        }
    }
}

if ([string]::IsNullOrWhiteSpace($DistPath) -or -not (Test-Path (Join-Path $DistPath "index.html"))) {
    Write-Host "ERROR: Could not find built web UI (index.html)." -ForegroundColor Red
    Write-Host "If running from a git clone, run 'cd web && npm install && npm run build' first."
    exit 1
}

$rootFull = [System.IO.Path]::GetFullPath($DistPath)
if (-not $rootFull.EndsWith([System.IO.Path]::DirectorySeparatorChar)) {
    $rootFull += [System.IO.Path]::DirectorySeparatorChar
}

$mimeTypes = @{
    ".html"  = "text/html; charset=utf-8"
    ".js"    = "application/javascript; charset=utf-8"
    ".mjs"   = "application/javascript; charset=utf-8"
    ".css"   = "text/css; charset=utf-8"
    ".json"  = "application/json; charset=utf-8"
    ".svg"   = "image/svg+xml"
    ".png"   = "image/png"
    ".jpg"   = "image/jpeg"
    ".jpeg"  = "image/jpeg"
    ".webp"  = "image/webp"
    ".ico"   = "image/x-icon"
    ".woff2" = "font/woff2"
    ".woff"  = "font/woff"
    ".webmanifest" = "application/manifest+json"
}

$listener = $null
$lanBound = $false
$activePort = $Port

try {
    $candidate = New-Object System.Net.HttpListener
    $candidate.Prefixes.Add("http://+:$Port/")
    $candidate.Start()
    $listener = $candidate
    $lanBound = $true
} catch {
    foreach ($tryPort in $Port..($Port + 10)) {
        try {
            $candidate = New-Object System.Net.HttpListener
            $candidate.Prefixes.Add("http://localhost:$tryPort/")
            $candidate.Start()
            $listener = $candidate
            $activePort = $tryPort
            break
        } catch {
            if ($candidate) { $candidate.Close() }
        }
    }
}

if (-not $listener) {
    Write-Host "ERROR: Could not start web server on ports $Port-$($Port + 10)." -ForegroundColor Red
    Write-Host "Another HomeMediaServer window may still be running, or Windows blocked the port." -ForegroundColor Yellow
    Write-Host "Close any other PowerShell windows and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "=== HomeMediaServer Web UI Running ===" -ForegroundColor Cyan
Write-Host "Serving: $rootFull"
Write-Host "Local:   http://localhost:$activePort" -ForegroundColor Green

if ($lanBound) {
    $lanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" -and $_.PrefixOrigin -ne "WellKnown" } |
        Select-Object -ExpandProperty IPAddress -Unique
    foreach ($ip in $lanIps) {
        Write-Host "LAN:     http://${ip}:$activePort" -ForegroundColor Green
    }
} else {
    if ($activePort -ne $Port) {
        Write-Host "Note: Port $Port was busy or blocked, so the UI started on http://localhost:$activePort instead." -ForegroundColor Yellow
    } else {
        Write-Host "Note: Bound to localhost only. Run Install-HomeMediaServer.bat once to enable LAN access." -ForegroundColor Yellow
    }
}

Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        try {
            $rawPath = [System.Uri]::UnescapeDataString($request.Url.AbsolutePath)
            $relative = $rawPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
            if ([string]::IsNullOrWhiteSpace($relative)) {
                $relative = "index.html"
            }

            $candidatePath = [System.IO.Path]::GetFullPath((Join-Path $rootFull $relative))

            # Prevent directory traversal outside $rootFull
            if (-not $candidatePath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
                $response.StatusCode = 403
                continue
            }

            # SPA fallback to index.html for client-side routes
            if (-not (Test-Path $candidatePath -PathType Leaf)) {
                $candidatePath = Join-Path $rootFull "index.html"
            }

            $ext = [System.IO.Path]::GetExtension($candidatePath).ToLowerInvariant()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }

            $bytes = [System.IO.File]::ReadAllBytes($candidatePath)
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } catch {
            $response.StatusCode = 500
        } finally {
            $response.OutputStream.Close()
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
