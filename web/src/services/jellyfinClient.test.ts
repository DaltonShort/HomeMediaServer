import { describe, expect, it, vi } from 'vitest';
import { JellyfinClient, authenticateJellyfin } from './jellyfinClient';

describe('JellyfinClient', () => {
  it('authenticates against /Users/AuthenticateByName and returns AuthSession', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        AccessToken: 'tok-abc',
        ServerId: 'srv-1',
        User: { Id: 'usr-1', Name: 'Dalton' },
      }),
    });

    const session = await authenticateJellyfin(
      'http://192.168.1.50:8096/',
      'Dalton',
      'pw123',
      'dev-01',
      fetchMock as unknown as typeof fetch,
    );

    expect(session.serverUrl).toBe('http://192.168.1.50:8096');
    expect(session.userId).toBe('usr-1');
    expect(session.accessToken).toBe('tok-abc');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://192.168.1.50:8096/Users/AuthenticateByName',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: expect.stringContaining('MediaBrowser Client="HomeMediaServer"'),
        }),
      }),
    );
  });

  it('maps Jellyfin items into MediaItems and builds stream URLs', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        Items: [
          {
            Id: 'mov-1',
            Name: 'Metropolis',
            Type: 'Movie',
            ProductionYear: 1927,
            CommunityRating: 8.3,
            Genres: ['Sci-Fi'],
            RunTimeTicks: 91_800_000_000,
            UserData: { PlaybackPositionTicks: 6_000_000_000 },
            ImageTags: { Primary: 'tag123' },
          },
        ],
      }),
    });

    const client = new JellyfinClient(
      {
        mode: 'jellyfin',
        serverUrl: 'http://192.168.1.50:8096',
        serverName: 'MiniPC',
        userId: 'usr-1',
        username: 'Dalton',
        accessToken: 'tok-abc',
        deviceId: 'dev-01',
      },
      fetchMock as unknown as typeof fetch,
    );

    const movies = await client.getMovies();
    expect(movies).toHaveLength(1);
    expect(movies[0]).toMatchObject({
      id: 'mov-1',
      kind: 'movie',
      title: 'Metropolis',
      year: 1927,
      durationSeconds: 9180,
      resumePositionSeconds: 600,
    });
    expect(movies[0].imageUrl).toContain('/Items/mov-1/Images/Primary');

    expect(client.getVideoStreamUrl('mov-1')).toBe(
      'http://192.168.1.50:8096/Videos/mov-1/stream?static=true&api_key=tok-abc',
    );
    expect(client.getAudioStreamUrl('trk-1')).toContain(
      'http://192.168.1.50:8096/Audio/trk-1/universal',
    );
  });

  it('reports playback progress in Jellyfin ticks', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    const client = new JellyfinClient(
      {
        mode: 'jellyfin',
        serverUrl: 'http://192.168.1.50:8096',
        serverName: 'MiniPC',
        userId: 'usr-1',
        username: 'Dalton',
        accessToken: 'tok-abc',
        deviceId: 'dev-01',
      },
      fetchMock as unknown as typeof fetch,
    );

    await client.reportProgress('mov-1', 120, false);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://192.168.1.50:8096/Sessions/Playing/Progress',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          ItemId: 'mov-1',
          PositionTicks: 1_200_000_000,
          IsPaused: false,
        }),
      }),
    );

    await client.logout();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://192.168.1.50:8096/Sessions/Logout',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('invokes fetch without binding `this` to JellyfinClient (avoids Window Illegal invocation)', async () => {
    const strictFetch = function (this: unknown) {
      if (this instanceof JellyfinClient) {
        throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ Items: [{ Id: 'ph-1', Name: 'sample.png', Type: 'Photo' }] }),
      } as Response);
    };

    const client = new JellyfinClient(
      {
        mode: 'jellyfin',
        serverUrl: 'http://localhost:8096',
        serverName: 'TestServer',
        userId: 'usr-1',
        username: 'Dalton',
        accessToken: 'tok-abc',
        deviceId: 'dev-01',
      },
      strictFetch as unknown as typeof fetch,
    );

    const photos = await client.getPhotos();
    expect(photos).toHaveLength(1);
    expect(photos[0].title).toBe('sample.png');
    expect(photos[0].kind).toBe('photo');
  });
});
