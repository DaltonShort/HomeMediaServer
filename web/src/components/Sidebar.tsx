import {
  BookHeadphones,
  Film,
  Home,
  Image,
  Music,
  Play,
  Search,
  Settings,
  Tv,
} from 'lucide-react';

export type NavTab =
  | 'home'
  | 'search'
  | 'movies'
  | 'series'
  | 'music'
  | 'audiobooks'
  | 'photos'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  serverName: string;
  isDemo: boolean;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'series', label: 'TV Shows', icon: Tv },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'audiobooks', label: 'Audiobooks', icon: BookHeadphones },
  { id: 'photos', label: 'Photos', icon: Image },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, onSelectTab, serverName, isDemo }: SidebarProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-zinc-950 border-r border-zinc-800/80 p-4">
        <div className="flex items-center gap-2.5 px-2 pb-6">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight truncate">HomeMediaServer</div>
            <div className="text-[11px] text-zinc-400 truncate flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${isDemo ? 'bg-amber-400' : 'bg-emerald-400'}`}
              />
              {serverName}
            </div>
          </div>
        </div>

        <nav className="space-y-1 flex-1" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-zinc-950/95 backdrop-blur border-t border-zinc-800 flex items-center justify-around px-1 py-2 overflow-x-auto"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-lg text-[10px] font-medium shrink-0 ${
                active ? 'text-emerald-400' : 'text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
