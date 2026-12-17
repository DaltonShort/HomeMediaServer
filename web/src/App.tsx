import { useMemo, useState } from 'react';
import type { AuthSession, MediaItem, MediaService } from './types/media';
import { DemoMediaService } from './services/demoMediaService';
import { JellyfinClient } from './services/jellyfinClient';
import { AudioPlayerProvider, useAudioPlayer } from './state/AudioPlayerContext';
import { clearSession, loadSavedSession, saveSession } from './state/sessionStore';
import { ConnectScreen } from './components/ConnectScreen';
import { type NavTab, Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { MoviesView } from './components/MoviesView';
import { SeriesView } from './components/SeriesView';
import { MusicView } from './components/MusicView';
import { AudiobooksView } from './components/AudiobooksView';
import { PhotosView } from './components/PhotosView';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { VideoPlayerModal } from './components/VideoPlayerModal';

function AuthenticatedShell({
  session,
  mediaService,
  onDisconnect,
}: {
  session: AuthSession;
  mediaService: MediaService;
  onDisconnect: () => void;
}) {
  const { currentTrack, playTrack, playQueue } = useAudioPlayer();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [playingVideo, setPlayingVideo] = useState<{
    item: MediaItem;
    nextEpisode?: MediaItem;
  } | null>(null);

  const handleOpenPhoto = (photoId: string) => {
    setSelectedPhotoId(photoId);
    setActiveTab('photos');
  };

  const handlePlayAudio = (item: MediaItem, queue?: MediaItem[], index?: number) => {
    if (queue && queue.length > 0) {
      playQueue(queue, index ?? 0);
    } else {
      playTrack(item);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        serverName={session.serverName}
        isDemo={session.mode === 'demo'}
      />

      <main
        className={`flex-1 min-w-0 px-4 sm:px-8 pt-6 overflow-y-auto ${
          currentTrack ? 'pb-40 md:pb-28' : 'pb-20 md:pb-8'
        }`}
      >
        <div className="max-w-7xl mx-auto">
          {activeTab === 'home' && (
            <HomeView
              mediaService={mediaService}
              onPlayVideo={(item) => setPlayingVideo({ item })}
              onPlayAudio={handlePlayAudio}
              onOpenPhoto={handleOpenPhoto}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'movies' && (
            <MoviesView
              mediaService={mediaService}
              onPlayVideo={(item) => setPlayingVideo({ item })}
            />
          )}
          {activeTab === 'series' && (
            <SeriesView
              mediaService={mediaService}
              onPlayEpisode={(ep, nextEp) =>
                setPlayingVideo({ item: ep, nextEpisode: nextEp })
              }
            />
          )}
          {activeTab === 'music' && <MusicView mediaService={mediaService} />}
          {activeTab === 'audiobooks' && <AudiobooksView mediaService={mediaService} />}
          {activeTab === 'photos' && (
            <PhotosView
              mediaService={mediaService}
              initialPhotoId={selectedPhotoId}
              onClearInitialPhoto={() => setSelectedPhotoId(null)}
            />
          )}
          {activeTab === 'search' && (
            <SearchView
              mediaService={mediaService}
              onPlayVideo={(item) => setPlayingVideo({ item })}
              onPlayAudio={handlePlayAudio}
              onOpenSeries={() => setActiveTab('series')}
              onOpenPhoto={handleOpenPhoto}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsView
              session={session}
              mediaService={mediaService}
              onDisconnect={onDisconnect}
            />
          )}
        </div>
      </main>

      <AudioPlayerBar />

      {playingVideo && (
        <VideoPlayerModal
          item={playingVideo.item}
          mediaService={mediaService}
          nextEpisode={playingVideo.nextEpisode}
          onPlayNext={(nextEp) => setPlayingVideo({ item: nextEp })}
          onClose={() => setPlayingVideo(null)}
        />
      )}
    </div>
  );
}

export function App() {
  const [session, setSession] = useState<AuthSession | null>(() => loadSavedSession());

  const mediaService = useMemo<MediaService | null>(() => {
    if (!session) return null;
    if (session.mode === 'demo') return new DemoMediaService();
    return new JellyfinClient(session);
  }, [session]);

  const handleConnect = (nextSession: AuthSession) => {
    saveSession(nextSession);
    setSession(nextSession);
  };

  const handleDisconnect = () => {
    mediaService?.logout().catch(() => {});
    clearSession();
    setSession(null);
  };

  if (!session || !mediaService) {
    return <ConnectScreen onConnect={handleConnect} />;
  }

  return (
    <AudioPlayerProvider mediaService={mediaService}>
      <AuthenticatedShell
        session={session}
        mediaService={mediaService}
        onDisconnect={handleDisconnect}
      />
    </AudioPlayerProvider>
  );
}

export default App;
