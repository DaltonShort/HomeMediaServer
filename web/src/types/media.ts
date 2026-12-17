export type MediaKind =
  | 'movie'
  | 'series'
  | 'episode'
  | 'track'
  | 'album'
  | 'artist'
  | 'playlist'
  | 'audiobook'
  | 'photo';

export interface MediaItem {
  id: string;
  kind: MediaKind;
  title: string;
  subtitle?: string;
  overview?: string;
  year?: number;
  rating?: number;
  genres?: string[];
  durationSeconds?: number;
  resumePositionSeconds?: number;
  imageUrl?: string;
  backdropUrl?: string;
  // Series / Episode metadata
  seriesId?: string;
  seriesName?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  // Music / Audiobook metadata
  artist?: string;
  album?: string;
  albumId?: string;
  trackNumber?: number;
  author?: string;
  trackIds?: string[];
}

export interface Season {
  id: string;
  seriesId: string;
  name: string;
  seasonNumber: number;
}

export interface HomeData {
  featured?: MediaItem;
  continueWatching: MediaItem[];
  recentMovies: MediaItem[];
  recentSeries: MediaItem[];
  recentMusic: MediaItem[];
  recentPhotos: MediaItem[];
  audiobooks: MediaItem[];
}

export interface SearchResults {
  movies: MediaItem[];
  series: MediaItem[];
  tracks: MediaItem[];
  albums: MediaItem[];
  audiobooks: MediaItem[];
  photos: MediaItem[];
}

export interface ServerInfo {
  serverName: string;
  version: string;
  mode: 'demo' | 'jellyfin';
  serverUrl?: string;
}

export interface AuthSession {
  mode: 'demo' | 'jellyfin';
  serverUrl: string;
  serverName: string;
  userId: string;
  username: string;
  accessToken: string;
  deviceId: string;
}

export interface MediaService {
  readonly mode: 'demo' | 'jellyfin';
  getServerInfo(): Promise<ServerInfo>;
  getHomeData(): Promise<HomeData>;
  getMovies(genre?: string): Promise<MediaItem[]>;
  getSeries(genre?: string): Promise<MediaItem[]>;
  getSeasons(seriesId: string): Promise<Season[]>;
  getEpisodes(seriesId: string, seasonId: string): Promise<MediaItem[]>;
  getTracks(): Promise<MediaItem[]>;
  getAlbums(): Promise<MediaItem[]>;
  getAlbumTracks(albumId: string): Promise<MediaItem[]>;
  getArtists(): Promise<MediaItem[]>;
  getPlaylists(): Promise<MediaItem[]>;
  getPlaylistTracks(playlistId: string): Promise<MediaItem[]>;
  getAudiobooks(): Promise<MediaItem[]>;
  getPhotos(): Promise<MediaItem[]>;
  search(query: string): Promise<SearchResults>;
  getVideoStreamUrl(itemId: string): string;
  getAudioStreamUrl(itemId: string): string;
  reportProgress(itemId: string, positionSeconds: number, isPaused: boolean): Promise<void>;
  logout(): Promise<void>;
}
