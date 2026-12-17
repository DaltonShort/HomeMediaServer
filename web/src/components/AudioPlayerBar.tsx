import { useState } from 'react';
import {
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../state/AudioPlayerContext';
import { formatDuration } from '../utils/format';

export function AudioPlayerBar() {
  const { state, currentTrack, dispatch, seek } = useAudioPlayer();
  const [showQueue, setShowQueue] = useState(false);

  if (!currentTrack) return null;

  const effectiveDuration = state.duration > 0 ? state.duration : currentTrack.durationSeconds ?? 0;

  return (
    <>
      {/* Queue Drawer */}
      {showQueue && (
        <div className="fixed right-4 bottom-24 z-40 w-80 max-h-96 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <div className="text-sm font-semibold">Up Next ({state.queue.length})</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => dispatch({ type: 'CLEAR_QUEUE' })}
                className="text-xs text-zinc-400 hover:text-red-400 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                aria-label="Close queue"
                onClick={() => setShowQueue(false)}
                className="text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="overflow-y-auto divide-y divide-zinc-800/60">
            {state.queue.map((track, idx) => {
              const active = idx === state.currentIndex;
              return (
                <div
                  key={`${track.id}-${idx}`}
                  className={`flex items-center gap-3 px-3 py-2.5 text-xs ${
                    active ? 'bg-emerald-500/10 text-emerald-300' : 'hover:bg-zinc-800/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'SELECT_INDEX', index: idx })}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="font-medium truncate">{track.title}</div>
                    <div className="text-zinc-400 truncate">
                      {track.artist ?? track.author ?? track.subtitle}
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${track.title} from queue`}
                    onClick={() => dispatch({ type: 'REMOVE_FROM_QUEUE', index: idx })}
                    className="text-zinc-500 hover:text-red-400 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Persistent Spotify-style Bottom Audio Bar */}
      <footer
        aria-label="Audio player"
        className="fixed bottom-14 md:bottom-0 inset-x-0 z-30 h-20 bg-zinc-950/95 backdrop-blur border-t border-zinc-800 px-4 flex items-center justify-between gap-4"
      >
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 w-1/4">
          {currentTrack.imageUrl && (
            <img
              src={currentTrack.imageUrl}
              alt={currentTrack.title}
              className="w-12 h-12 rounded-lg object-cover shrink-0 border border-zinc-800"
            />
          )}
          <div className="min-w-0">
            <div className="text-sm font-semibold text-zinc-100 truncate">
              {currentTrack.title}
            </div>
            <div className="text-xs text-zinc-400 truncate">
              {currentTrack.artist ?? currentTrack.author ?? currentTrack.subtitle}
            </div>
          </div>
        </div>

        {/* Transport & Scrubber */}
        <div className="flex flex-col items-center gap-1.5 flex-1 max-w-xl">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Toggle shuffle"
              onClick={() => dispatch({ type: 'TOGGLE_SHUFFLE' })}
              className={`cursor-pointer transition-colors ${
                state.shuffle ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => dispatch({ type: 'PREVIOUS' })}
              className="text-zinc-300 hover:text-white cursor-pointer"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>
            <button
              type="button"
              aria-label={state.isPlaying ? 'Pause' : 'Play'}
              onClick={() => dispatch({ type: 'TOGGLE_PLAY' })}
              className="w-9 h-9 rounded-full bg-white hover:bg-emerald-400 text-zinc-950 flex items-center justify-center transition-colors cursor-pointer"
            >
              {state.isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => dispatch({ type: 'NEXT' })}
              className="text-zinc-300 hover:text-white cursor-pointer"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>
            <button
              type="button"
              aria-label="Cycle repeat mode"
              onClick={() => dispatch({ type: 'CYCLE_REPEAT' })}
              className={`cursor-pointer transition-colors ${
                state.repeatMode !== 'off' ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {state.repeatMode === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="w-full flex items-center gap-2 text-[11px] text-zinc-400">
            <span className="w-10 text-right tabular-nums">
              {formatDuration(state.currentTime)}
            </span>
            <input
              type="range"
              aria-label="Seek audio"
              min={0}
              max={effectiveDuration || 100}
              step={1}
              value={Math.min(state.currentTime, effectiveDuration || 100)}
              onChange={(e) => seek(Number(e.target.value))}
              className="flex-1 accent-emerald-400 h-1 cursor-pointer"
            />
            <span className="w-10 tabular-nums">{formatDuration(effectiveDuration)}</span>
          </div>
        </div>

        {/* Volume & Queue */}
        <div className="hidden sm:flex items-center justify-end gap-3 w-1/4">
          <button
            type="button"
            aria-label="Toggle queue"
            onClick={() => setShowQueue((v) => !v)}
            className={`cursor-pointer ${
              showQueue ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <ListMusic className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={state.isMuted ? 'Unmute' : 'Mute'}
            onClick={() => dispatch({ type: 'TOGGLE_MUTE' })}
            className="text-zinc-400 hover:text-zinc-100 cursor-pointer"
          >
            {state.isMuted || state.volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            aria-label="Volume"
            min={0}
            max={1}
            step={0.05}
            value={state.isMuted ? 0 : state.volume}
            onChange={(e) =>
              dispatch({ type: 'SET_VOLUME', volume: Number(e.target.value) })
            }
            className="w-24 accent-emerald-400 h-1 cursor-pointer"
          />
        </div>
      </footer>
    </>
  );
}
