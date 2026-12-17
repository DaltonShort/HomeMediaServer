import { useEffect, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import type { MediaItem, MediaService, SearchResults } from '../types/media';
import { MediaCard } from './MediaCard';

interface SearchViewProps {
  mediaService: MediaService;
  onPlayVideo: (item: MediaItem) => void;
  onPlayAudio: (item: MediaItem, queue?: MediaItem[], index?: number) => void;
  onOpenSeries: () => void;
  onOpenPhoto: (photoId: string) => void;
}

export function SearchView({
  mediaService,
  onPlayVideo,
  onPlayAudio,
  onOpenSeries,
  onOpenPhoto,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults>({
    movies: [],
    series: [],
    tracks: [],
    albums: [],
    audiobooks: [],
    photos: [],
  });

  useEffect(() => {
    let active = true;
    const handle = window.setTimeout(() => {
      mediaService.search(query).then((res) => {
        if (active) setResults(res);
      });
    }, 150);
    return () => {
      active = false;
      window.clearTimeout(handle);
    };
  }, [query, mediaService]);

  const totalCount =
    results.movies.length +
    results.series.length +
    results.tracks.length +
    results.albums.length +
    results.audiobooks.length +
    results.photos.length;

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Search</h1>
        <div className="relative max-w-xl">
          <SearchIcon className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            autoFocus
            placeholder="Search movies, TV shows, songs, albums, or audiobooks…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {!query.trim() ? (
        <p className="text-sm text-zinc-400">
          Start typing to search across your entire personal media library.
        </p>
      ) : totalCount === 0 ? (
        <p className="text-sm text-zinc-400">No results for &ldquo;{query}&rdquo;.</p>
      ) : (
        <div className="space-y-8">
          {results.movies.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold">Movies</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {results.movies.map((m) => (
                  <MediaCard key={m.id} item={m} onSelect={onPlayVideo} onQuickPlay={onPlayVideo} />
                ))}
              </div>
            </section>
          )}

          {results.series.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold">TV Shows</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {results.series.map((s) => (
                  <MediaCard key={s.id} item={s} onSelect={onOpenSeries} />
                ))}
              </div>
            </section>
          )}

          {results.tracks.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold">Tracks</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {results.tracks.map((t, idx) => (
                  <MediaCard
                    key={t.id}
                    item={t}
                    aspect="square"
                    onSelect={() => onPlayAudio(t, results.tracks, idx)}
                    onQuickPlay={() => onPlayAudio(t, results.tracks, idx)}
                  />
                ))}
              </div>
            </section>
          )}

          {results.audiobooks.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold">Audiobooks</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {results.audiobooks.map((b) => (
                  <MediaCard
                    key={b.id}
                    item={b}
                    aspect="square"
                    onSelect={() => onPlayAudio(b)}
                    onQuickPlay={() => onPlayAudio(b)}
                  />
                ))}
              </div>
            </section>
          )}

          {results.photos.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold">Photos</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {results.photos.map((p) => (
                  <MediaCard
                    key={p.id}
                    item={p}
                    aspect="square"
                    onSelect={() => onOpenPhoto(p.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
