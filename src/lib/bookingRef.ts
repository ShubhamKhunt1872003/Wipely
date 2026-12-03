// Booking reference shown to the customer on the success screen and in their
// confirmation email, and saved to the owner's sheet, so both sides can quote the
// same ID. Format: WPL-YYMMDD-XXXX, e.g. WPL-261203-K7QM.
// The suffix skips look-alike characters (0/O, 1/I/L) so it can be read out over
// the phone. 30^4 = 810,000 combinations per day, so a same-day clash is
// vanishingly unlikely at Wipely's booking volume.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateBookingRef(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');

  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');

  return `WPL-${yy}${mm}${dd}-${suffix}`;
}
