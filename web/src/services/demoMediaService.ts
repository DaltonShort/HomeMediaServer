import type {
  HomeData,
  MediaItem,
  MediaService,
  SearchResults,
  Season,
  ServerInfo,
} from '../types/media';
import {
  DEMO_ALBUMS,
  DEMO_ARTISTS,
  DEMO_AUDIOBOOKS,
  DEMO_EPISODES,
  DEMO_MOVIES,
  DEMO_PHOTOS,
  DEMO_PLAYLISTS,
  DEMO_SEASONS,
  DEMO_SERIES,
  DEMO_TRACKS,
} from './demoData';

/**
 * Generates a gentle, playable WAV data URI (soft musical chord progression) so Demo Mode
 * audio playback actually plays, progresses, seeks, and pauses in any browser with zero network calls.
 */
function createDemoWavDataUri(seedIndex: number): string {
  const sampleRate = 8000;
  const durationSec = 12;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const chordSets = [
    [220, 261.63, 329.63], // Am
    [174.61, 220, 261.63], // F
    [196, 246.94, 293.66], // G
    [261.63, 329.63, 392], // C
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const chordIdx = (Math.floor(t / 3) + seedIndex) % chordSets.length;
    const freqs = chordSets[chordIdx];
    const env = Math.min(1, (t % 3) * 4) * Math.max(0.25, 1 - (t % 3) / 3.2);
    let sample = 0;
    for (const f of freqs) {
      sample += Math.sin(2 * Math.PI * f * t) * 0.14;
    }
    const clamped = Math.max(-1, Math.min(1, sample * env));
    view.setInt16(44 + i * 2, Math.floor(clamped * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export class DemoMediaService implements MediaService {
  readonly mode = 'demo' as const;
  private progressMap = new Map<string, number>();
  private audioCache = new Map<string, string>();

  private withProgress(item: MediaItem): MediaItem {
    const saved = this.progressMap.get(item.id);
    return saved !== undefined ? { ...item, resumePositionSeconds: saved } : item;
  }

  async getServerInfo(): Promise<ServerInfo> {
    return {
      serverName: 'HomeMediaServer (Demo Mode)',
      version: '0.1.0-demo',
      mode: 'demo',
    };
  }

  async getHomeData(): Promise<HomeData> {
    const movies = DEMO_MOVIES.map((m) => this.withProgress(m));
    const episodes = Object.values(DEMO_EPISODES)
      .flat()
      .map((e) => this.withProgress(e));
    const audiobooks = DEMO_AUDIOBOOKS.map((b) => this.withProgress(b));

    const continueWatching = [...movies, ...episodes].filter(
      (i) => (i.resumePositionSeconds ?? 0) > 0,
    );

    return {
      featured: movies[0],
      continueWatching,
      recentMovies: movies,
      recentSeries: DEMO_SERIES,
      recentMusic: DEMO_TRACKS,
      recentPhotos: DEMO_PHOTOS,
      audiobooks,
    };
  }

  async getMovies(genre?: string): Promise<MediaItem[]> {
    const list = DEMO_MOVIES.map((m) => this.withProgress(m));
    if (!genre) return list;
    return list.filter((m) => m.genres?.includes(genre));
  }

  async getSeries(genre?: string): Promise<MediaItem[]> {
    if (!genre) return DEMO_SERIES;
    return DEMO_SERIES.filter((s) => s.genres?.includes(genre));
  }

  async getSeasons(seriesId: string): Promise<Season[]> {
    return DEMO_SEASONS[seriesId] ?? [];
  }

  async getEpisodes(_seriesId: string, seasonId: string): Promise<MediaItem[]> {
    return (DEMO_EPISODES[seasonId] ?? []).map((e) => this.withProgress(e));
  }

  async getTracks(): Promise<MediaItem[]> {
    return DEMO_TRACKS;
  }

  async getAlbums(): Promise<MediaItem[]> {
    return DEMO_ALBUMS;
  }

  async getAlbumTracks(albumId: string): Promise<MediaItem[]> {
    return DEMO_TRACKS.filter((t) => t.albumId === albumId);
  }

  async getArtists(): Promise<MediaItem[]> {
    return DEMO_ARTISTS;
  }

  async getPlaylists(): Promise<MediaItem[]> {
    return DEMO_PLAYLISTS;
  }

  async getPlaylistTracks(playlistId: string): Promise<MediaItem[]> {
    const pl = DEMO_PLAYLISTS.find((p) => p.id === playlistId);
    if (!pl?.trackIds) return [];
    return pl.trackIds
      .map((id) => DEMO_TRACKS.find((t) => t.id === id))
      .filter((t): t is MediaItem => Boolean(t));
  }

  async getAudiobooks(): Promise<MediaItem[]> {
    return DEMO_AUDIOBOOKS.map((b) => this.withProgress(b));
  }

  async getPhotos(): Promise<MediaItem[]> {
    return DEMO_PHOTOS;
  }

  async search(query: string): Promise<SearchResults> {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { movies: [], series: [], tracks: [], albums: [], audiobooks: [], photos: [] };
    }
    const match = (i: MediaItem) =>
      i.title.toLowerCase().includes(q) ||
      (i.artist?.toLowerCase().includes(q) ?? false) ||
      (i.album?.toLowerCase().includes(q) ?? false) ||
      (i.author?.toLowerCase().includes(q) ?? false) ||
      (i.genres?.some((g) => g.toLowerCase().includes(q)) ?? false);

    return {
      movies: DEMO_MOVIES.filter(match),
      series: DEMO_SERIES.filter(match),
      tracks: DEMO_TRACKS.filter(match),
      albums: DEMO_ALBUMS.filter(match),
      audiobooks: DEMO_AUDIOBOOKS.filter(match),
      photos: DEMO_PHOTOS.filter(match),
    };
  }

  getVideoStreamUrl(_itemId: string): string {
    return '';
  }

  getAudioStreamUrl(itemId: string): string {
    let cached = this.audioCache.get(itemId);
    if (!cached) {
      const seed = itemId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      cached = createDemoWavDataUri(seed);
      this.audioCache.set(itemId, cached);
    }
    return cached;
  }

  async reportProgress(itemId: string, positionSeconds: number): Promise<void> {
    this.progressMap.set(itemId, Math.floor(positionSeconds));
  }

  async logout(): Promise<void> {
    // No server token in Demo Mode
  }
}
