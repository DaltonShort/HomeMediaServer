# Requirements — HomeMediaServer

## 1. Vision & Goals

Build a personal, self-hosted media streaming platform running natively on a Windows mini PC (Wo-We mini PC) backed by affordable high-capacity HDDs. The platform uses **Jellyfin** as the open-source media server engine and layers a **custom web streaming UI** on top so the look, feel, and features can be tailored over time based on personal and friends/family feedback.

## 2. Target Hardware & Environment

- **Host server:** Wo-We mini PC running activated Windows (native Windows installation, no Docker Desktop requirement).
- **Storage:** One or more large external or internal HDDs attached via drive letters (e.g., `D:\Media`, `E:\Media`), expandable as new drives are added.
- **Network (MVP):** Home Wi-Fi / LAN access across devices on the local network.
- **Network (Future):** Remote streaming from outside home Wi-Fi (Phase 3).
- **Client devices:**
  - MVP: Desktop PC / Web browsers (responsive layout for mobile browsers as well).
  - Roadmap: Dedicated Android app / PWA, and popular TV platforms (Roku, Android TV / Google TV).

## 3. Functional Requirements

### 3.1 Windows Server Setup Kit (`server/windows/`)
- **FR-S1:** Provide an automated PowerShell script to install Jellyfin Server natively on Windows (via `winget` with direct fallback instructions).
- **FR-S2:** Configure Windows Defender Firewall inbound rules scoped to the Private (home) network profile for Jellyfin (`8096`) and the custom web UI (`4173`).
- **FR-S3:** Provide a drive initialization script (`add-drive.ps1`) to create standardized media directories (`Movies`, `TV Shows`, `Music`, `Audiobooks`) on any attached HDD drive letter.
- **FR-S4:** Provide a lightweight launcher (`start-web-ui.ps1` and `Start-HomeMediaServer.bat`) to serve the built custom web UI over LAN with zero external cloud dependencies.
- **FR-S5:** Provide a health-check script (`verify-setup.ps1`) and configuration backup script (`backup-config.ps1`).

### 3.2 Custom Web Media Platform (`web/`)
- **FR-W1 (Connection & Auth):** Connect to any user-supplied Jellyfin server URL on the LAN, authenticate with Jellyfin username/password, and store session tokens only in browser `localStorage`.
- **FR-W2 (Demo Mode):** Include a zero-backend Demo Mode populated with sample public-domain/synthetic catalog items (Movies, TV Shows, Music, Audiobooks) and playable synthesized audio/video previews so the UI can be tested before the mini PC and HDDs are ready.
- **FR-W3 (Home Dashboard):** Display Continue Watching, Recently Added Movies & TV, Recently Played Music, and quick navigation across all media types.
- **FR-W4 (Movies & TV Shows):** Browse with search and genre filtering, open detail pages (synopsis, year, runtime, rating, seasons, episodes), and play video with HTML5 playback, progress tracking, seek, volume, fullscreen, and next-episode controls.
- **FR-W5 (Music — Spotify / YouTube Music style):** Browse by Tracks, Albums, Artists, and Playlists; play audio in a **persistent bottom player bar** that continues playing while navigating other sections, with play/pause, seek bar, next/previous, shuffle, repeat modes, volume, and an interactive play queue.
- **FR-W6 (Audiobooks):** Browse audiobooks with cover art, author, duration, and resume-from-last-position playback via the persistent audio player.
- **FR-W7 (Responsive & PWA-ready):** Clean dark-mode streaming layout that works smoothly on desktop browsers and mobile screens, with a web app manifest for Add-to-Home-Screen on Android.

### 3.3 Out of Scope for MVP
- In-app user feedback / media request ticketing (friends and family will contact Dalton directly).
- Public internet exposure / reverse proxy (deferred to Phase 3).
- Native Roku BrightScript channel or custom Android APK (deferred to Phase 4; Jellyfin's official Roku/Android TV apps work out of the box with the same server).

## 4. Non-Functional & Security Requirements

- **NFR-1 (Public Repo Safety):** Never commit secrets, API keys, passwords, private LAN IPs, personal emails, or copyrighted media files.
- **NFR-2 (Zero Cloud Lock-In):** All playback, metadata, and authentication stay on the user's home network.
- **NFR-3 (Testability & CI):** Core API client, playback queue/state, formatting, and UI components are covered by automated Vitest unit tests running in GitHub Actions on every push/PR.
- **NFR-4 (Zero-Clone Delivery):** GitHub Actions packages a ready-to-run `HomeMediaServer-windows.zip` artifact and release so Dalton can download and run it directly on Windows without cloning the repo or installing Node.js on the mini PC.
