import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../types/media';
import {
  audioPlayerReducer,
  initialAudioPlayerState,
} from './audioPlayerStore';

const makeTrack = (id: string, title: string): MediaItem => ({
  id,
  kind: 'track',
  title,
  artist: 'Test Artist',
  durationSeconds: 180,
});

describe('audioPlayerReducer', () => {
  const t1 = makeTrack('t1', 'Track One');
  const t2 = makeTrack('t2', 'Track Two');
  const t3 = makeTrack('t3', 'Track Three');

  it('plays a single track and starts playback', () => {
    const state = audioPlayerReducer(initialAudioPlayerState, {
      type: 'PLAY_TRACK',
      track: t1,
    });
    expect(state.queue).toEqual([t1]);
    expect(state.currentIndex).toBe(0);
    expect(state.isPlaying).toBe(true);
    expect(state.currentTime).toBe(0);
  });

  it('plays a queue from a chosen start index and advances with NEXT / PREVIOUS', () => {
    let state = audioPlayerReducer(initialAudioPlayerState, {
      type: 'PLAY_QUEUE',
      tracks: [t1, t2, t3],
      startIndex: 0,
    });
    expect(state.currentIndex).toBe(0);

    state = audioPlayerReducer(state, { type: 'NEXT' });
    expect(state.currentIndex).toBe(1);
    expect(state.isPlaying).toBe(true);

    state = audioPlayerReducer(state, { type: 'PREVIOUS' });
    expect(state.currentIndex).toBe(0);
  });

  it('respects repeat modes (off, all, one) at end of queue', () => {
    let state = audioPlayerReducer(initialAudioPlayerState, {
      type: 'PLAY_QUEUE',
      tracks: [t1, t2],
      startIndex: 1,
    });

    // Repeat off: stops playing at end of queue
    state = audioPlayerReducer(state, { type: 'NEXT' });
    expect(state.currentIndex).toBe(1);
    expect(state.isPlaying).toBe(false);

    // Cycle repeat -> all: wraps to index 0
    state = audioPlayerReducer(state, { type: 'CYCLE_REPEAT' });
    expect(state.repeatMode).toBe('all');
    state = audioPlayerReducer(state, { type: 'NEXT' });
    expect(state.currentIndex).toBe(0);
    expect(state.isPlaying).toBe(true);

    // Cycle repeat -> one: stays on same track, resets time, and bumps restartNonce
    state = audioPlayerReducer(state, { type: 'CYCLE_REPEAT' });
    expect(state.repeatMode).toBe('one');
    const beforeNonce = state.restartNonce;
    state = audioPlayerReducer(state, { type: 'SET_TIME', time: 45 });
    state = audioPlayerReducer(state, { type: 'NEXT' });
    expect(state.currentIndex).toBe(0);
    expect(state.currentTime).toBe(0);
    expect(state.restartNonce).toBe(beforeNonce + 1);
  });

  it('adds and removes tracks in the queue cleanly', () => {
    let state = audioPlayerReducer(initialAudioPlayerState, {
      type: 'PLAY_QUEUE',
      tracks: [t1, t2],
      startIndex: 1,
    });

    state = audioPlayerReducer(state, { type: 'ADD_TO_QUEUE', track: t3 });
    expect(state.queue.map((t) => t.id)).toEqual(['t1', 't2', 't3']);

    // Removing an item before currentIndex adjusts currentIndex
    state = audioPlayerReducer(state, { type: 'REMOVE_FROM_QUEUE', index: 0 });
    expect(state.queue.map((t) => t.id)).toEqual(['t2', 't3']);
    expect(state.currentIndex).toBe(0);
  });

  it('toggles mute and clamps volume between 0 and 1', () => {
    let state = audioPlayerReducer(initialAudioPlayerState, {
      type: 'SET_VOLUME',
      volume: 1.5,
    });
    expect(state.volume).toBe(1);

    state = audioPlayerReducer(state, { type: 'SET_VOLUME', volume: -0.2 });
    expect(state.volume).toBe(0);

    state = audioPlayerReducer(state, { type: 'TOGGLE_MUTE' });
    expect(state.isMuted).toBe(true);
  });
});
