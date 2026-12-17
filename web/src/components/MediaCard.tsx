import { Play, Star } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { formatProgressPercent } from '../utils/format';

interface MediaCardProps {
  item: MediaItem;
  aspect?: 'poster' | 'square';
  onSelect: (item: MediaItem) => void;
  onQuickPlay?: (item: MediaItem) => void;
}

export function MediaCard({
  item,
  aspect = 'poster',
  onSelect,
  onQuickPlay,
}: MediaCardProps) {
  const progress = formatProgressPercent(item.resumePositionSeconds, item.durationSeconds);

  return (
    <div
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className="group text-left rounded-2xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800/70 hover:border-zinc-700 overflow-hidden transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
    >
      <div
        className={`relative overflow-hidden bg-zinc-900 ${
          aspect === 'poster' ? 'aspect-[2/3]' : 'aspect-square'
        }`}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 p-4 text-center text-sm font-semibold text-zinc-400">
            {item.title}
          </div>
        )}

        {item.rating !== undefined && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-950/80 backdrop-blur text-[11px] font-semibold text-amber-300">
            <Star className="w-3 h-3 fill-current" />
            {item.rating}
          </div>
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
          <button
            type="button"
            aria-label={`Play ${item.title}`}
            onClick={(e) => {
              e.stopPropagation();
              if (onQuickPlay) {
                onQuickPlay(item);
              } else {
                onSelect(item);
              }
            }}
            className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-lg cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </button>
        </div>

        {progress > 0 && (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-zinc-800">
            <div
              className="h-full bg-emerald-400"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      <div className="p-3 space-y-0.5">
        <div className="text-sm font-semibold text-zinc-100 truncate">{item.title}</div>
        {item.subtitle && (
          <div className="text-xs text-zinc-400 truncate">{item.subtitle}</div>
        )}
      </div>
    </div>
  );
}
