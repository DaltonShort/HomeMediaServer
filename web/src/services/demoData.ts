import type { MediaItem, Season } from '../types/media';

function svgCover(title: string, subtitle: string, from: string, to: string, badge: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" viewBox="0 0 400 560">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="560" fill="url(#g)"/>
    <circle cx="330" cy="90" r="110" fill="white" fill-opacity="0.06"/>
    <circle cx="60" cy="480" r="130" fill="black" fill-opacity="0.18"/>
    <rect x="28" y="28" width="110" height="28" rx="14" fill="black" fill-opacity="0.35"/>
    <text x="83" y="47" text-anchor="middle" fill="#e4e4e7" font-family="system-ui,sans-serif" font-size="12" font-weight="600" letter-spacing="1">${esc(badge)}</text>
    <text x="28" y="430" fill="white" font-family="system-ui,sans-serif" font-size="30" font-weight="700">${esc(title.slice(0, 22))}</text>
    <text x="28" y="468" fill="#e4e4e7" fill-opacity="0.85" font-family="system-ui,sans-serif" font-size="18">${esc(subtitle.slice(0, 32))}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function svgSquare(title: string, subtitle: string, from: string, to: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#g)"/>
    <circle cx="200" cy="170" r="88" fill="black" fill-opacity="0.25"/>
    <circle cx="200" cy="170" r="24" fill="white" fill-opacity="0.25"/>
    <text x="24" y="328" fill="white" font-family="system-ui,sans-serif" font-size="26" font-weight="700">${esc(title.slice(0, 22))}</text>
    <text x="24" y="362" fill="#e4e4e7" fill-opacity="0.85" font-family="system-ui,sans-serif" font-size="16">${esc(subtitle.slice(0, 32))}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_MOVIES: MediaItem[] = [
  {
    id: 'demo-mov-1',
    kind: 'movie',
    title: 'Metropolis',
    subtitle: '1927',
    year: 1927,
    rating: 8.3,
    genres: ['Sci-Fi', 'Drama'],
    durationSeconds: 9180,
    resumePositionSeconds: 2450,
    overview:
      'In a futuristic megacity sharply divided between the working class and the city planners, the son of the mastermind falls in love with a prophet predicting the coming of a savior.',
    imageUrl: svgCover('Metropolis', 'Fritz Lang · 1927', '#1e293b', '#0f766e', 'MOVIE'),
  },
  {
    id: 'demo-mov-2',
    kind: 'movie',
    title: 'Charade',
    subtitle: '1963',
    year: 1963,
    rating: 7.9,
    genres: ['Thriller', 'Mystery', 'Comedy'],
    durationSeconds: 6780,
    resumePositionSeconds: 0,
    overview:
      'Romance and suspense ensue in Paris as a woman is pursued by several men who want a fortune her murdered husband had stolen.',
    imageUrl: svgCover('Charade', 'Stanley Donen · 1963', '#4c1d95', '#be185d', 'MOVIE'),
  },
  {
    id: 'demo-mov-3',
    kind: 'movie',
    title: 'Night of the Living Dead',
    subtitle: '1968',
    year: 1968,
    rating: 7.8,
    genres: ['Horror', 'Thriller'],
    durationSeconds: 5760,
    resumePositionSeconds: 0,
    overview:
      'A ragtag group of Pennsylvanians barricade themselves in an old farmhouse to remain safe from a horde of flesh-eating ghouls.',
    imageUrl: svgCover('Night of the Living', 'George A. Romero · 1968', '#18181b', '#991b1b', 'MOVIE'),
  },
  {
    id: 'demo-mov-4',
    kind: 'movie',
    title: 'His Girl Friday',
    subtitle: '1940',
    year: 1940,
    rating: 7.9,
    genres: ['Comedy', 'Drama'],
    durationSeconds: 5520,
    resumePositionSeconds: 1120,
    overview:
      'A newspaper editor uses every trick in the book to keep his ace reporter ex-wife from remarrying.',
    imageUrl: svgCover('His Girl Friday', 'Howard Hawks · 1940', '#78350f', '#d97706', 'MOVIE'),
  },
  {
    id: 'demo-mov-5',
    kind: 'movie',
    title: 'The General',
    subtitle: '1926',
    year: 1926,
    rating: 8.1,
    genres: ['Action', 'Adventure', 'Comedy'],
    durationSeconds: 4680,
    resumePositionSeconds: 0,
    overview:
      'After being rejected by the military, a railroad engineer must single-handedly recapture his beloved locomotive after it is seized by spies.',
    imageUrl: svgCover('The General', 'Buster Keaton · 1926', '#1e3a8a', '#0284c7', 'MOVIE'),
  },
];

export const DEMO_SERIES: MediaItem[] = [
  {
    id: 'demo-ser-1',
    kind: 'series',
    title: 'Orbit Frontier',
    subtitle: '2024 · 2 Seasons',
    year: 2024,
    rating: 8.6,
    genres: ['Sci-Fi', 'Adventure'],
    overview:
      'A small survey crew charts forgotten relay stations on the outer rim, uncovering signals left behind decades earlier.',
    imageUrl: svgCover('Orbit Frontier', 'Sci-Fi Anthology', '#0f172a', '#059669', 'TV SHOW'),
  },
  {
    id: 'demo-ser-2',
    kind: 'series',
    title: 'Workshop Chronicles',
    subtitle: '2023 · 1 Season',
    year: 2023,
    rating: 8.2,
    genres: ['Documentary'],
    overview:
      'Restoring vintage audio gear, CRT monitors, and mechanical keyboards from flea-market finds back to factory spec.',
    imageUrl: svgCover('Workshop Chronicles', 'Hardware & Craft', '#312e81', '#0891b2', 'TV SHOW'),
  },
];

export const DEMO_SEASONS: Record<string, Season[]> = {
  'demo-ser-1': [
    { id: 'demo-s1', seriesId: 'demo-ser-1', name: 'Season 1', seasonNumber: 1 },
    { id: 'demo-s2', seriesId: 'demo-ser-1', name: 'Season 2', seasonNumber: 2 },
  ],
  'demo-ser-2': [
    { id: 'demo-s3', seriesId: 'demo-ser-2', name: 'Season 1', seasonNumber: 1 },
  ],
};

export const DEMO_EPISODES: Record<string, MediaItem[]> = {
  'demo-s1': [
    {
      id: 'demo-ep-1',
      kind: 'episode',
      title: 'Signal in the Static',
      subtitle: 'Orbit Frontier · S1E1',
      seriesId: 'demo-ser-1',
      seriesName: 'Orbit Frontier',
      seasonNumber: 1,
      episodeNumber: 1,
      durationSeconds: 2640,
      resumePositionSeconds: 980,
      overview: 'The crew intercepts an unscheduled beacon broadcasting from an abandoned moon.',
      imageUrl: svgCover('S1E1 · Signal', 'Orbit Frontier', '#0f172a', '#10b981', 'EPISODE'),
    },
    {
      id: 'demo-ep-2',
      kind: 'episode',
      title: 'Cold Dock',
      subtitle: 'Orbit Frontier · S1E2',
      seriesId: 'demo-ser-1',
      seriesName: 'Orbit Frontier',
      seasonNumber: 1,
      episodeNumber: 2,
      durationSeconds: 2790,
      resumePositionSeconds: 0,
      overview: 'Power cells run low as the team docks with Relay Station 9.',
      imageUrl: svgCover('S1E2 · Cold Dock', 'Orbit Frontier', '#0f172a', '#0d9488', 'EPISODE'),
    },
  ],
  'demo-s2': [
    {
      id: 'demo-ep-3',
      kind: 'episode',
      title: 'Beyond the Belt',
      subtitle: 'Orbit Frontier · S2E1',
      seriesId: 'demo-ser-1',
      seriesName: 'Orbit Frontier',
      seasonNumber: 2,
      episodeNumber: 1,
      durationSeconds: 2910,
      resumePositionSeconds: 0,
      overview: 'A new jump drive opens the uncharted outer sector.',
      imageUrl: svgCover('S2E1 · Beyond', 'Orbit Frontier', '#064e3b', '#0284c7', 'EPISODE'),
    },
  ],
  'demo-s3': [
    {
      id: 'demo-ep-4',
      kind: 'episode',
      title: 'The $5 Turntable',
      subtitle: 'Workshop Chronicles · S1E1',
      seriesId: 'demo-ser-2',
      seriesName: 'Workshop Chronicles',
      seasonNumber: 1,
      episodeNumber: 1,
      durationSeconds: 1860,
      resumePositionSeconds: 0,
      overview: 'Bringing a thrift-store direct-drive turntable back to life.',
      imageUrl: svgCover('S1E1 · Turntable', 'Workshop Chronicles', '#312e81', '#0891b2', 'EPISODE'),
    },
  ],
};

export const DEMO_ALBUMS: MediaItem[] = [
  {
    id: 'demo-alb-1',
    kind: 'album',
    title: 'Midnight Highway',
    subtitle: 'Neon Cassette · 2024',
    artist: 'Neon Cassette',
    year: 2024,
    imageUrl: svgSquare('Midnight Highway', 'Neon Cassette', '#581c87', '#db2777'),
  },
  {
    id: 'demo-alb-2',
    kind: 'album',
    title: 'Rainy Desk Sessions',
    subtitle: 'Pine & Tape · 2023',
    artist: 'Pine & Tape',
    year: 2023,
    imageUrl: svgSquare('Rainy Desk Sessions', 'Pine & Tape', '#065f46', '#0d9488'),
  },
  {
    id: 'demo-alb-3',
    kind: 'album',
    title: 'Bargain Bin Classics',
    subtitle: 'The Vinyl Collective · 2022',
    artist: 'The Vinyl Collective',
    year: 2022,
    imageUrl: svgSquare('Bargain Bin Classics', 'The Vinyl Collective', '#9a3412', '#d97706'),
  },
];

export const DEMO_TRACKS: MediaItem[] = [
  {
    id: 'demo-trk-1',
    kind: 'track',
    title: 'Overdrive Boulevard',
    subtitle: 'Neon Cassette',
    artist: 'Neon Cassette',
    album: 'Midnight Highway',
    albumId: 'demo-alb-1',
    trackNumber: 1,
    durationSeconds: 214,
    imageUrl: DEMO_ALBUMS[0].imageUrl,
  },
  {
    id: 'demo-trk-2',
    kind: 'track',
    title: 'Chrome Horizon',
    subtitle: 'Neon Cassette',
    artist: 'Neon Cassette',
    album: 'Midnight Highway',
    albumId: 'demo-alb-1',
    trackNumber: 2,
    durationSeconds: 198,
    imageUrl: DEMO_ALBUMS[0].imageUrl,
  },
  {
    id: 'demo-trk-3',
    kind: 'track',
    title: 'Warm Coffee & Vinyl',
    subtitle: 'Pine & Tape',
    artist: 'Pine & Tape',
    album: 'Rainy Desk Sessions',
    albumId: 'demo-alb-2',
    trackNumber: 1,
    durationSeconds: 176,
    imageUrl: DEMO_ALBUMS[1].imageUrl,
  },
  {
    id: 'demo-trk-4',
    kind: 'track',
    title: 'Windowpane Beats',
    subtitle: 'Pine & Tape',
    artist: 'Pine & Tape',
    album: 'Rainy Desk Sessions',
    albumId: 'demo-alb-2',
    trackNumber: 2,
    durationSeconds: 192,
    imageUrl: DEMO_ALBUMS[1].imageUrl,
  },
  {
    id: 'demo-trk-5',
    kind: 'track',
    title: 'Two-Dollar Jewel Case',
    subtitle: 'The Vinyl Collective',
    artist: 'The Vinyl Collective',
    album: 'Bargain Bin Classics',
    albumId: 'demo-alb-3',
    trackNumber: 1,
    durationSeconds: 231,
    imageUrl: DEMO_ALBUMS[2].imageUrl,
  },
  {
    id: 'demo-trk-6',
    kind: 'track',
    title: 'Lossless Sunday',
    subtitle: 'The Vinyl Collective',
    artist: 'The Vinyl Collective',
    album: 'Bargain Bin Classics',
    albumId: 'demo-alb-3',
    trackNumber: 2,
    durationSeconds: 205,
    imageUrl: DEMO_ALBUMS[2].imageUrl,
  },
];

export const DEMO_ARTISTS: MediaItem[] = [
  {
    id: 'demo-art-1',
    kind: 'artist',
    title: 'Neon Cassette',
    subtitle: 'Synthwave · 1 Album',
    imageUrl: DEMO_ALBUMS[0].imageUrl,
  },
  {
    id: 'demo-art-2',
    kind: 'artist',
    title: 'Pine & Tape',
    subtitle: 'Lo-Fi · 1 Album',
    imageUrl: DEMO_ALBUMS[1].imageUrl,
  },
  {
    id: 'demo-art-3',
    kind: 'artist',
    title: 'The Vinyl Collective',
    subtitle: 'Indie Rock · 1 Album',
    imageUrl: DEMO_ALBUMS[2].imageUrl,
  },
];

export const DEMO_PLAYLISTS: MediaItem[] = [
  {
    id: 'demo-pl-1',
    kind: 'playlist',
    title: 'Late Night Coding',
    subtitle: '4 tracks · 13 min',
    trackIds: ['demo-trk-1', 'demo-trk-3', 'demo-trk-4', 'demo-trk-2'],
    imageUrl: svgSquare('Late Night Coding', 'Curated Mix', '#0f172a', '#10b981'),
  },
  {
    id: 'demo-pl-2',
    kind: 'playlist',
    title: 'Weekend Drive',
    subtitle: '3 tracks · 10 min',
    trackIds: ['demo-trk-5', 'demo-trk-1', 'demo-trk-6'],
    imageUrl: svgSquare('Weekend Drive', 'Upbeat Mix', '#7c2d12', '#f59e0b'),
  },
];

export const DEMO_AUDIOBOOKS: MediaItem[] = [
  {
    id: 'demo-ab-1',
    kind: 'audiobook',
    title: 'The Time Machine',
    subtitle: 'H. G. Wells',
    author: 'H. G. Wells',
    artist: 'H. G. Wells',
    durationSeconds: 13800,
    resumePositionSeconds: 4200,
    overview: 'A Victorian scientist invents a machine that carries him 800,000 years into the future.',
    imageUrl: svgSquare('The Time Machine', 'H. G. Wells · LibriVox', '#1e3a8a', '#4f46e5'),
  },
  {
    id: 'demo-ab-2',
    kind: 'audiobook',
    title: 'A Study in Scarlet',
    subtitle: 'Arthur Conan Doyle',
    author: 'Arthur Conan Doyle',
    artist: 'Arthur Conan Doyle',
    durationSeconds: 16200,
    resumePositionSeconds: 0,
    overview: 'The very first Sherlock Holmes mystery, introducing Dr. John Watson in Victorian London.',
    imageUrl: svgSquare('A Study in Scarlet', 'Arthur Conan Doyle', '#7f1d1d', '#b45309'),
  },
  {
    id: 'demo-ab-3',
    kind: 'audiobook',
    title: 'Frankenstein',
    subtitle: 'Mary Shelley',
    author: 'Mary Shelley',
    artist: 'Mary Shelley',
    durationSeconds: 28800,
    resumePositionSeconds: 9100,
    overview: 'Victor Frankenstein succeeds in giving life to a being of his own creation, with tragic consequences.',
    imageUrl: svgSquare('Frankenstein', 'Mary Shelley · LibriVox', '#064e3b', '#1e293b'),
  },
];

export const DEMO_PHOTOS: MediaItem[] = [
  {
    id: 'demo-ph-1',
    kind: 'photo',
    title: 'Mountain Sunset',
    subtitle: '2025 · Sample Photo',
    year: 2025,
    imageUrl: svgSquare('Mountain Sunset', 'Demo Gallery', '#7c2d12', '#c026d3'),
    backdropUrl: svgSquare('Mountain Sunset', 'Demo Gallery', '#7c2d12', '#c026d3'),
  },
  {
    id: 'demo-ph-2',
    kind: 'photo',
    title: 'Ocean Overlook',
    subtitle: '2025 · Sample Photo',
    year: 2025,
    imageUrl: svgSquare('Ocean Overlook', 'Demo Gallery', '#0c4a6e', '#0d9488'),
    backdropUrl: svgSquare('Ocean Overlook', 'Demo Gallery', '#0c4a6e', '#0d9488'),
  },
  {
    id: 'demo-ph-3',
    kind: 'photo',
    title: 'Night Sky Trail',
    subtitle: '2024 · Sample Photo',
    year: 2024,
    imageUrl: svgSquare('Night Sky Trail', 'Demo Gallery', '#1e1b4b', '#059669'),
    backdropUrl: svgSquare('Night Sky Trail', 'Demo Gallery', '#1e1b4b', '#059669'),
  },
];
