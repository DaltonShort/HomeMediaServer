import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import type { MediaItem, MediaService } from '../types/media';
import { useAudioPlayer } from '../state/AudioPlayerContext';
import { formatDuration, formatProgressPercent } from '../utils/format';

interface AudiobooksViewProps {
  mediaService: MediaService;
}

export function AudiobooksView({ mediaService }: AudiobooksViewProps) {
  const { playTrack } = useAudioPlayer();
  const [books, setBooks] = useState<MediaItem[]>([]);

  useEffect(() => {
    mediaService.getAudiobooks().then(setBooks);
  }, [mediaService]);

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audiobooks</h1>
        <p className="text-xs text-zinc-400">
          Listen with automatic resume inside the persistent audio player bar.
        </p>
      </div>

      {books.length === 0 ? (
        <div className="text-sm text-zinc-400 py-12 text-center">
          No audiobooks found in your library yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {books.map((book) => {
            const pct = formatProgressPercent(book.resumePositionSeconds, book.durationSeconds);
            return (
              <div
                key={book.id}
                className="flex gap-4 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
              >
                {book.imageUrl && (
                  <img
                    src={book.imageUrl}
                    alt={book.title}
                    className="w-24 h-24 rounded-xl object-cover shrink-0 border border-zinc-800"
                  />
                )}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-white truncate">{book.title}</h2>
                    <div className="text-xs text-zinc-400">
                      {book.author ?? book.subtitle} · {formatDuration(book.durationSeconds)}
                    </div>
                    {book.overview && (
                      <p className="text-xs text-zinc-400 line-clamp-2 mt-1">{book.overview}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                      {pct > 0 && (
                        <div className="space-y-1">
                          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-zinc-500">{pct}% completed</div>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => playTrack(book)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {pct > 0 ? 'Resume' : 'Listen'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
