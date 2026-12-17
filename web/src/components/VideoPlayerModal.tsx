import { useEffect, useRef, useState } from 'react';
import {
  FastForward,
  Maximize,
  Pause,
  Play,
  Rewind,
  SkipForward,
  X,
} from 'lucide-react';
import type { MediaItem, MediaService } from '../types/media';
import { formatDuration } from '../utils/format';

interface VideoPlayerModalProps {
  item: MediaItem;
  mediaService: MediaService;
  nextEpisode?: MediaItem;
  onPlayNext?: (episode: MediaItem) => void;
  onClose: () => void;
}

export function VideoPlayerModal({
  item,
  mediaService,
  nextEpisode,
  onPlayNext,
  onClose,
}: VideoPlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const resumeAppliedRef = useRef(false);
  const isDemo = mediaService.mode === 'demo';
  const streamUrl = isDemo ? '' : mediaService.getVideoStreamUrl(item.id);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(item.resumePositionSeconds ?? 0);
  const [duration, setDuration] = useState(item.durationSeconds ?? 1800);

  // Reset playback state when switching to Next Episode while preserving fullscreen container
  useEffect(() => {
    resumeAppliedRef.current = false;
    setIsPlaying(true);
    setCurrentTime(item.resumePositionSeconds ?? 0);
    setDuration(item.durationSeconds ?? 1800);
  }, [item.id, item.resumePositionSeconds, item.durationSeconds]);

  // Demo mode simulated playback timer
  useEffect(() => {
    if (!isDemo || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isDemo, isPlaying, duration]);

  // Save progress on close
  const handleClose = () => {
    mediaService.reportProgress(item.id, currentTime, true).catch(() => {});
    onClose();
  };

  const skip = (delta: number) => {
    const next = Math.max(0, Math.min(duration, currentTime + delta));
    setCurrentTime(next);
    if (videoRef.current) {
      videoRef.current.currentTime = next;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label={`Playing ${item.title}`}
      className="fixed inset-0 z-50 bg-black flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-b from-black/90 to-transparent z-10">
        <div>
          <h2 className="text-base font-semibold text-white">{item.title}</h2>
          {item.subtitle && <p className="text-xs text-zinc-400">{item.subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          {nextEpisode && onPlayNext && (
            <button
              type="button"
              onClick={() => {
                mediaService.reportProgress(item.id, currentTime, true).catch(() => {});
                onPlayNext(nextEpisode);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Next: {nextEpisode.title}
            </button>
          )}
          <button
            type="button"
            aria-label="Close video player"
            onClick={handleClose}
            className="p-2 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Video Stage */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {isDemo ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40 p-8 text-center space-y-4">
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-36 rounded-xl shadow-2xl border border-zinc-800"
              />
            )}
            <div className="space-y-1 max-w-md">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                DEMO VIDEO PREVIEW
              </span>
              <h3 className="text-xl font-bold text-white">{item.title}</h3>
              <p className="text-sm text-zinc-400">
                Connect your Windows Jellyfin server to stream real MKV/MP4 video files here.
                Playback controls and resume progress are fully active in Demo Mode.
              </p>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={streamUrl}
            autoPlay
            controls
            onLoadedMetadata={(e) => {
              const el = e.currentTarget;
              if (Number.isFinite(el.duration) && el.duration > 0) {
                setDuration(el.duration);
              }
              if (item.resumePositionSeconds && item.resumePositionSeconds > 5) {
                el.currentTime = item.resumePositionSeconds;
              }
              resumeAppliedRef.current = true;
            }}
            onTimeUpdate={(e) => {
              if (!resumeAppliedRef.current) return;
              setCurrentTime(e.currentTarget.currentTime);
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full max-h-[82vh] bg-black"
          />
        )}
      </div>

      {/* Custom Controls Bar (always visible in Demo Mode, helpful quick bar otherwise) */}
      {isDemo && (
        <div className="px-6 py-4 bg-zinc-950/95 border-t border-zinc-800 space-y-3">
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span className="w-12 text-right tabular-nums">{formatDuration(currentTime)}</span>
            <input
              type="range"
              aria-label="Seek video"
              min={0}
              max={duration}
              value={currentTime}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              className="flex-1 accent-emerald-400 cursor-pointer"
            />
            <span className="w-12 tabular-nums">{formatDuration(duration)}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Rewind 10 seconds"
                onClick={() => skip(-10)}
                className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
              >
                <Rewind className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                onClick={() => setIsPlaying((p) => !p)}
                className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                aria-label="Forward 10 seconds"
                onClick={() => skip(10)}
                className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
              >
                <FastForward className="w-5 h-5" />
              </button>
            </div>
            <button
              type="button"
              aria-label="Toggle fullscreen"
              onClick={toggleFullscreen}
              className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <Maximize className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
