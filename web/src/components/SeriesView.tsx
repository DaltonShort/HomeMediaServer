import { useEffect, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import type { MediaItem, MediaService, Season } from '../types/media';
import { formatDuration, formatProgressPercent } from '../utils/format';
import { MediaCard } from './MediaCard';

interface SeriesViewProps {
  mediaService: MediaService;
  onPlayEpisode: (episode: MediaItem, nextEpisode?: MediaItem) => void;
}

export function SeriesView({ mediaService, onPlayEpisode }: SeriesViewProps) {
  const [seriesList, setSeriesList] = useState<MediaItem[]>([]);
  const [selectedSeries, setSelectedSeries] = useState<MediaItem | null>(null);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [activeSeasonId, setActiveSeasonId] = useState<string>('');
  const [episodes, setEpisodes] = useState<MediaItem[]>([]);

  useEffect(() => {
    mediaService.getSeries().then(setSeriesList);
  }, [mediaService]);

  useEffect(() => {
    if (!selectedSeries) return;
    mediaService.getSeasons(selectedSeries.id).then((list) => {
      setSeasons(list);
      if (list.length > 0) {
        setActiveSeasonId(list[0].id);
      } else {
        setActiveSeasonId('');
        setEpisodes([]);
      }
    });
  }, [selectedSeries, mediaService]);

  useEffect(() => {
    if (!selectedSeries || !activeSeasonId) return;
    mediaService.getEpisodes(selectedSeries.id, activeSeasonId).then(setEpisodes);
  }, [selectedSeries, activeSeasonId, mediaService]);

  if (selectedSeries) {
    return (
      <div className="space-y-6 pb-10">
        <button
          type="button"
          onClick={() => setSelectedSeries(null)}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to TV Shows
        </button>

        <div className="flex flex-col sm:flex-row gap-6 bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6">
          {selectedSeries.imageUrl && (
            <img
              src={selectedSeries.imageUrl}
              alt={selectedSeries.title}
              className="w-36 rounded-2xl object-cover border border-zinc-800 shrink-0"
            />
          )}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white">{selectedSeries.title}</h1>
            {selectedSeries.subtitle && (
              <div className="text-xs text-zinc-400">{selectedSeries.subtitle}</div>
            )}
            <p className="text-sm text-zinc-300 max-w-2xl">
              {selectedSeries.overview ?? 'Select a season and episode to start watching.'}
            </p>
          </div>
        </div>

        {/* Season Tabs */}
        <div className="flex flex-wrap gap-2">
          {seasons.map((season) => (
            <button
              key={season.id}
              type="button"
              onClick={() => setActiveSeasonId(season.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeSeasonId === season.id
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              {season.name}
            </button>
          ))}
        </div>

        {/* Episode List */}
        <div className="space-y-3">
          {episodes.map((ep, idx) => {
            const pct = formatProgressPercent(ep.resumePositionSeconds, ep.durationSeconds);
            const nextEp = episodes[idx + 1];
            return (
              <div
                key={ep.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-900/70 hover:bg-zinc-900 border border-zinc-800/80 transition-colors"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-400">
                      E{ep.episodeNumber ?? idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-white truncate">{ep.title}</h3>
                    {ep.durationSeconds && (
                      <span className="text-xs text-zinc-500">
                        {formatDuration(ep.durationSeconds)}
                      </span>
                    )}
                  </div>
                  {ep.overview && (
                    <p className="text-xs text-zinc-400 line-clamp-2">{ep.overview}</p>
                  )}
                  {pct > 0 && (
                    <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden mt-1">
                      <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onPlayEpisode(ep, nextEp)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {pct > 0 ? 'Resume' : 'Play'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <h1 className="text-2xl font-bold tracking-tight">TV Shows</h1>
      {seriesList.length === 0 ? (
        <div className="text-sm text-zinc-400 py-12 text-center">No TV shows found yet.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {seriesList.map((show) => (
            <MediaCard key={show.id} item={show} onSelect={setSelectedSeries} />
          ))}
        </div>
      )}
    </div>
  );
}
