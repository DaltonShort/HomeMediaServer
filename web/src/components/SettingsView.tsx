import { useEffect, useState } from 'react';
import { HardDrive, LogOut, Server, ShieldCheck } from 'lucide-react';
import type { AuthSession, MediaService, ServerInfo } from '../types/media';

interface SettingsViewProps {
  session: AuthSession;
  mediaService: MediaService;
  onDisconnect: () => void;
}

export function SettingsView({ session, mediaService, onDisconnect }: SettingsViewProps) {
  const [info, setInfo] = useState<ServerInfo | null>(null);

  useEffect(() => {
    mediaService.getServerInfo().then(setInfo);
  }, [mediaService]);

  return (
    <div className="space-y-6 max-w-2xl pb-10">
      <h1 className="text-2xl font-bold tracking-tight">Server &amp; Settings</h1>

      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="text-base font-semibold text-white">
              {info?.serverName ?? session.serverName}
            </div>
            <div className="text-xs text-zinc-400">
              {session.mode === 'demo'
                ? 'Running in offline Demo Mode (no live Jellyfin server connected)'
                : `${session.serverUrl} · Signed in as ${session.username}`}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3">
            <div className="text-zinc-500">Mode</div>
            <div className="font-semibold text-zinc-200 mt-0.5 uppercase">{session.mode}</div>
          </div>
          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3">
            <div className="text-zinc-500">Server Version</div>
            <div className="font-semibold text-zinc-200 mt-0.5">{info?.version ?? '—'}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDisconnect}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-red-950/70 hover:text-red-300 border border-zinc-700 hover:border-red-900 text-sm font-medium transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {session.mode === 'demo' ? 'Exit Demo & Connect to Jellyfin' : 'Sign Out / Switch Server'}
        </button>
      </div>

      <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800 p-6 space-y-3 text-sm text-zinc-300">
        <div className="flex items-center gap-2 font-semibold text-white">
          <HardDrive className="w-4 h-4 text-emerald-400" />
          Adding a New HDD on Windows
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Plug in a new external or internal drive, then run{' '}
          <code className="px-1.5 py-0.5 rounded bg-zinc-800 text-emerald-300">
            server\windows\add-drive.ps1 -DriveLetter E
          </code>{' '}
          to create the Movies, TV Shows, Music, and Audiobooks folders automatically, then add
          them inside Jellyfin Dashboard → Libraries.
        </p>
      </div>

      <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800 p-6 space-y-2 text-xs text-zinc-400">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Privacy &amp; Local Storage
        </div>
        <p>
          All server URLs and Jellyfin tokens are stored locally in your browser. Nothing is sent
          to external servers.
        </p>
      </div>
    </div>
  );
}
