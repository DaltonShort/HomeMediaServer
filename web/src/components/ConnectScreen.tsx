import React, { useState } from 'react';
import { Play, Server, Sparkles, Lock, User, AlertCircle } from 'lucide-react';
import type { AuthSession } from '../types/media';
import { authenticateJellyfin } from '../services/jellyfinClient';
import { createDemoSession, getOrCreateDeviceId } from '../state/sessionStore';

interface ConnectScreenProps {
  onConnect: (session: AuthSession) => void;
}

export function ConnectScreen({ onConnect }: ConnectScreenProps) {
  const defaultServerUrl =
    typeof window !== 'undefined' && window.location.protocol === 'http:'
      ? `http://${window.location.hostname}:8096`
      : '';
  const [serverUrl, setServerUrl] = useState(defaultServerUrl);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await authenticateJellyfin(
        serverUrl,
        username,
        password,
        getOrCreateDeviceId(),
      );
      onConnect(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to Jellyfin server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Play className="w-7 h-7 fill-current ml-0.5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">HomeMediaServer</h1>
          <p className="text-sm text-zinc-400">
            Connect to your local Jellyfin server for movies, TV, music, and audiobooks.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl"
        >
          {error && (
            <div className="flex items-start gap-2.5 text-sm text-red-300 bg-red-950/50 border border-red-900/60 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="server-url" className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-zinc-400" />
              Jellyfin Server URL
            </label>
            <input
              id="server-url"
              type="text"
              required
              placeholder="http://192.168.1.50:8096"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="username" className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-zinc-400" />
              Username
            </label>
            <input
              id="username"
              type="text"
              required
              autoComplete="username"
              placeholder="Your Jellyfin username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-zinc-400" />
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            {loading ? 'Connecting…' : 'Connect to Server'}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-zinc-950 px-3 text-zinc-500">or preview without a server</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onConnect(createDemoSession())}
          className="w-full py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/40 text-zinc-100 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Launch Demo Mode
        </button>

        <p className="text-center text-xs text-zinc-500">
          Your server address and token stay strictly in this browser&apos;s local storage.
        </p>
      </div>
    </div>
  );
}
