// Real before/after photos from Wipely jobs, one folder per job:
//
//   src/images/cleaning-jobs/<job>/before/<spot>.jpeg
//   src/images/cleaning-jobs/<job>/after/<spot>.jpeg
//
// A before and an after with the same file name show the same spot, photographed by
// our cleaner on that job. Only pair photos that genuinely match. Don't pair a
// "before" with an "after" from a different room, and don't use pairs where the
// difference isn't visible. Never swap in stock photos.
//
// To add a job: create src/images/cleaning-jobs/jobN/{before,after}/, import the pairs
// below, add a CleaningJob to JOBS, and put it first in ALL_JOBS (newest first).
import j1BathroomBefore from '../images/cleaning-jobs/job1/before/bathroom.jpeg';
import j1BathroomAfter from '../images/cleaning-jobs/job1/after/bathroom.jpeg';
import j1CarpetBefore from '../images/cleaning-jobs/job1/before/carpet.jpeg';
import j1CarpetAfter from '../images/cleaning-jobs/job1/after/carpet.jpeg';
import j1CooktopBefore from '../images/cleaning-jobs/job1/before/cooktop.jpeg';
import j1CooktopAfter from '../images/cleaning-jobs/job1/after/cooktop.jpeg';
import j1OvenBefore from '../images/cleaning-jobs/job1/before/oven.jpeg';
import j1OvenAfter from '../images/cleaning-jobs/job1/after/oven.jpeg';
import j1SinkBefore from '../images/cleaning-jobs/job1/before/kitchen-sink.jpeg';
import j1SinkAfter from '../images/cleaning-jobs/job1/after/kitchen-sink.jpeg';
import j1PantryBefore from '../images/cleaning-jobs/job1/before/pantry.jpeg';
import j1PantryAfter from '../images/cleaning-jobs/job1/after/pantry.jpeg';

import j2CooktopBefore from '../images/cleaning-jobs/job2/before/cooktop.jpeg';
import j2CooktopAfter from '../images/cleaning-jobs/job2/after/cooktop.jpeg';
import j2CupboardBefore from '../images/cleaning-jobs/job2/before/cupboard.jpeg';
import j2CupboardAfter from '../images/cleaning-jobs/job2/after/cupboard.jpeg';
import j2BasinBefore from '../images/cleaning-jobs/job2/before/basin.jpeg';
import j2BasinAfter from '../images/cleaning-jobs/job2/after/basin.jpeg';

export interface BeforeAfterPair {
  before: string;
  after: string;
  label: string;
  /** One short line on what was cleaned, describing only what the photos show. */
  note: string;
}

export interface CleaningJob {
  id: string;
  /** Short name shown on the job's tab, e.g. "Full home clean". */
  title: string;
  /** Where the job was. Keep it to what we actually know (suburb if known, else area). */
  location: string;
  pairs: BeforeAfterPair[];
}

const job1Pairs = {
  bathroom: {
    before: j1BathroomBefore,
    after: j1BathroomAfter,
    label: 'Bathroom',
    note: 'Floor, bath and vanity cleaned, grime cleared from the corners',
  },
  carpet: {
    before: j1CarpetBefore,
    after: j1CarpetAfter,
    label: 'Bedroom carpet',
    note: 'Debris, lint and dirt vacuumed out right up to the skirting',
  },
  cooktop: {
    before: j1CooktopBefore,
    after: j1CooktopAfter,
    label: 'Electric cooktop',
    note: 'Grease spots and food spills removed from the cooktop',
  },
  oven: {
    before: j1OvenBefore,
    after: j1OvenAfter,
    label: 'Oven',
    note: 'Oven cavity, racks and door glass degreased',
  },
  sink: {
    before: j1SinkBefore,
    after: j1SinkAfter,
    label: 'Kitchen sink & benches',
    note: 'Sink, benchtop, splashback and cupboard doors wiped down',
  },
  pantry: {
    before: j1PantryBefore,
    after: j1PantryAfter,
    label: 'Pantry',
    note: 'Shelves wiped out and pantry floor cleaned',
  },
} satisfies Record<string, BeforeAfterPair>;

const job2Pairs = {
  cooktop: {
    before: j2CooktopBefore,
    after: j2CooktopAfter,
    label: 'Gas cooktop',
    note: 'Burnt-on grease lifted from the burners, trivets and stainless surface',
  },
  cupboard: {
    before: j2CupboardBefore,
    after: j2CupboardAfter,
    label: 'Kitchen cupboard',
    note: 'Spills and stains scrubbed off every shelf, inside left spotless',
  },
  basin: {
    before: j2BasinBefore,
    after: j2BasinAfter,
    label: 'Bathroom basin & tap',
    note: 'Soap scum and water marks removed from the basin, tap and mirror edge',
  },
} satisfies Record<string, BeforeAfterPair>;

/** Individual pairs, for service pages that show only the relevant spots. */
export const BEFORE_AFTER = {
  job1: job1Pairs,
  job2: job2Pairs,
};

export const JOBS = {
  job1: {
    id: 'job1',
    title: 'Full home clean',
    location: 'Melbourne, VIC',
    pairs: Object.values(job1Pairs),
  },
  job2: {
    id: 'job2',
    title: 'Kitchen & bathroom clean',
    location: 'Melbourne, VIC',
    pairs: Object.values(job2Pairs),
  },
} satisfies Record<string, CleaningJob>;

/** Newest job first: it's the one shown when the section loads. */
export const ALL_JOBS: CleaningJob[] = [JOBS.job2, JOBS.job1];
