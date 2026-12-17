const TICKS_PER_SECOND = 10_000_000;

export function formatDuration(seconds?: number): string {
  if (seconds === undefined || Number.isNaN(seconds)) {
    return '--:--';
  }
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${mins}:${pad(secs)}`;
}

export function ticksToSeconds(ticks?: number): number {
  if (!ticks || ticks <= 0) return 0;
  return Math.floor(ticks / TICKS_PER_SECOND);
}

export function secondsToTicks(seconds: number): number {
  if (!seconds || seconds <= 0) return 0;
  return Math.floor(seconds * TICKS_PER_SECOND);
}

export function normalizeServerUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  return withProtocol.replace(/\/+$/, '');
}

export function buildJellyfinAuthHeader(deviceId: string, token?: string): string {
  const parts = [
    'Client="HomeMediaServer"',
    'Device="Web Browser"',
    `DeviceId="${deviceId}"`,
    'Version="0.1.0"',
  ];
  if (token) {
    parts.push(`Token="${token}"`);
  }
  return `MediaBrowser ${parts.join(', ')}`;
}

export function formatProgressPercent(positionSeconds?: number, durationSeconds?: number): number {
  if (!positionSeconds || !durationSeconds || durationSeconds <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((positionSeconds / durationSeconds) * 100)));
}
