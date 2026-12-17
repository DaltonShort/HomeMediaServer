import type { AuthSession } from '../types/media';

const SESSION_STORAGE_KEY = 'homemediaserver.session.v1';
const DEVICE_ID_KEY = 'homemediaserver.deviceId.v1';

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `hms-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return 'hms-browser-device';
  }
}

export function loadSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed.mode === 'demo' || (parsed.mode === 'jellyfin' && parsed.accessToken && parsed.serverUrl)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function createDemoSession(): AuthSession {
  return {
    mode: 'demo',
    serverUrl: 'demo://local',
    serverName: 'HomeMediaServer (Demo Mode)',
    userId: 'demo-user',
    username: 'Demo Guest',
    accessToken: 'demo-token',
    deviceId: getOrCreateDeviceId(),
  };
}
