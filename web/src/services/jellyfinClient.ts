import type {
  AuthSession,
  HomeData,
  MediaItem,
  MediaKind,
  MediaService,
  SearchResults,
  Season,
  ServerInfo,
} from '../types/media';
import {
  buildJellyfinAuthHeader,
  normalizeServerUrl,
  secondsToTicks,
  ticksToSeconds,
} from '../utils/format';

interface JellyfinRawItem {
  Id: string;
  Name: string;
  Type: string;
  MediaType?: string;
  IsFolder?: boolean;
  CollectionType?: string;
  DateCreated?: string;
  Overview?: string;
  ProductionYear?: number;
  CommunityRating?: number;
  Genres?: string[];
  RunTimeTicks?: number;
  UserData?: {
    PlaybackPositionTicks?: number;
  };
  ImageTags?: {
    Primary?: string;
  };
  BackdropImageTags?: string[];
  SeriesId?: string;
  SeriesName?: string;
  ParentIndexNumber?: number;
  IndexNumber?: number;
  Artists?: string[];
  AlbumArtist?: string;
  Album?: string;
  AlbumId?: string;
}

function mapJellyfinType(type: string): MediaKind {
  switch (type) {
    case 'Movie':
      return 'movie';
    case 'Series':
      return 'series';
    case 'Episode':
      return 'episode';
    case 'Audio':
      return 'track';
    case 'MusicAlbum':
      return 'album';
    case 'MusicArtist':
      return 'artist';
    case 'Playlist':
      return 'playlist';
    case 'AudioBook':
    case 'Book':
      return 'audiobook';
    case 'Photo':
      return 'photo';
    default:
      return 'movie';
  }
}

export async function authenticateJellyfin(
  rawServerUrl: string,
  username: string,
  password: string,
  deviceId: string,
  fetchFn: typeof fetch = fetch,
): Promise<AuthSession> {
  const serverUrl = normalizeServerUrl(rawServerUrl);
  if (!serverUrl) {
    throw new Error('Please enter a valid Jellyfin server URL (e.g., http://192.168.1.50:8096).');
  }

  const authHeader = buildJellyfinAuthHeader(deviceId);
  const response = await fetchFn(`${serverUrl}/Users/AuthenticateByName`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader,
      'X-Emby-Authorization': authHeader,
    },
    body: JSON.stringify({ Username: username, Pw: password }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const text = (await response.text()).trim();
      if (text) detail = ` — ${text.slice(0, 140)}`;
    } catch {
      // Ignore body read failures
    }
    throw new Error(
      `Jellyfin sign-in failed (${response.status}${detail}). Check your URL, username, and password.`,
    );
  }

  const data = (await response.json()) as {
    AccessToken: string;
    User: { Id: string; Name: string };
  };

  let serverName = 'Jellyfin Server';
  try {
    const infoRes = await fetchFn(`${serverUrl}/System/Info/Public`);
    if (infoRes.ok) {
      const info = (await infoRes.json()) as { ServerName?: string };
      if (info.ServerName) serverName = info.ServerName;
    }
  } catch {
    // Optional metadata fetch
  }

  return {
    mode: 'jellyfin',
    serverUrl,
    serverName,
    userId: data.User.Id,
    username: data.User.Name,
    accessToken: data.AccessToken,
    deviceId,
  };
}

class JellyfinApiError extends Error {
  status: number;
  constructor(status: number, path: string) {
    super(`Jellyfin API error ${status} on ${path}`);
    this.status = status;
  }
}

export class JellyfinClient implements MediaService {
  readonly mode = 'jellyfin' as const;
  private readonly session: AuthSession;
  private readonly fetchFn: typeof fetch;

  constructor(session: AuthSession, fetchFn: typeof fetch = (...args) => globalThis.fetch(...args)) {
    this.session = session;
    this.fetchFn = (...args) => fetchFn(...args);
  }

  private headers(): Record<string, string> {
    const authHeader = buildJellyfinAuthHeader(
      this.session.deviceId,
      this.session.accessToken,
    );
    return {
      'Content-Type': 'application/json',
      Authorization: authHeader,
      'X-Emby-Authorization': authHeader,
    };
  }

