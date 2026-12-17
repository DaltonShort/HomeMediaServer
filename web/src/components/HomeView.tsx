import { useEffect, useState } from 'react';
import { Play, ChevronRight } from 'lucide-react';
import type { HomeData, MediaItem, MediaService } from '../types/media';
import { MediaCard } from './MediaCard';
import type { NavTab } from './Sidebar';

interface HomeViewProps {
  mediaService: MediaService;
  onPlayVideo: (item: MediaItem) => void;
  onPlayAudio: (item: MediaItem, queue?: MediaItem[], index?: number) => void;
  onOpenPhoto: (photoId: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export function HomeView({
  mediaService,
  onPlayVideo,
  onPlayAudio,
  onOpenPhoto,
  onNavigate,
}: HomeViewProps) {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    mediaService
      .getHomeData()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load library.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaService]);

  if (loading) {
    return (
      <div className="p-6 text-sm text-zinc-400">Loading your media library…</div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-8 text-center space-y-2 max-w-xl mx-auto mt-8">
        <h2 className="text-lg font-semibold text-white">Couldn&apos;t load your library</h2>
        <p className="text-sm text-zinc-400">{error ?? 'Check that your Jellyfin server is running.'}</p>
      </div>
    );
  }

  const isEmpty =
    !data.featured &&
    data.continueWatching.length === 0 &&
    data.recentMovies.length === 0 &&
    data.recentSeries.length === 0 &&
    data.recentMusic.length === 0 &&
    data.recentPhotos.length === 0 &&
    data.audiobooks.length === 0;

  if (isEmpty) {
    return (
      <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800 p-8 max-w-2xl space-y-4">
        <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
          Server Connected
        </span>
        <h1 className="text-2xl font-bold text-white">Your media library is ready</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          No items have been scanned into Jellyfin yet. Add folders for Movies, TV Shows, Music,
          Photos, or Audiobooks in Jellyfin Dashboard → Libraries and run{' '}
          <strong className="text-white">Scan All Libraries</strong>, then refresh this page.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('photos')}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs cursor-pointer"
          >
            Open Photos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-xs cursor-pointer"
          >
            Server Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-10">
      {/* Featured Hero */}
      {data.featured && (
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-emerald-950/60 border border-zinc-800 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
              Featured on your server
            </span>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              {data.featured.title}
            </h1>
            <p className="text-sm text-zinc-300 line-clamp-3">
              {data.featured.overview ?? 'Ready to stream on your home network.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onPlayVideo(data.featured!)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {data.featured.resumePositionSeconds ? 'Resume Watching' : 'Play Now'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('music')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-sm transition-colors cursor-pointer"
              >
                Open Music Player
              </button>
            </div>
          </div>
          {data.featured.imageUrl && (
            <img
              src={data.featured.imageUrl}
              alt={data.featured.title}
              className="hidden md:block w-36 rounded-2xl shadow-2xl border border-zinc-700/60 shrink-0"
            />
          )}
        </section>
      )}

      {/* Continue Watching */}
      {data.continueWatching.length > 0 && (
        <Shelf title="Continue Watching">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.continueWatching.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                onSelect={onPlayVideo}
                onQuickPlay={onPlayVideo}
              />
            ))}
          </div>
        </Shelf>
      )}

      {/* Recently Added Movies */}
      {data.recentMovies.length > 0 && (
        <Shelf
          title="Movies"
          actionLabel="See all"
          onAction={() => onNavigate('movies')}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.recentMovies.slice(0, 5).map((movie) => (
              <MediaCard
                key={movie.id}
                item={movie}
                onSelect={onPlayVideo}
                onQuickPlay={onPlayVideo}
              />
            ))}
          </div>
        </Shelf>
      )}

      {/* Music Quick Shelf */}
      {data.recentMusic.length > 0 && (
        <Shelf
          title="Jump Back Into Music"
          actionLabel="Open Music"
          onAction={() => onNavigate('music')}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {data.recentMusic.slice(0, 6).map((track, idx) => (
              <MediaCard
                key={track.id}
                item={track}
                aspect="square"
                onSelect={() => onPlayAudio(track, data.recentMusic, idx)}
                onQuickPlay={() => onPlayAudio(track, data.recentMusic, idx)}
              />
            ))}
          </div>
        </Shelf>
      )}

      {/* TV Shows */}
      {data.recentSeries.length > 0 && (
        <Shelf
          title="TV Shows"
          actionLabel="See all"
          onAction={() => onNavigate('series')}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.recentSeries.map((show) => (
              <MediaCard
                key={show.id}
                item={show}
                onSelect={() => onNavigate('series')}
              />
            ))}
          </div>
        </Shelf>
      )}

      {/* Audiobooks */}
      {data.audiobooks.length > 0 && (
        <Shelf
          title="Audiobooks"
          actionLabel="See all"
          onAction={() => onNavigate('audiobooks')}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.audiobooks.map((book) => (
              <MediaCard
                key={book.id}
                item={book}
                aspect="square"
                onSelect={() => onPlayAudio(book)}
                onQuickPlay={() => onPlayAudio(book)}
              />
            ))}
          </div>
        </Shelf>
      )}

      {/* Photos */}
      {data.recentPhotos.length > 0 && (
        <Shelf
          title="Photos"
          actionLabel="See all"
          onAction={() => onNavigate('photos')}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {data.recentPhotos.slice(0, 6).map((photo) => (
              <MediaCard
                key={photo.id}
                item={photo}
                aspect="square"
                onSelect={() => onOpenPhoto(photo.id)}
              />
            ))}
          </div>
        </Shelf>
      )}
    </div>
  );
}

function Shelf({
  title,
  actionLabel,
  onAction,
  children,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="text-xs font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 cursor-pointer"
          >
            {actionLabel}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
