import { useEffect, useState } from 'react';
import { ArrowLeft, ListPlus, Play, Shuffle } from 'lucide-react';
import type { MediaItem, MediaService } from '../types/media';
import { useAudioPlayer } from '../state/AudioPlayerContext';
import { formatDuration } from '../utils/format';
import { MediaCard } from './MediaCard';

type MusicSubTab = 'tracks' | 'albums' | 'artists' | 'playlists';

interface MusicViewProps {
  mediaService: MediaService;
}

export function MusicView({ mediaService }: MusicViewProps) {
  const { currentTrack, state, playQueue, addToQueue } = useAudioPlayer();
  const [subTab, setSubTab] = useState<MusicSubTab>('tracks');
  const [tracks, setTracks] = useState<MediaItem[]>([]);
  const [albums, setAlbums] = useState<MediaItem[]>([]);
  const [artists, setArtists] = useState<MediaItem[]>([]);
  const [playlists, setPlaylists] = useState<MediaItem[]>([]);

  const [selectedCollection, setSelectedCollection] = useState<{
    title: string;
    subtitle?: string;
    imageUrl?: string;
    tracks: MediaItem[];
  } | null>(null);

  useEffect(() => {
    Promise.all([
      mediaService.getTracks(),
      mediaService.getAlbums(),
      mediaService.getArtists(),
      mediaService.getPlaylists(),
    ]).then(([t, al, ar, pl]) => {
      setTracks(t);
      setAlbums(al);
      setArtists(ar);
      setPlaylists(pl);
    });
  }, [mediaService]);

  const openAlbum = async (album: MediaItem) => {
    const albumTracks = await mediaService.getAlbumTracks(album.id);
    setSelectedCollection({
      title: album.title,
      subtitle: album.subtitle,
      imageUrl: album.imageUrl,
      tracks: albumTracks,
    });
  };

  const openPlaylist = async (playlist: MediaItem) => {
    const playlistTracks = await mediaService.getPlaylistTracks(playlist.id);
    setSelectedCollection({
      title: playlist.title,
      subtitle: playlist.subtitle,
      imageUrl: playlist.imageUrl,
      tracks: playlistTracks,
    });
  };

  const playShuffled = (list: MediaItem[]) => {
    if (list.length === 0) return;
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    playQueue(copy, 0);
  };

  const renderTrackTable = (list: MediaItem[]) => (
    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 overflow-hidden">
      <div className="grid grid-cols-[2rem_1fr_auto_auto] sm:grid-cols-[2rem_1fr_1fr_auto_auto] gap-3 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800/80">
        <span>#</span>
        <span>Title</span>
        <span className="hidden sm:block">Album</span>
        <span>Time</span>
        <span className="sr-only">Actions</span>
      </div>
      <div className="divide-y divide-zinc-800/50">
        {list.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          return (
            <div
              key={track.id}
              onClick={() => playQueue(list, idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playQueue(list, idx);
                }
              }}
              className={`grid grid-cols-[2rem_1fr_auto_auto] sm:grid-cols-[2rem_1fr_1fr_auto_auto] items-center gap-3 px-4 py-3 text-sm transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-emerald-500/10 text-emerald-300'
                  : 'hover:bg-zinc-800/60 text-zinc-200'
              }`}
            >
              <span className="text-xs tabular-nums text-zinc-500">
                {isCurrent && state.isPlaying ? '▶' : idx + 1}
              </span>
              <div className="min-w-0">
                <div className="font-medium truncate">{track.title}</div>
                <div className="text-xs text-zinc-400 truncate">{track.artist}</div>
              </div>
              <div className="hidden sm:block text-xs text-zinc-400 truncate">
                {track.album ?? '—'}
              </div>
              <span className="text-xs text-zinc-400 tabular-nums">
                {formatDuration(track.durationSeconds)}
              </span>
              <button
                type="button"
                aria-label={`Add ${track.title} to queue`}
                onClick={(e) => {
                  e.stopPropagation();
                  addToQueue(track);
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 cursor-pointer"
              >
                <ListPlus className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (selectedCollection) {
    return (
      <div className="space-y-6 pb-10">
        <button
          type="button"
          onClick={() => setSelectedCollection(null)}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Music
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end gap-6 bg-gradient-to-br from-zinc-900 to-emerald-950/30 border border-zinc-800 rounded-3xl p-6">
          {selectedCollection.imageUrl && (
            <img
              src={selectedCollection.imageUrl}
              alt={selectedCollection.title}
              className="w-36 h-36 rounded-2xl object-cover shadow-xl border border-zinc-800"
            />
          )}
          <div className="space-y-3">
            <div>
              <h1 className="text-3xl font-bold text-white">{selectedCollection.title}</h1>
              {selectedCollection.subtitle && (
                <p className="text-sm text-zinc-400">{selectedCollection.subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => playQueue(selectedCollection.tracks, 0)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Play All
              </button>
              <button
                type="button"
                onClick={() => playShuffled(selectedCollection.tracks)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-sm cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Shuffle
              </button>
            </div>
          </div>
        </div>

        {renderTrackTable(selectedCollection.tracks)}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Music</h1>
          <p className="text-xs text-zinc-400">
            Stream lossless FLAC &amp; MP3 from your own library — keeps playing as you browse.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playQueue(tracks, 0)}
            disabled={tracks.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold text-xs cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Play All
          </button>
          <button
            type="button"
            onClick={() => playShuffled(tracks)}
            disabled={tracks.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-medium text-xs cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'tracks', label: `Tracks (${tracks.length})` },
            { id: 'albums', label: `Albums (${albums.length})` },
            { id: 'artists', label: `Artists (${artists.length})` },
            { id: 'playlists', label: `Playlists (${playlists.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              subTab === tab.id
                ? 'bg-emerald-500 text-zinc-950'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'tracks' && renderTrackTable(tracks)}

      {subTab === 'albums' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {albums.map((album) => (
            <MediaCard
              key={album.id}
              item={album}
              aspect="square"
              onSelect={openAlbum}
              onQuickPlay={openAlbum}
            />
          ))}
        </div>
      )}

      {subTab === 'artists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {artists.map((artist) => (
            <MediaCard
              key={artist.id}
              item={artist}
              aspect="square"
              onSelect={() => {
                const byArtist = tracks.filter(
                  (t) => t.artist?.toLowerCase() === artist.title.toLowerCase(),
                );
                if (byArtist.length > 0) playQueue(byArtist, 0);
              }}
            />
          ))}
        </div>
      )}

      {subTab === 'playlists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {playlists.map((pl) => (
            <MediaCard
              key={pl.id}
              item={pl}
              aspect="square"
              onSelect={openPlaylist}
              onQuickPlay={openPlaylist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