  private async getJson<T>(path: string): Promise<T> {
    const res = await this.fetchFn(`${this.session.serverUrl}${path}`, {
      headers: this.headers(),
    });
    if (!res.ok) {
      throw new JellyfinApiError(res.status, path);
    }
    return (await res.json()) as T;
  }

  private imageUrl(
    itemId: string,
    tag?: string,
    type: 'Primary' | 'Backdrop' = 'Primary',
    maxWidth = 480,
    allowWithoutTag = false,
  ): string | undefined {
    if (!tag && !allowWithoutTag) return undefined;
    const tagParam = tag ? `&tag=${encodeURIComponent(tag)}` : '';
    return `${this.session.serverUrl}/Items/${itemId}/Images/${type}?maxWidth=${maxWidth}&quality=90&api_key=${encodeURIComponent(this.session.accessToken)}${tagParam}`;
  }

  private async getItems(path: string): Promise<MediaItem[]> {
    const res = await this.getJson<{ Items?: JellyfinRawItem[] }>(path);
    return (res.Items ?? []).map((i) => this.mapItem(i));
  }

  private mapItem(raw: JellyfinRawItem): MediaItem {
    const kind = mapJellyfinType(raw.Type);
    const artist = raw.Artists?.[0] ?? raw.AlbumArtist;
    const isPhoto = kind === 'photo';
    return {
      id: raw.Id,
      kind,
      title: raw.Name,
      subtitle:
        kind === 'episode' && raw.SeriesName
          ? `${raw.SeriesName} · S${raw.ParentIndexNumber ?? 1}E${raw.IndexNumber ?? 1}`
          : artist ?? (raw.ProductionYear ? String(raw.ProductionYear) : undefined),
      overview: raw.Overview,
      year: raw.ProductionYear,
      rating: raw.CommunityRating ? Math.round(raw.CommunityRating * 10) / 10 : undefined,
      genres: raw.Genres,
      durationSeconds: ticksToSeconds(raw.RunTimeTicks),
      resumePositionSeconds: ticksToSeconds(raw.UserData?.PlaybackPositionTicks),
      imageUrl: this.imageUrl(raw.Id, raw.ImageTags?.Primary, 'Primary', isPhoto ? 640 : 480, isPhoto),
      backdropUrl: isPhoto
        ? this.imageUrl(raw.Id, raw.ImageTags?.Primary, 'Primary', 1920, true)
        : this.imageUrl(raw.Id, raw.BackdropImageTags?.[0], 'Backdrop', 1280),
      seriesId: raw.SeriesId,
      seriesName: raw.SeriesName,
      seasonNumber: raw.ParentIndexNumber,
      episodeNumber: raw.IndexNumber,
      artist,
      album: raw.Album,
      albumId: raw.AlbumId,
      trackNumber: raw.IndexNumber,
      author: artist,
    };
  }

  async getServerInfo(): Promise<ServerInfo> {
    try {
      const info = await this.getJson<{ ServerName?: string; Version?: string }>('/System/Info/Public');
      return {
        serverName: info.ServerName ?? this.session.serverName,
        version: info.Version ?? 'Unknown',
        mode: 'jellyfin',
        serverUrl: this.session.serverUrl,
      };
    } catch {
      return {
        serverName: this.session.serverName,
        version: 'Connected',
        mode: 'jellyfin',
        serverUrl: this.session.serverUrl,
      };
    }
  }

  async getHomeData(): Promise<HomeData> {
    const uid = this.session.userId;
    const settled = await Promise.allSettled([
      this.getItems(`/Users/${uid}/Items/Resume?Limit=10&Fields=Overview,Genres`),
      this.getItems(
        `/Users/${uid}/Items?IncludeItemTypes=Movie&Recursive=true&SortBy=DateCreated&SortOrder=Descending&Limit=12&Fields=Overview,Genres`,
      ),
      this.getItems(
        `/Users/${uid}/Items?IncludeItemTypes=Series&Recursive=true&SortBy=DateCreated&SortOrder=Descending&Limit=12&Fields=Overview,Genres`,
      ),
      this.getItems(
        `/Users/${uid}/Items?IncludeItemTypes=Audio&Recursive=true&SortBy=DatePlayed,DateCreated&SortOrder=Descending&Limit=12`,
      ),
      this.getPhotos(12),
      this.getItems(
        `/Users/${uid}/Items?IncludeItemTypes=AudioBook&Recursive=true&Limit=8`,
      ),
    ]);

    for (const result of settled) {
      if (
        result.status === 'rejected' &&
        result.reason instanceof JellyfinApiError &&
        (result.reason.status === 401 || result.reason.status === 403)
      ) {
        throw result.reason;
      }
    }

    const firstRejected = settled.find(
      (r): r is PromiseRejectedResult => r.status === 'rejected',
    );
    if (firstRejected && settled.every((r) => r.status === 'rejected')) {
      throw firstRejected.reason;
    }

    const unwrap = (r: PromiseSettledResult<MediaItem[]>): MediaItem[] =>
      r.status === 'fulfilled' ? r.value : [];

    const [continueWatching, recentMovies, recentSeries, recentMusic, recentPhotos, audiobooks] =
      settled.map(unwrap);

    return {
      featured: recentMovies[0] ?? recentSeries[0],
      continueWatching,
      recentMovies,
      recentSeries,
      recentMusic,
      recentPhotos,
      audiobooks,
    };
  }

