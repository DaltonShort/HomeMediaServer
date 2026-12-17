# Legal, Low-Cost Media Sourcing & Ripping Guide

Practical ways to build a large personal library legally for pennies on the dollar, plus the exact folder structure Jellyfin expects so posters, descriptions, and track info load automatically.

---

## 1. Where to Find Cheap Legal Media

### Movies & TV Shows
- **Thrift stores & charity shops:** Goodwill, Savers, Salvation Army, and local thrift shops routinely sell DVDs for **$1–$2** and Blu-rays for **$2–$5** (often with half-off color-tag days).
- **Public library book & media sales:** Friends-of-the-Library sales often clear out donated DVDs, TV box sets, and audiobooks for **$0.50–$2**.
- **Estate sales & garage sales:** Complete TV series box sets and bulk movie lots often sell for **$5–$20 per box**.
- **Used media chains & pawn shops:** Half Price Books, McKay's, 2nd & Charles, and local pawn shops often have **$1–$3 clearance bins**.
- **Free Over-the-Air (OTA) TV DVR:** A ~$25 indoor TV antenna + an **HDHomeRun** network tuner connects directly to Jellyfin's built-in Live TV & DVR feature to legally record free local broadcast movies and shows.
- **Public domain & free legal archives:** [Internet Archive Feature Films](https://archive.org/details/feature_films) (classic cinema, sci-fi, documentaries) and [Open Culture](https://www.openculture.com/freemoviesonline).

### Music
- **Bargain-bin CDs:** Walmart/Target clearance bins, thrift stores, and library sales ($0.50–$2 per CD). Ripping a CD once to **FLAC** gives you permanent, lossless, DRM-free audio forever.
- **DRM-free digital stores:** [Bandcamp](https://bandcamp.com/) (many independent artists offer Name-Your-Price or $1–$5 albums in FLAC/MP3), [Qobuz](https://www.qobuz.com/), and [7digital](https://www.7digital.com/).
- **Free Creative Commons / Netlabels:** [Free Music Archive](https://freemusicarchive.org/) and [Internet Archive Audio](https://archive.org/details/audio).

### Audiobooks & Podcasts
- **[LibriVox](https://librivox.org/):** Thousands of free, public-domain audiobooks read by volunteers.
- **Humble Bundle / Fanatical:** Occasional DRM-free audiobook and music bundles ($1–$15 for dozens of titles).
- **Library CD audiobooks:** Thrift/library-sale audiobook CD sets rip cleanly into single-folder `.mp3` / `.m4b` books.

---

## 2. Recommended Windows Ripping Tools (Free / Open Source)

| Media Type | Tool | Recommended Output Format |
|---|---|---|
| DVDs & Blu-rays | **MakeMKV** (lossless rip) + **HandBrake** (optional compression) | `.mkv` or `.mp4` (H.264/H.265 + AAC/AC3 for widest browser/TV compatibility) |
| Audio CDs | **Exact Audio Copy (EAC)** or **MusicBee** | `.flac` (lossless archive) or 320 kbps `.mp3` (smaller size) |
| Metadata Tagging (Music) | **MusicBrainz Picard** | Auto-tags artist, album, track numbers, and cover art |

---

## 3. Jellyfin Folder & Naming Conventions

Running `server\windows\add-drive.ps1 -DriveLetter D` creates this exact layout for you:

```text
D:\Media\
├── Movies\
│   └── Inception (2010)\
│       └── Inception (2010).mp4
├── TV Shows\
│   └── Breaking Bad (2008)\
│       └── Season 01\
│           ├── Breaking Bad S01E01.mkv
│           └── Breaking Bad S01E02.mkv
├── Music\
│   └── Daft Punk\
│       └── Discovery (2001)\
│           ├── 01 One More Time.flac
│           └── 02 Aerodynamic.flac
└── Audiobooks\
    └── Project Hail Mary\
        └── Project Hail Mary.m4b
```

### Tips for Smooth Playback on Every Device
- **Movies & TV:** Putting each movie in its own `Title (Year)` folder lets Jellyfin automatically fetch posters, backdrops, cast info, and subtitles.
- **Browser compatibility:** H.264 video + AAC stereo audio in `.mp4` plays natively in almost every web browser, phone, and Roku without making the mini PC CPU transcode.
- **Multiple HDDs:** Jellyfin lets you attach multiple folders to a single library (e.g., `D:\Media\Movies` and `E:\Media\Movies` both feed into one unified **Movies** library).
