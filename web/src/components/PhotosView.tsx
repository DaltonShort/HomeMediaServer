import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MediaItem, MediaService } from '../types/media';

interface PhotosViewProps {
  mediaService: MediaService;
  initialPhotoId?: string | null;
  onClearInitialPhoto?: () => void;
}

export function PhotosView({
  mediaService,
  initialPhotoId,
  onClearInitialPhoto,
}: PhotosViewProps) {
  const [photos, setPhotos] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openLightbox = (index: number) => {
    if (document.activeElement instanceof HTMLElement) {
      returnFocusRef.current = document.activeElement;
    }
    setActiveIndex(index);
  };

  const closeLightbox = () => {
    setActiveIndex(null);
    const toFocus = returnFocusRef.current;
    returnFocusRef.current = null;
    if (toFocus && toFocus.isConnected) {
      window.requestAnimationFrame(() => toFocus.focus());
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    mediaService
      .getPhotos()
      .then((items) => {
        if (active) setPhotos(items);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load photos.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaService]);

  useEffect(() => {
    if (!initialPhotoId || photos.length === 0) return;
    const idx = photos.findIndex((p) => p.id === initialPhotoId);
    if (idx >= 0) {
      setActiveIndex(idx);
    }
    onClearInitialPhoto?.();
  }, [initialPhotoId, photos, onClearInitialPhoto]);

  useEffect(() => {
    if (activeIndex === null) return;
    closeButtonRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        e.preventDefault();
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex !== null, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Photos</h1>
        <p className="text-xs text-zinc-400">
          Browse your personal photo libraries from Jellyfin.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-zinc-400 py-8">Loading photos…</div>
      ) : error ? (
        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-8 text-center space-y-2">
          <div className="text-sm font-medium text-white">Couldn&apos;t load photos</div>
          <p className="text-xs text-zinc-400">{error}</p>
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-8 text-center space-y-2">
          <div className="text-sm font-medium text-zinc-200">No photos found yet</div>
          <p className="text-xs text-zinc-400">
            Add a Photos library in Jellyfin Dashboard and run Scan All Libraries to see your images here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(idx)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800/80 hover:border-emerald-500/50 transition-all cursor-pointer text-left"
            >
              {photo.imageUrl ? (
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500 p-3">
                  {photo.title}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="text-xs font-medium text-white truncate">{photo.title}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex flex-col items-center gap-4"
          >
            <div className="w-full flex items-center justify-between text-sm">
              <div className="truncate font-medium text-white">
                {activePhoto.title}
                <span className="text-xs text-zinc-400 ml-2">
                  {activeIndex + 1} / {photos.length}
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close lightbox"
                onClick={closeLightbox}
                className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center">
              {photos.length > 1 && (
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                  }
                  className="absolute left-2 p-2.5 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={activePhoto.backdropUrl ?? activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl border border-zinc-800"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                  className="absolute right-2 p-2.5 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
