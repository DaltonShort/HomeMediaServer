import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('HomeMediaServer App integration', () => {
  beforeEach(() => {
    localStorage.clear();
    // jsdom does not implement HTMLMediaElement.play/pause
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  it('launches Demo Mode, plays music in persistent bottom bar while switching tabs, and opens video player', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Starts on Connect screen
    expect(screen.getByText('HomeMediaServer')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /launch demo mode/i }));

    // Home dashboard loads featured movie
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Metropolis' })).toBeInTheDocument();
    });

    // Navigate to Music and start a track
    const musicButtons = screen.getAllByRole('button', { name: /^music$/i });
    await user.click(musicButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Overdrive Boulevard')).toBeInTheDocument();
    });
    await user.click(screen.getByText('Overdrive Boulevard'));

    // Persistent audio player bar appears
    const audioBar = await screen.findByRole('contentinfo', { name: /audio player/i });
    expect(audioBar).toHaveTextContent('Overdrive Boulevard');

    // Switch to Movies — audio bar persists!
    const moviesButtons = screen.getAllByRole('button', { name: /^movies$/i });
    await user.click(moviesButtons[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Movies' })).toBeInTheDocument();
    });
    expect(screen.getByRole('contentinfo', { name: /audio player/i })).toHaveTextContent(
      'Overdrive Boulevard',
    );

    // Quick-play a movie to open the video player modal
    await user.click(screen.getByRole('button', { name: /play charade/i }));
    expect(screen.getByRole('dialog', { name: /playing charade/i })).toBeInTheDocument();
  });
});
