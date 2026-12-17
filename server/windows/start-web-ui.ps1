<#
.SYNOPSIS
    Serves the built HomeMediaServer custom web UI over your home Wi-Fi using .NET TcpListener.
    No Node.js, Python, or Administrator privileges are required on the Windows mini PC.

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
    ".html"        = "text/html; charset=utf-8"
    ".js"          = "application/javascript; charset=utf-8"
    ".mjs"         = "application/javascript; charset=utf-8"
    ".css"         = "text/css; charset=utf-8"
    ".json"        = "application/json; charset=utf-8"
    ".svg"         = "image/svg+xml"
    ".png"         = "image/png"
    ".jpg"         = "image/jpeg"
    ".jpeg"        = "image/jpeg"
    ".webp"        = "image/webp"
    ".ico"         = "image/x-icon"
    ".woff2"       = "font/woff2"
    ".woff"        = "font/woff"
    ".webmanifest" = "application/manifest+json"
}

$listener = $null
$lanBound = $false
$activePort = $Port

foreach ($tryPort in $Port..($Port + 10)) {
    if ($tryPort -eq $Port) {
        try {
            $candidate = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $tryPort)
            $candidate.Start()
            $listener = $candidate
            $lanBound = $true
            $activePort = $tryPort
            break
        } catch {
            # Fall through to Loopback attempt
        }
    }

    try {
        $candidate = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $tryPort)
        $candidate.Start()
        $listener = $candidate
        $lanBound = $false
        $activePort = $tryPort
        break
    } catch {
        # Port busy, try next port
    }
}

if (-not $listener) {
    Write-Host "ERROR: Could not start web server on ports $Port-$($Port + 10)." -ForegroundColor Red
    Write-Host "Close any other PowerShell windows running HomeMediaServer and try again." -ForegroundColor Yellow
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
    Write-Host "Note: Bound to localhost only." -ForegroundColor Yellow
}

if ($activePort -ne $Port) {
    Write-Host "Note: Port $Port was busy, so the UI started on http://localhost:$activePort instead." -ForegroundColor Yellow
}

Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray

function Send-HttpResponse {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [int]$StatusCode,
        [string]$StatusText,
        [string]$ContentType,
        [byte[]]$Body,
        [bool]$HeadOnly = $false
    )
    $headerText = "HTTP/1.1 $StatusCode $StatusText`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
    $Stream.Write($headerBytes, 0, $headerBytes.Length)
    if (-not $HeadOnly -and $Body.Length -gt 0) {
        $Stream.Write($Body, 0, $Body.Length)
    }
    $Stream.Flush()
}

try {
    while ($true) {
        if (-not $listener.Pending()) {
            Start-Sleep -Milliseconds 25
            continue
        }

        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 2000
            $client.SendTimeout = 5000
            $stream = $client.GetStream()

            # Read HTTP request headers with strict 16 KB byte limit and 2s total deadline
            $maxHeaderBytes = 16384
            $headerBuffer = New-Object byte[] $maxHeaderBytes
            $totalRead = 0
            $headerComplete = $false
            $headerTooLarge = $false
            $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()

            while ($stopwatch.ElapsedMilliseconds -lt 2000) {
                $remainingMs = 2000 - [int]$stopwatch.ElapsedMilliseconds
                if ($remainingMs -le 0) { break }
                $client.ReceiveTimeout = $remainingMs
                $remaining = $maxHeaderBytes - $totalRead
                if ($remaining -le 0) {
                    $headerTooLarge = $true
                    break
                }
                $bytesRead = $stream.Read($headerBuffer, $totalRead, $remaining)
                if ($bytesRead -le 0) { break }
                $totalRead += $bytesRead
                $headerStr = [System.Text.Encoding]::ASCII.GetString($headerBuffer, 0, $totalRead)
                if ($headerStr.Contains("`r`n`r`n") -or $headerStr.Contains("`n`n")) {
                    $headerComplete = $true
                    break
                }
            }

            if ($headerTooLarge) {
                Send-HttpResponse -Stream $stream -StatusCode 431 -StatusText "Request Header Fields Too Large" -ContentType "text/plain" -Body ([byte[]]@())
                continue
            }
            if (-not $headerComplete -or $totalRead -eq 0) {
                continue
            }

            $requestLine = ($headerStr -split "`r?`n", 2)[0]
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                continue
            }

            $parts = $requestLine.Split(" ")
            $method = if ($parts.Length -ge 1) { $parts[0].ToUpperInvariant() } else { "" }
            $rawTarget = if ($parts.Length -ge 2) { $parts[1] } else { "/" }

            if ($method -ne "GET" -and $method -ne "HEAD") {
                Send-HttpResponse -Stream $stream -StatusCode 405 -StatusText "Method Not Allowed" -ContentType "text/plain" -Body ([byte[]]@())
                continue
            }

            $pathOnly = $rawTarget.Split("?")[0]
            $rawPath = [System.Uri]::UnescapeDataString($pathOnly)
            $relative = $rawPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
            if ([string]::IsNullOrWhiteSpace($relative)) {
                $relative = "index.html"
            }

            $candidatePath = [System.IO.Path]::GetFullPath((Join-Path $rootFull $relative))

            # Prevent directory traversal outside $rootFull
            if (-not $candidatePath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
                Send-HttpResponse -Stream $stream -StatusCode 403 -StatusText "Forbidden" -ContentType "text/plain" -Body ([byte[]]@())
                continue
            }

            # SPA fallback to index.html for client-side routes
            if (-not (Test-Path $candidatePath -PathType Leaf)) {
                $candidatePath = Join-Path $rootFull "index.html"
            }

            $ext = [System.IO.Path]::GetExtension($candidatePath).ToLowerInvariant()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $bytes = [System.IO.File]::ReadAllBytes($candidatePath)
            Send-HttpResponse -Stream $stream -StatusCode 200 -StatusText "OK" -ContentType $contentType -Body $bytes -HeadOnly ($method -eq "HEAD")
        } catch {
            # Ignore per-connection errors (e.g. client disconnect)
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
