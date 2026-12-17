# HomeMediaServer

Personal Jellyfin-backed home media server setup for Windows and a custom web streaming platform covering **Movies**, **TV Shows**, **Music** (Spotify / YouTube Music style), and **Audiobooks**.

> **Public repository safety:** No personal IPs, credentials, API keys, or media files are stored in this repo. All server URLs and tokens live strictly in local browser storage or local untracked config files.

## What's Included

- **`server/windows/`** — Native Windows PowerShell setup scripts for a mini PC host (installs Jellyfin Server, configures LAN firewall rules, initializes external HDD media folders, backs up config, and serves the custom web UI on your home network).
- **`web/`** — Custom React + TypeScript web streaming client connecting directly to Jellyfin's REST API, with:
  - Unified **Home** dashboard (Continue Watching, Recently Added, Recently Played)
  - **Movies & TV Shows** browser, detail views, seasons/episodes, and HTML5 video player with resume tracking
  - **Music** library (Artists, Albums, Tracks, Playlists) with a persistent bottom player bar, queue, shuffle, and repeat
  - **Audiobooks** section with progress resume
  - Built-in **Demo Mode** so you can explore and test the full UI without a live Jellyfin server
- **`docs/`** — Requirements, architecture research, phased roadmap, and a legal cheap media sourcing & ripping guide.

## Quick Start (Windows Mini PC)

1. Download the latest `HomeMediaServer-windows.zip` from [GitHub Releases](https://github.com/DaltonShort/HomeMediaServer/releases) and extract it (for example, `C:\HomeMediaServer`).
2. Right-click `server\windows\install-server.ps1` → **Run with PowerShell** (as Administrator).
   - Installs Jellyfin Server natively on Windows
   - Opens LAN firewall ports (`8096` for Jellyfin, `4173` for the custom web UI)
   - Creates `Movies`, `TV Shows`, `Music`, and `Audiobooks` folders on your chosen HDD drive letter
3. Finish the Jellyfin first-run wizard at `http://localhost:8096` and point each library to your new HDD folders.
4. Run `Start-HomeMediaServer.bat` (or `server\windows\start-web-ui.ps1`) to serve the custom web UI to every PC, phone, and tablet on your home Wi-Fi.

## Local Development (`web/`)

```bash
cd web
npm install
npm test        # Run Vitest unit test suite
npm run dev     # Start dev server (http://localhost:5173)
npm run build   # Production build -> web/dist/
```

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [Architecture & Research](docs/RESEARCH.md)
- [Phased Plan](docs/PHASED_PLAN.md)
- [Legal Media Sourcing & Ripping Guide](docs/MEDIA_SOURCING_AND_RIPPING.md)
- [Windows Server Setup Reference](server/windows/README.md)
