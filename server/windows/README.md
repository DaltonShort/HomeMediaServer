# Windows Mini PC Server Setup

Native Windows scripts for running Jellyfin + the HomeMediaServer custom web UI on a Wo-We (or any Windows) mini PC.

## Scripts

| Script | Purpose | Admin Required? |
|---|---|---|
| `install-server.ps1` | Installs Jellyfin Server, opens Private-network firewall ports (`8096`, `4173`), registers LAN HTTP listener ACL, and creates HDD media folders. | Yes |
| `add-drive.ps1` | Creates `Movies`, `TV Shows`, `Music`, and `Audiobooks` folders on any attached HDD drive letter (e.g., `.\add-drive.ps1 -DriveLetter D`). | No |
| `Start-HomeMediaServer.bat` | Double-click launcher for the custom web UI (calls `start-web-ui.ps1`, zero Node.js required). | No |
| `verify-setup.ps1` | Checks Jellyfin service, API reachability, Web UI port, and prints your home Wi-Fi URLs. | No |
| `backup-config.ps1` | Saves a timestamped zip backup of Jellyfin's config & watch-state database. | No |

## Recommended Mini PC Settings (Windows)

1. **Prevent sleep:** *Settings → System → Power & battery → Screen and sleep* → set **When plugged in, put my device to sleep after** to **Never**.
2. **Set Wi-Fi/Ethernet profile to Private:** *Settings → Network & internet* → set your home network profile to **Private** (firewall rules are scoped to Private networks for safety).
3. **Reserve a static LAN IP:** In your home router's DHCP settings, reserve a fixed local IP for the mini PC so the URL on phones, PCs, and Roku never changes after a reboot.
4. **Auto-start Web UI on login (optional):** Press `Win + R`, type `shell:startup`, and drop a shortcut to `Start-HomeMediaServer.bat` inside.
