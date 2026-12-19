import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, CheckCircle2, MapPin } from 'lucide-react';
import SectionHeading from './home/SectionHeading';
import PhotoLightbox, { ExpandHint, type LightboxPhoto } from './PhotoLightbox';
import type { BeforeAfterPair, CleaningJob } from '../data/beforeAfterPhotos';

interface BeforeAfterJobProps {
  /** Whole jobs, shown as tabs (newest first). Use this or `pairs`. */
  jobs?: CleaningJob[];
  /** A hand-picked set of pairs (e.g. just ovens on the Oven Cleaning page), shown without tabs. */
  pairs?: BeforeAfterPair[];
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Section background, e.g. "bg-white" or "bg-gray-50", to fit the page's alternating sections. */
  background?: string;
  /** Show the "Book a clean" button under the grid. */
  showCta?: boolean;
}

// Before/after pairs from real Wipely jobs (see src/data/beforeAfterPhotos.ts), shown side
// by side rather than as a drag slider: the before and after shots weren't taken from the
// exact same position, so overlaying them would look misaligned. Plain CSS only (no
// framer-motion opacity:0 entrance), so the first job's photos are in the prerendered HTML.
const BeforeAfterJob: React.FC<BeforeAfterJobProps> = ({
  jobs,
  pairs,
  eyebrow = 'Before & After',
  title = 'See the Difference We Make',
  description = 'Before and after photos taken by our cleaners on real jobs around Melbourne. Same home, same day, no stock images.',
  background = 'bg-white',
  showCta = true,
}) => {
  const [activeId, setActiveId] = useState(jobs?.[0]?.id);
  const activeJob = jobs?.find((j) => j.id === activeId) ?? jobs?.[0];
  const shown = activeJob?.pairs ?? pairs ?? [];
  const showTabs = !!jobs && jobs.length > 1;

  // Lightbox walks through the shown pairs in order: before, after, next before, ...
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const lightboxPhotos: LightboxPhoto[] = shown.flatMap((pair) => [
    { src: pair.before, alt: `${pair.label} before the Wipely clean`, caption: pair.label, badge: 'Before' },
    { src: pair.after, alt: `${pair.label} after the Wipely clean`, caption: pair.label, badge: 'After' },
  ]);

  const gridCols =
    shown.length === 1
      ? 'max-w-xl mx-auto'
      : shown.length % 3 === 0
        ? 'md:grid-cols-2 lg:grid-cols-3'
        : 'md:grid-cols-2';

  return (
    <section className={`py-14 sm:py-16 ${background}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} animated={false} />

        {showTabs && (
          <div
            role="tablist"
            aria-label="Cleaning jobs"
            className="mb-6 flex gap-2 overflow-x-auto pb-1 sm:justify-center"
          >
            {jobs!.map((job, i) => {
              const selected = job.id === activeJob?.id;
              return (
                <button
                  key={job.id}
                  type="button"
                  role="tab"
                  id={`job-tab-${job.id}`}
                  aria-selected={selected}
                  aria-controls={`job-panel-${job.id}`}
                  onClick={() => setActiveId(job.id)}
                  className={`shrink-0 rounded-xl border px-4 py-2.5 text-left transition-colors ${
                    selected
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-emerald-300'
                  }`}
                >
                  <span className="block !text-sm font-semibold">
                    {i === 0 ? 'Latest: ' : ''}
                    {job.title}
                  </span>
                  <span className={`block !text-xs ${selected ? 'text-emerald-100' : 'text-gray-500'}`}>
                    {job.location} · {job.pairs.length} spots
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeJob && !showTabs && (
          <p className="mb-6 flex items-center justify-center gap-1.5 !text-sm font-medium text-gray-600">
            <MapPin className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            {activeJob.title} · {activeJob.location}
          </p>
        )}

        <ul
          className={`grid gap-5 sm:gap-6 ${gridCols}`}
          {...(showTabs
            ? { role: 'tabpanel', id: `job-panel-${activeJob!.id}`, 'aria-labelledby': `job-tab-${activeJob!.id}` }
            : {})}
        >
          {shown.map((pair, pairIndex) => (
            <li key={pair.before} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
              <div className="grid grid-cols-2 gap-0.5 bg-gray-200">
                <figure className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(pairIndex * 2)}
                    aria-label={`View larger photo: ${pair.label}, before`}
                    className="group relative block w-full cursor-zoom-in overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
                  >
                    <img
                      src={pair.before}
                      alt={`${pair.label} before the Wipely clean`}
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-[3/4] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <ExpandHint />
                  </button>
                  <figcaption className="pointer-events-none absolute top-2 left-2 bg-black/70 text-white !text-xs font-semibold px-2 py-1 rounded">
                    Before
                  </figcaption>
                </figure>
                <figure className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(pairIndex * 2 + 1)}
                    aria-label={`View larger photo: ${pair.label}, after`}
                    className="group relative block w-full cursor-zoom-in overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
                  >
                    <img
                      src={pair.after}
                      alt={`${pair.label} after the Wipely clean`}
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-[3/4] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <ExpandHint />
                  </button>
                  <figcaption className="pointer-events-none absolute top-2 left-2 bg-emerald-600 text-white !text-xs font-semibold px-2 py-1 rounded">
                    After
                  </figcaption>
                </figure>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 !text-base sm:!text-lg">{pair.label}</h3>
                <p className="mt-1 flex items-start gap-2 !text-sm text-gray-600">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  {pair.note}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <PhotoLightbox
          photos={lightboxPhotos}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onChange={setOpenIndex}
        />

        <p className="mt-6 flex items-center justify-center gap-2 !text-sm text-gray-500 text-center">
          <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
          Real photos from Wipely jobs in Melbourne
        </p>

        {showCta && (
          <div className="mt-6 text-center">
            <Link
              to="/book"
              className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Book a Clean Like This
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default BeforeAfterJob;
