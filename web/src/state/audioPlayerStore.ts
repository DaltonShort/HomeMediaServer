import type { MediaItem } from '../types/media';

export type RepeatMode = 'off' | 'all' | 'one';

export interface AudioPlayerState {
  queue: MediaItem[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  restartNonce: number;
}

export const initialAudioPlayerState: AudioPlayerState = {
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.85,
  isMuted: false,
  shuffle: false,
  repeatMode: 'off',
  restartNonce: 0,
};

export type AudioPlayerAction =
  | { type: 'PLAY_TRACK'; track: MediaItem }
  | { type: 'PLAY_QUEUE'; tracks: MediaItem[]; startIndex?: number }
  | { type: 'SELECT_INDEX'; index: number }
  | { type: 'ADD_TO_QUEUE'; track: MediaItem }
  | { type: 'REMOVE_FROM_QUEUE'; index: number }
  | { type: 'CLEAR_QUEUE' }
  | { type: 'TOGGLE_PLAY' }
  | { type: 'SET_PLAYING'; isPlaying: boolean }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'SET_TIME'; time: number }
  | { type: 'SET_DURATION'; duration: number }
  | { type: 'SET_VOLUME'; volume: number }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'TOGGLE_SHUFFLE' }
  | { type: 'CYCLE_REPEAT' };

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

export function audioPlayerReducer(
  state: AudioPlayerState,
  action: AudioPlayerAction,
): AudioPlayerState {
  switch (action.type) {
    case 'PLAY_TRACK':
      return {
        ...state,
        queue: [action.track],
        currentIndex: 0,
        isPlaying: true,
        currentTime: action.track.resumePositionSeconds ?? 0,
        duration: action.track.durationSeconds ?? 0,
      };

    case 'PLAY_QUEUE': {
      if (action.tracks.length === 0) return state;
      const startIndex = clamp(action.startIndex ?? 0, 0, action.tracks.length - 1);
      const track = action.tracks[startIndex];
      return {
        ...state,
        queue: [...action.tracks],
        currentIndex: startIndex,
        isPlaying: true,
        currentTime: track.resumePositionSeconds ?? 0,
        duration: track.durationSeconds ?? 0,
      };
    }

    case 'SELECT_INDEX': {
      if (action.index < 0 || action.index >= state.queue.length) return state;
      const track = state.queue[action.index];
      return {
        ...state,
        currentIndex: action.index,
        isPlaying: true,
        currentTime: 0,
        duration: track.durationSeconds ?? 0,
      };
    }

    case 'ADD_TO_QUEUE': {
      const nextQueue = [...state.queue, action.track];
      if (state.currentIndex === -1) {
        return {
          ...state,
          queue: nextQueue,
          currentIndex: 0,
          isPlaying: true,
          currentTime: 0,
          duration: action.track.durationSeconds ?? 0,
        };
      }
      return { ...state, queue: nextQueue };
    }

    case 'REMOVE_FROM_QUEUE': {
      if (action.index < 0 || action.index >= state.queue.length) return state;
      const nextQueue = state.queue.filter((_, idx) => idx !== action.index);
      if (nextQueue.length === 0) {
        return {
          ...state,
          queue: [],
          currentIndex: -1,
          isPlaying: false,
          currentTime: 0,
          duration: 0,
        };
      }
      let nextIndex = state.currentIndex;
      if (action.index < state.currentIndex) {
        nextIndex = state.currentIndex - 1;
      } else if (action.index === state.currentIndex) {
        nextIndex = Math.min(state.currentIndex, nextQueue.length - 1);
      }
      return {
        ...state,
        queue: nextQueue,
        currentIndex: nextIndex,
      };
    }

    case 'CLEAR_QUEUE':
      return {
        ...state,
        queue: [],
        currentIndex: -1,
        isPlaying: false,
        currentTime: 0,
        duration: 0,
      };

    case 'TOGGLE_PLAY':
      if (state.currentIndex === -1) return state;
      return { ...state, isPlaying: !state.isPlaying };

    case 'SET_PLAYING':
      return { ...state, isPlaying: action.isPlaying };

    case 'NEXT': {
      if (state.queue.length === 0) return state;
      if (state.repeatMode === 'one') {
        return {
          ...state,
          currentTime: 0,
          isPlaying: true,
          restartNonce: state.restartNonce + 1,
        };
      }
      if (state.shuffle && state.queue.length > 1) {
        const candidates = state.queue
          .map((_, i) => i)
          .filter((i) => i !== state.currentIndex);
        const randomIdx = candidates[Math.floor(Math.random() * candidates.length)];
        return {
          ...state,
          currentIndex: randomIdx,
          currentTime: 0,
          duration: state.queue[randomIdx].durationSeconds ?? 0,
          isPlaying: true,
        };
      }
      if (state.currentIndex + 1 < state.queue.length) {
        const nextIdx = state.currentIndex + 1;
        const sameTrack = state.queue[nextIdx].id === state.queue[state.currentIndex]?.id;
        return {
          ...state,
          currentIndex: nextIdx,
          currentTime: 0,
          duration: state.queue[nextIdx].durationSeconds ?? 0,
          isPlaying: true,
          restartNonce: sameTrack ? state.restartNonce + 1 : state.restartNonce,
        };
      }
      if (state.repeatMode === 'all') {
        const sameTrack = state.queue[0].id === state.queue[state.currentIndex]?.id;
        return {
          ...state,
          currentIndex: 0,
          currentTime: 0,
          duration: state.queue[0].durationSeconds ?? 0,
          isPlaying: true,
          restartNonce: sameTrack ? state.restartNonce + 1 : state.restartNonce,
        };
      }
      return { ...state, isPlaying: false };
    }

    case 'PREVIOUS': {
      if (state.queue.length === 0) return state;
      if (state.currentTime > 3) {
        return {
          ...state,
          currentTime: 0,
          restartNonce: state.restartNonce + 1,
        };
      }
      const prevIdx =
        state.currentIndex > 0
          ? state.currentIndex - 1
          : state.repeatMode === 'all'
            ? state.queue.length - 1
            : 0;
      const sameTrack = state.queue[prevIdx].id === state.queue[state.currentIndex]?.id;
      return {
        ...state,
        currentIndex: prevIdx,
        currentTime: 0,
        duration: state.queue[prevIdx].durationSeconds ?? 0,
        isPlaying: true,
        restartNonce: sameTrack ? state.restartNonce + 1 : state.restartNonce,
      };
    }

    case 'SET_TIME':
      return { ...state, currentTime: Math.max(0, action.time) };

    case 'SET_DURATION':
      return { ...state, duration: Math.max(0, action.duration) };

    case 'SET_VOLUME': {
      const nextVol = clamp(action.volume, 0, 1);
      return {
        ...state,
        volume: nextVol,
        isMuted: nextVol > 0 ? false : state.isMuted,
      };
    }

    case 'TOGGLE_MUTE':
      return { ...state, isMuted: !state.isMuted };

    case 'TOGGLE_SHUFFLE':
      return { ...state, shuffle: !state.shuffle };

    case 'CYCLE_REPEAT': {
      const next: RepeatMode =
        state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off';
      return { ...state, repeatMode: next };
    }

    default:
      return state;
  }
}
