import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

export interface LightboxPhoto {
  src: string;
  alt: string;
  /** Shown under the photo, e.g. "Oven". */
  caption?: string;
  /** Small label next to the caption, e.g. "Before" / "After". */
  badge?: 'Before' | 'After';
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}

// Full-screen photo viewer used by the job photo sections (BeforeAfterJob, RecentJobs).
// Close with the X, Esc or a click on the dark backdrop; browse with the arrows, the
// keyboard arrow keys or a swipe on touch screens. It's only rendered while open, so the
// prerender (no document) never reaches createPortal.
const PhotoLightbox: React.FC<PhotoLightboxProps> = ({ photos, index, onClose, onChange }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null && index >= 0 && index < photos.length;
  const count = photos.length;

  const go = (step: number) => {
    if (index === null || count < 2) return;
    onChange((index + step + count) % count);
  };

  // Keyboard, scroll lock and focus handling while open.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
    // go/onClose change identity each render; re-binding on index change is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  if (!open) return null;
  const photo = photos[index!];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm"
      onClick={onClose}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="!text-sm text-white/70" aria-live="polite">
          {count > 1 ? `${index! + 1} / ${count}` : ''}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo"
          className="rounded-full bg-white/10 p-2 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        <img
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:left-4 sm:p-3"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:right-4 sm:p-3"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="flex min-h-[3.5rem] items-center justify-center gap-2 px-4 py-3 text-center text-white">
        {photo.badge && (
          <span
            className={`rounded px-2 py-0.5 !text-xs font-semibold ${
              photo.badge === 'After' ? 'bg-emerald-600' : 'bg-white/20'
            }`}
          >
            {photo.badge}
          </span>
        )}
        {photo.caption && <span className="font-medium">{photo.caption}</span>}
      </div>
    </div>,
    document.body,
  );
};

export default PhotoLightbox;

/** Small "expand" badge drawn over a thumbnail; the thumbnail's own button handles the click. */
export const ExpandHint: React.FC = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white shadow-md transition-transform group-hover:scale-110"
  >
    <Maximize2 className="h-4 w-4" />
  </span>
);
