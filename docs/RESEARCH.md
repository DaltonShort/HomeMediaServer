# Architecture & Technical Research

## 1. Media Server Engine: Why Jellyfin

| Criteria | Jellyfin | Plex | Emby |
|---|---|---|---|
| License | Open-source (GPLv2) | Proprietary | Mostly proprietary |
| Hardware transcoding | Free | Requires Plex Pass | Requires Emby Premiere |
| Mobile & TV apps | Free (Android, iOS, Roku, Android TV) | Paid/freemium | Paid/freemium |
| Local-only auth (no cloud account) | Yes | Requires plex.tv account | Optional |
| Open REST API for custom UI | Full, well-documented OpenAPI | Undocumented/restricted | Documented |

**Decision:** Use **Jellyfin** as the core media engine. It handles library scanning, TMDB/MusicBrainz metadata scraping, FFmpeg transcoding, user accounts, watch-state sync, and gives immediate compatibility with Roku and Android TV while exposing a clean REST API for our custom web platform.

## 2. Host OS Strategy: Native Windows vs. Docker Desktop

On a Windows mini PC with external USB HDDs:
- **Docker Desktop on Windows** runs a WSL2 Linux VM, adds ~1–2 GB idle RAM overhead, complicates USB external drive mount persistence across reboots, and makes Intel/AMD GPU hardware transcoding passthrough unreliable on Windows.
- **Native Windows Jellyfin** runs directly as a Windows Service, uses minimal RAM, reads NTFS/exFAT drive letters (`D:\`, `E:\`) natively, and supports Windows GPU hardware acceleration (Intel Quick Sync, AMD AMF, NVIDIA NVENC) out of the box.

**Decision:** Native Windows Jellyfin + PowerShell setup scripts + a zero-Node-dependency static web server launcher (using PowerShell's built-in `System.Net.HttpListener` when Node isn't installed, or `npx serve` if preferred).

## 3. Custom Web Client Architecture

```
[ Browser / Phone / PC on Home Wi-Fi ]
          │
          ├── Loads static SPA (HTML/JS/CSS) from HomeMediaServer Web Launcher (:4173)
          │
          └── Talks directly to Jellyfin REST API (:8096)
                ├── POST /Users/AuthenticateByName   (Login -> AccessToken)
                ├── GET  /Users/{id}/Items           (Movies, Series, Albums, Audio, Audiobooks)
                ├── GET  /Users/{id}/Items/Resume    (Continue Watching)
                ├── GET  /Shows/{id}/Seasons & /Episodes
                ├── GET  /Items/{id}/Images/Primary  (Posters & Cover Art)
                ├── GET  /Videos/{id}/stream         (Direct Play / Progressive Video)
                ├── GET  /Audio/{id}/universal       (Universal Audio Streaming)
                └── POST /Sessions/Playing/Progress  (Watch/Listen Progress Sync)
```

### CORS Note for Browser → Jellyfin
Jellyfin enables permissive CORS (`*`) by default for API requests, allowing the custom web app served on `:4173` (or `:5173` in dev) to communicate directly with Jellyfin on `:8096` on the LAN.

### Frontend Stack
- **React 19 + TypeScript + Vite:** Fast builds, strict typing, clean component architecture.
- **Tailwind CSS:** Rapid, cohesive dark-mode streaming aesthetic inspired by Netflix/Jellyfin (video) and Spotify/YouTube Music (audio).
- **Vitest + React Testing Library:** Fast TDD feedback loop for API client, audio queue state machine, and UI flows.
- **Demo Mode Adapter:** Implements the exact same `MediaService` interface as `JellyfinClient`, so switching between Demo Mode and a live Jellyfin server requires zero UI branching.

## 4. Roadmap Research (Post-MVP)

### Remote Access (Phase 3 — Streaming from another Wi-Fi)
Two safe options without exposing raw router ports:
1. **Tailscale (Recommended for family/small group):** Free for up to 100 devices, zero open router ports, end-to-end encrypted WireGuard mesh, works on Windows, Android, iOS, and Apple TV.
2. **Cloudflare Tunnel / Reverse Proxy (Caddy + DuckDNS):** Better if friends want to open a plain HTTPS URL (`https://media.yourdomain.com`) or use Roku outside the house without installing a VPN. Note: Cloudflare's free ToS discourages heavy video streaming through their proxy, so **Tailscale** or **Caddy + dynamic DNS + port 443** is preferred for video bandwidth.

### TV & Mobile Clients (Phase 4)
- **Roku:** Jellyfin's official Roku app connects directly to the same Jellyfin server on your mini PC.
- **Android:** Our custom web app ships as an installable **PWA** in MVP, and can be wrapped with **Capacitor** into a native `.apk` with background media controls (Android MediaSession API) in Phase 4.
