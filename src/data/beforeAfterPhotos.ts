// Real before/after photos from one recent Wipely job (source: src/images/new job/).
// Each pair shows the same spot photographed by our cleaner before and after the clean.
// Only photos with a genuine match are paired here. The unmatched shots in that folder
// (laundry, patio, laminate bedrooms, fridge space) are left out on purpose: don't pair a
// "before" with an "after" from a different room. Don't swap in stock photos.
import bathroomBefore from '../images/new job/before/5.jpeg';
import bathroomAfter from '../images/new job/after/4.jpeg';
import carpetBefore from '../images/new job/before/8.jpeg';
import carpetAfter from '../images/new job/after/7.jpeg';
import cooktopBefore from '../images/new job/before/16.jpeg';
import cooktopAfter from '../images/new job/after/13.jpeg';
import ovenBefore from '../images/new job/before/13.jpeg';
import ovenAfter from '../images/new job/after/16.jpeg';
import sinkBefore from '../images/new job/before/12.jpeg';
import sinkAfter from '../images/new job/after/15.jpeg';
import pantryBefore from '../images/new job/before/15.jpeg';
import pantryAfter from '../images/new job/after/11.jpeg';

export interface BeforeAfterPair {
  before: string;
  after: string;
  label: string;
  /** One short line on what was cleaned, describing only what the photos show. */
  note: string;
}

export const BEFORE_AFTER = {
  bathroom: {
    before: bathroomBefore,
    after: bathroomAfter,
    label: 'Bathroom',
    note: 'Floor, bath and vanity cleaned, grime cleared from the corners',
  },
  carpet: {
    before: carpetBefore,
    after: carpetAfter,
    label: 'Bedroom carpet',
    note: 'Debris, lint and dirt vacuumed out right up to the skirting',
  },
  cooktop: {
    before: cooktopBefore,
    after: cooktopAfter,
    label: 'Cooktop',
    note: 'Grease spots and food spills removed from the cooktop',
  },
  oven: {
    before: ovenBefore,
    after: ovenAfter,
    label: 'Oven',
    note: 'Oven cavity, racks and door glass degreased',
  },
  sink: {
    before: sinkBefore,
    after: sinkAfter,
    label: 'Kitchen sink & benches',
    note: 'Sink, benchtop, splashback and cupboard doors wiped down',
  },
  pantry: {
    before: pantryBefore,
    after: pantryAfter,
    label: 'Pantry',
    note: 'Shelves wiped out and pantry floor cleaned',
  },
} satisfies Record<string, BeforeAfterPair>;

export const ALL_BEFORE_AFTER: BeforeAfterPair[] = Object.values(BEFORE_AFTER);