  async getMovies(genre?: string): Promise<MediaItem[]> {
    const genreParam = genre ? `&Genres=${encodeURIComponent(genre)}` : '';
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Users/${this.session.userId}/Items?IncludeItemTypes=Movie&Recursive=true&SortBy=SortName&Fields=Overview,Genres${genreParam}`,
    );
    return data.Items.map((i) => this.mapItem(i));
  }

  async getSeries(genre?: string): Promise<MediaItem[]> {
    const genreParam = genre ? `&Genres=${encodeURIComponent(genre)}` : '';
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Users/${this.session.userId}/Items?IncludeItemTypes=Series&Recursive=true&SortBy=SortName&Fields=Overview,Genres${genreParam}`,
    );
    return data.Items.map((i) => this.mapItem(i));
  }

  async getSeasons(seriesId: string): Promise<Season[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Shows/${seriesId}/Seasons?UserId=${this.session.userId}`,
    );
    return data.Items.map((s) => ({
      id: s.Id,
      seriesId,
      name: s.Name,
      seasonNumber: s.IndexNumber ?? 1,
    }));
  }

  async getEpisodes(seriesId: string, seasonId: string): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Shows/${seriesId}/Episodes?SeasonId=${seasonId}&UserId=${this.session.userId}&Fields=Overview`,
    );
    return data.Items.map((e) => this.mapItem(e));
  }

  async getTracks(): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Users/${this.session.userId}/Items?IncludeItemTypes=Audio&Recursive=true&SortBy=SortName`,
    );
    return data.Items.map((t) => this.mapItem(t));
  }

  async getAlbums(): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Users/${this.session.userId}/Items?IncludeItemTypes=MusicAlbum&Recursive=true&SortBy=SortName`,
    );
    return data.Items.map((a) => this.mapItem(a));
  }

  async getAlbumTracks(albumId: string): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Users/${this.session.userId}/Items?ParentId=${albumId}&IncludeItemTypes=Audio&SortBy=IndexNumber`,
    );
    return data.Items.map((t) => this.mapItem(t));
  }

  async getArtists(): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Artists/AlbumArtists?UserId=${this.session.userId}`,
    );
    return data.Items.map((a) => ({ ...this.mapItem(a), kind: 'artist' }));
  }

  async getPlaylists(): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Users/${this.session.userId}/Items?IncludeItemTypes=Playlist&Recursive=true`,
    );
    return data.Items.map((p) => this.mapItem(p));
  }

  async getPlaylistTracks(playlistId: string): Promise<MediaItem[]> {
    const data = await this.getJson<{ Items: JellyfinRawItem[] }>(
      `/Playlists/${playlistId}/Items?UserId=${this.session.userId}`,
    );
    return data.Items.map((t) => this.mapItem(t));
  }

  async getAudiobooks(): Promise<MediaItem[]> {
    return this.getItems(
      `/Users/${this.session.userId}/Items?IncludeItemTypes=AudioBook&Recursive=true&SortBy=SortName&Fields=Overview`,
    );
  }

  async getPhotos(limit?: number): Promise<MediaItem[]> {
    const uid = this.session.userId;
    const limitParam = limit ? `&Limit=${limit}` : '';
    const direct = await this.getItems(
      `/Users/${uid}/Items?IncludeItemTypes=Photo&Recursive=true&SortBy=DateCreated,SortName&SortOrder=Descending&Fields=Overview${limitParam}`,
    );
    if (direct.length > 0) {
      return direct;
    }

    // Fallback: query Photos / Home Videos & Photos library views directly via ParentId,
    // since some Jellyfin setups only return photos when scoped to their library view.
    const viewsRes = await this.getJson<{ Items?: JellyfinRawItem[] }>(`/Users/${uid}/Views`);
    const photoViews = (viewsRes.Items ?? []).filter((v) => {
      const col = v.CollectionType?.toLowerCase() ?? '';
      const name = v.Name.toLowerCase();
      return col === 'homevideos' || col === 'photos' || name.includes('photo');
    });
    if (photoViews.length === 0) {
      return [];
    }

    const byId = new Map<string, { item: MediaItem; dateCreated: number }>();
    for (const view of photoViews) {
      const res = await this.getJson<{ Items?: JellyfinRawItem[] }>(
        `/Users/${uid}/Items?ParentId=${encodeURIComponent(view.Id)}&Recursive=true&ExcludeItemTypes=Folder,PhotoAlbum,Video&SortBy=DateCreated,SortName&SortOrder=Descending&Fields=DateCreated,Overview`,
      );
      for (const raw of res.Items ?? []) {
        if (raw.IsFolder || raw.Type === 'Folder' || raw.Type === 'PhotoAlbum') continue;
        if (raw.Type === 'Photo' || raw.MediaType === 'Photo' || (!raw.MediaType && raw.Type !== 'Video')) {
          const ts = raw.DateCreated ? Date.parse(raw.DateCreated) || 0 : 0;
          byId.set(raw.Id, { item: this.mapItem({ ...raw, Type: 'Photo' }), dateCreated: ts });
        }
      }
    }
    const items = Array.from(byId.values())
      .sort((a, b) => b.dateCreated - a.dateCreated)
      .map((entry) => entry.item);
    return limit ? items.slice(0, limit) : items;
  }

  async search(query: string): Promise<SearchResults> {
    const q = query.trim();
    if (!q) {
      return { movies: [], series: [], tracks: [], albums: [], audiobooks: [], photos: [] };
    }
    const mapped = await this.getItems(
      `/Users/${this.session.userId}/Items?Recursive=true&SearchTerm=${encodeURIComponent(q)}&IncludeItemTypes=Movie,Series,Audio,MusicAlbum,AudioBook,Photo&Limit=50&Fields=Overview,Genres`,
    );
    return {
      movies: mapped.filter((i) => i.kind === 'movie'),
      series: mapped.filter((i) => i.kind === 'series'),
      tracks: mapped.filter((i) => i.kind === 'track'),
      albums: mapped.filter((i) => i.kind === 'album'),
      audiobooks: mapped.filter((i) => i.kind === 'audiobook'),
      photos: mapped.filter((i) => i.kind === 'photo'),
    };
  }

  getVideoStreamUrl(itemId: string): string {
    return `${this.session.serverUrl}/Videos/${itemId}/stream?static=true&api_key=${encodeURIComponent(this.session.accessToken)}`;
  }

  getAudioStreamUrl(itemId: string): string {
    const params = new URLSearchParams({
      UserId: this.session.userId,
      DeviceId: this.session.deviceId,
      api_key: this.session.accessToken,
      Container: 'opus,webm|opus,mp3,aac,m4a|aac,m4b|aac,flac,webma,webm|webma,wav,ogg',
      AudioCodec: 'aac',
      TranscodingContainer: 'ts',
      TranscodingProtocol: 'hls',
    });
    return `${this.session.serverUrl}/Audio/${itemId}/universal?${params.toString()}`;
  }

  async reportProgress(itemId: string, positionSeconds: number, isPaused: boolean): Promise<void> {
    await this.fetchFn(`${this.session.serverUrl}/Sessions/Playing/Progress`, {
      method: 'POST',
      headers: this.headers(),
      keepalive: true,
      body: JSON.stringify({
        ItemId: itemId,
        PositionTicks: secondsToTicks(positionSeconds),
        IsPaused: isPaused,
      }),
    });
  }

  async logout(): Promise<void> {
    await this.fetchFn(`${this.session.serverUrl}/Sessions/Logout`, {
      method: 'POST',
      headers: this.headers(),
    });
  }
}
