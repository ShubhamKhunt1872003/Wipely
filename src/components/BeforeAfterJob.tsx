import { Link } from 'react-router-dom';
import { Camera, CheckCircle2 } from 'lucide-react';
import SectionHeading from './home/SectionHeading';
import type { BeforeAfterPair } from '../data/beforeAfterPhotos';

interface BeforeAfterJobProps {
  pairs: BeforeAfterPair[];
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Section background, e.g. "bg-white" or "bg-gray-50", to fit the page's alternating sections. */
  background?: string;
  /** Show the "Book a clean" button under the grid. */
  showCta?: boolean;
}

// Before/after pairs from a real Wipely job (see src/data/beforeAfterPhotos.ts), shown side
// by side rather than as a drag slider: the before and after shots weren't taken from the
// exact same position, so overlaying them would look misaligned. Plain CSS only (no
// framer-motion opacity:0 entrance), so the photos are in the prerendered HTML.
const BeforeAfterJob: React.FC<BeforeAfterJobProps> = ({
  pairs,
  eyebrow = 'Before & After',
  title = 'See the Difference We Make',
  description = 'Before and after photos taken by our cleaner on a recent full home clean in Melbourne. Same home, same day, no stock images.',
  background = 'bg-white',
  showCta = true,
}) => (
  <section className={`py-14 sm:py-16 ${background}`}>
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} animated={false} />

      <ul className={`grid gap-5 sm:gap-6 ${pairs.length > 1 ? 'md:grid-cols-2' : 'max-w-xl mx-auto'}`}>
        {pairs.map((pair) => (
          <li key={pair.before} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
            <div className="grid grid-cols-2 gap-0.5 bg-gray-200">
              <figure className="relative">
                <img
                  src={pair.before}
                  alt={`${pair.label} before the Wipely clean`}
                  width={900}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[3/4] object-cover"
                />
                <figcaption className="absolute top-2 left-2 bg-black/70 text-white !text-xs font-semibold px-2 py-1 rounded">
                  Before
                </figcaption>
              </figure>
              <figure className="relative">
                <img
                  src={pair.after}
                  alt={`${pair.label} after the Wipely clean`}
                  width={900}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[3/4] object-cover"
                />
                <figcaption className="absolute top-2 left-2 bg-emerald-600 text-white !text-xs font-semibold px-2 py-1 rounded">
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

      <p className="mt-6 flex items-center justify-center gap-2 !text-sm text-gray-500 text-center">
        <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
        Real photos from a recent Wipely job in Melbourne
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

export default BeforeAfterJob;
