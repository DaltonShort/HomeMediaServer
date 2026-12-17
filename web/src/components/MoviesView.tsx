import { useEffect, useMemo, useState } from 'react';
import { Clock, Play, Star, X } from 'lucide-react';
import type { MediaItem, MediaService } from '../types/media';
import { formatDuration } from '../utils/format';
import { MediaCard } from './MediaCard';

interface MoviesViewProps {
  mediaService: MediaService;
  onPlayVideo: (item: MediaItem) => void;
}

export function MoviesView({ mediaService, onPlayVideo }: MoviesViewProps) {
  const [movies, setMovies] = useState<MediaItem[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [filterText, setFilterText] = useState('');
  const [detailMovie, setDetailMovie] = useState<MediaItem | null>(null);

  useEffect(() => {
    mediaService.getMovies().then(setMovies);
  }, [mediaService]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach((m) => m.genres?.forEach((g) => set.add(g)));
    return ['All', ...Array.from(set).sort()];
  }, [movies]);

  const filtered = useMemo(() => {
    return movies.filter((m) => {
      const genreOk = selectedGenre === 'All' || (m.genres?.includes(selectedGenre) ?? false);
      const textOk =
        !filterText.trim() ||
        m.title.toLowerCase().includes(filterText.trim().toLowerCase());
      return genreOk && textOk;
    });
  }, [movies, selectedGenre, filterText]);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Movies</h1>
        <input
          type="search"
          placeholder="Filter movies…"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="w-full sm:w-64 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Genre Pills */}
      <div className="flex flex-wrap gap-2">
        {genres.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setSelectedGenre(g)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedGenre === g
                ? 'bg-emerald-500 text-zinc-950 font-semibold'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-sm text-zinc-400 py-12 text-center">
          No movies match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {filtered.map((movie) => (
            <MediaCard
              key={movie.id}
              item={movie}
              onSelect={setDetailMovie}
              onQuickPlay={onPlayVideo}
            />
          ))}
        </div>
      )}

      {/* Movie Detail Modal */}
      {detailMovie && (
        <div
          role="dialog"
          aria-label={detailMovie.title}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDetailMovie(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="p-6 flex flex-col sm:flex-row gap-6">
              {detailMovie.imageUrl && (
                <img
                  src={detailMovie.imageUrl}
                  alt={detailMovie.title}
                  className="w-40 rounded-2xl object-cover border border-zinc-800 shrink-0 self-center sm:self-start"
                />
              )}
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{detailMovie.title}</h2>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                      {detailMovie.year && <span>{detailMovie.year}</span>}
                      {detailMovie.durationSeconds && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDuration(detailMovie.durationSeconds)}
                        </span>
                      )}
                      {detailMovie.rating && (
                        <span className="flex items-center gap-1 text-amber-300">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {detailMovie.rating}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close details"
                    onClick={() => setDetailMovie(null)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {detailMovie.genres && detailMovie.genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {detailMovie.genres.map((g) => (
                      <span
                        key={g}
                        className="px-2.5 py-0.5 rounded-full bg-zinc-800 text-[11px] text-zinc-300"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {detailMovie.overview ?? 'No description available.'}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const movie = detailMovie;
                      setDetailMovie(null);
                      onPlayVideo(movie);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {detailMovie.resumePositionSeconds ? 'Resume Movie' : 'Play Movie'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
