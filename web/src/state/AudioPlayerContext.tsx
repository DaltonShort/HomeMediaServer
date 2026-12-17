import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import type { MediaItem, MediaService } from '../types/media';
import {
  type AudioPlayerAction,
  type AudioPlayerState,
  audioPlayerReducer,
  initialAudioPlayerState,
} from './audioPlayerStore';

interface AudioPlayerContextValue {
  state: AudioPlayerState;
  currentTrack: MediaItem | null;
  dispatch: React.Dispatch<AudioPlayerAction>;
  playTrack: (track: MediaItem) => void;
  playQueue: (tracks: MediaItem[], startIndex?: number) => void;
  addToQueue: (track: MediaItem) => void;
  seek: (seconds: number) => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function AudioPlayerProvider({
  mediaService,
  children,
}: {
  mediaService: MediaService | null;
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(audioPlayerReducer, initialAudioPlayerState);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack =
    state.currentIndex >= 0 && state.currentIndex < state.queue.length
      ? state.queue[state.currentIndex]
      : null;

  // Load new track into HTMLAudioElement when track ID changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!currentTrack || !mediaService) {
      audio.pause();
      audio.removeAttribute('src');
      return;
    }

    const src = mediaService.getAudioStreamUrl(currentTrack.id);
    audio.src = src;
    if (currentTrack.resumePositionSeconds && currentTrack.resumePositionSeconds > 0 && mediaService.mode === 'jellyfin') {
      audio.currentTime = currentTrack.resumePositionSeconds;
    }
    if (state.isPlaying) {
      audio.play().catch(() => {
        // Autoplay policy fallback — user can click play
      });
    }
  }, [currentTrack?.id, mediaService]);

  // Sync play/pause state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (state.isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [state.isPlaying, currentTrack]);

  // Sync volume & mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = state.isMuted ? 0 : state.volume;
  }, [state.volume, state.isMuted]);

  const seek = (seconds: number) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = Math.min(seconds, audio.duration);
    }
    dispatch({ type: 'SET_TIME', time: seconds });
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        state,
        currentTrack,
        dispatch,
        playTrack: (track) => dispatch({ type: 'PLAY_TRACK', track }),
        playQueue: (tracks, startIndex = 0) =>
          dispatch({ type: 'PLAY_QUEUE', tracks, startIndex }),
        addToQueue: (track) => dispatch({ type: 'ADD_TO_QUEUE', track }),
        seek,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          dispatch({ type: 'SET_TIME', time: el.currentTime });
        }}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration) && el.duration > 0) {
            dispatch({ type: 'SET_DURATION', duration: el.duration });
          }
        }}
        onEnded={() => {
          if (currentTrack && mediaService) {
            mediaService.reportProgress(currentTrack.id, 0, true).catch(() => {});
          }
          dispatch({ type: 'NEXT' });
        }}
      />
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used inside AudioPlayerProvider');
  }
  return ctx;
}
