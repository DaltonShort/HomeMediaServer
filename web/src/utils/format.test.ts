import { describe, expect, it } from 'vitest';
import {
  buildJellyfinAuthHeader,
  formatDuration,
  formatProgressPercent,
  normalizeServerUrl,
  secondsToTicks,
  ticksToSeconds,
} from './format';

describe('format utilities', () => {
  it('formats durations into mm:ss or h:mm:ss', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
    expect(formatDuration(undefined)).toBe('--:--');
    expect(formatDuration(-10)).toBe('0:00');
  });

  it('converts between Jellyfin ticks (10,000,000 per sec) and seconds', () => {
    expect(ticksToSeconds(10_000_000)).toBe(1);
    expect(ticksToSeconds(1_250_000_000)).toBe(125);
    expect(ticksToSeconds(undefined)).toBe(0);
    expect(secondsToTicks(42)).toBe(420_000_000);
  });

  it('normalizes user-entered server URLs cleanly', () => {
    expect(normalizeServerUrl('http://192.168.1.50:8096/')).toBe('http://192.168.1.50:8096');
    expect(normalizeServerUrl('  192.168.1.50:8096  ')).toBe('http://192.168.1.50:8096');
    expect(normalizeServerUrl('https://media.example.local///')).toBe('https://media.example.local');
    expect(normalizeServerUrl('')).toBe('');
  });

  it('builds valid Jellyfin MediaBrowser authorization headers', () => {
    const withoutToken = buildJellyfinAuthHeader('dev-123');
    expect(withoutToken).toContain('MediaBrowser Client="HomeMediaServer"');
    expect(withoutToken).toContain('DeviceId="dev-123"');
    expect(withoutToken).not.toContain('Token=');

    const withToken = buildJellyfinAuthHeader('dev-123', 'secret-tok');
    expect(withToken).toContain('Token="secret-tok"');
  });

  it('computes bounded progress percentages', () => {
    expect(formatProgressPercent(30, 120)).toBe(25);
    expect(formatProgressPercent(200, 120)).toBe(100);
    expect(formatProgressPercent(0, 120)).toBe(0);
    expect(formatProgressPercent(30, 0)).toBe(0);
  });
});
