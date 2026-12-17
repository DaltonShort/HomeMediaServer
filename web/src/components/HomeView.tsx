import { useEffect, useState } from 'react';
import { Play, ChevronRight } from 'lucide-react';
import type { HomeData, MediaItem, MediaService } from '../types/media';
import { MediaCard } from './MediaCard';
import type { NavTab } from './Sidebar';

interface HomeViewProps {
  mediaService: MediaService;
  onPlayVideo: (item: MediaItem) => void;
  onPlayAudio: (item: MediaItem, queue?: MediaItem[], index?: number) => void;
  onNavigate: (tab: NavTab) => void;
}

export function HomeView({
  mediaService,
  onPlayVideo,
  onPlayAudio,
  onNavigate,
}: HomeViewProps) {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    mediaService
      .getHomeData()
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaService]);

  if (loading || !data) {
    return (
      <div className="p-6 text-sm text-zinc-400">Loading your media library…</div>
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
