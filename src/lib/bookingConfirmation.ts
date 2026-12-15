// Hands a finished booking from the booking form (/book) to the thank-you page
// (/booking-confirmed). The page exists so Google Ads (and GA4) can count a booking
// by URL: only people whose booking actually went through are sent there.
//
// The details travel in router state, with a sessionStorage copy so the reference
// still shows if the customer refreshes the page. Both are per-tab and never sent
// anywhere.
export const BOOKING_CONFIRMED_PATH = '/booking-confirmed';

const STORAGE_KEY = 'wipely:lastBooking';

export interface BookingConfirmation {
  bookingRef: string;
  /** Set only when the Apps Script reports the confirmation email was sent. */
  email: string;
}

function isConfirmation(v: unknown): v is BookingConfirmation {
  return (
    !!v &&
    typeof (v as BookingConfirmation).bookingRef === 'string' &&
    (v as BookingConfirmation).bookingRef.length > 0 &&
    typeof (v as BookingConfirmation).email === 'string'
  );
}

export function saveBookingConfirmation(c: BookingConfirmation): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(c));
  } catch {
    // Private mode / storage blocked: router state still carries it for this visit.
  }
}

export function loadBookingConfirmation(routerState: unknown): BookingConfirmation | null {
  if (isConfirmation(routerState)) return routerState;
  try {
    const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    return isConfirmation(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
