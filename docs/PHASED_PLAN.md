# Phased Implementation Plan

## Phase 0 — Requirements, Research & Documentation
- [x] Stakeholder requirements (`docs/REQUIREMENTS.md`)
- [x] Architecture & technology research (`docs/RESEARCH.md`)
- [x] Phased roadmap (`docs/PHASED_PLAN.md`)
- [x] Legal cheap media sourcing & ripping guide (`docs/MEDIA_SOURCING_AND_RIPPING.md`)
- [x] Public-repo `.gitignore` safeguards

## Phase 1 — MVP (Native Windows Server Kit + Custom Web Platform)
- [ ] **Windows Server Setup Kit (`server/windows/`)**
  - `install-server.ps1`: Install Jellyfin Server, open Private-network firewall ports (`8096`, `4173`), initialize HDD media folder structure.
  - `add-drive.ps1`: Add a new cheap HDD drive letter with standardized subfolders.
  - `start-web-ui.ps1` + `Start-HomeMediaServer.bat`: Zero-dependency Windows HTTP static server serving the built web UI over home Wi-Fi (works without Node.js installed on the mini PC).
  - `verify-setup.ps1`: Check Jellyfin service health, port reachability, and LAN IP display.
  - `backup-config.ps1`: Zip Jellyfin's config/database directory to a chosen backup location.
- [ ] **Custom Web Platform (`web/`) — TDD**
  - Core domain types & `MediaService` interface
  - `JellyfinClient` REST API adapter (auth, libraries, resume, search, seasons/episodes, stream URLs, progress reporting)
  - `DemoMediaService` with rich sample Movies, TV Shows, Music (albums/artists/tracks/playlists), Audiobooks, and playable synthesized Web Audio / Canvas media previews
  - Persistent Spotify-style Audio Player store & bar (play/pause, seek, queue, shuffle, repeat, volume)
  - Views: Connection/Login, Home, Movies, TV Shows (with Seasons/Episodes), Music (Tracks/Albums/Artists/Playlists), Audiobooks, Video Player Modal, Search
  - Vitest unit tests for API client, audio queue store, formatters, and key UI flows
- [ ] **CI & Zero-Clone Release Packaging**
  - GitHub Actions workflow running typecheck, unit tests, production build, and packaging `HomeMediaServer-windows.zip` (containing `web/dist/` + `server/windows/` + `Start-HomeMediaServer.bat` + quickstart README).

## Phase 2 — Playback & Library Polish
- [ ] HLS.js adaptive streaming & bitrate selector for devices needing server-side transcoding
- [ ] Subtitle & audio track switching in video player against live Jellyfin streams
- [ ] Create/edit custom Music Playlists and Favorite/Heart items
- [ ] Keyboard shortcuts (Space, arrows, M, F) and Chrome/Android MediaSession lock-screen controls

## Phase 3 — Remote Access (Outside Home Wi-Fi)
- [ ] `server/windows/setup-tailscale.ps1` guided Tailscale setup for encrypted remote streaming
- [ ] Optional Caddy reverse proxy + HTTPS template for custom domain access

## Phase 4 — Android & TV Expansion
- [ ] Wrap custom web UI in Capacitor to publish a downloadable Android `.apk`
- [ ] Roku & Android TV setup guide (linking official Jellyfin TV clients to the same server + library optimization tips)
