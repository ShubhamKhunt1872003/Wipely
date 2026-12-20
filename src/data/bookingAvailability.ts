// Booking availability for the date picker on /book.
//
// FULLY_BOOKED_UNTIL: the last date that's fully booked (YYYY-MM-DD, Melbourne time).
// Customers can't pick it or anything before it, and the form shows a "fully booked"
// notice until that date has passed. Set it to '' when there's no block.
export const FULLY_BOOKED_UNTIL = '2026-12-27';

const TIME_ZONE = 'Australia/Melbourne';

/** Today's date in Melbourne as YYYY-MM-DD (en-CA formats dates that way). */
export function todayInMelbourne(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** True while today is on or before FULLY_BOOKED_UNTIL. */
export function isFullyBookedPeriodActive(): boolean {
  return !!FULLY_BOOKED_UNTIL && todayInMelbourne() <= FULLY_BOOKED_UNTIL;
}

/** The first date a customer may choose (YYYY-MM-DD). */
export function earliestBookableDate(): string {
  const today = todayInMelbourne();
  if (!FULLY_BOOKED_UNTIL) return today;
  const afterBlock = addDays(FULLY_BOOKED_UNTIL, 1);
  return afterBlock > today ? afterBlock : today;
}

/** e.g. "Sunday 27 December". */
export function formatDayMonth(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}
