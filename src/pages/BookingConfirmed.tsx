import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Phone } from 'lucide-react';
import Confetti from '../components/Confetti';
import {
  loadBookingConfirmation,
  markConversionReported,
  type BookingConfirmation,
} from '../lib/bookingConfirmation';
import { adsBookingConversion } from '../lib/ga4';

// useLayoutEffect warns during the build-time prerender (no DOM), so use useEffect there.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Thank-you page shown after a successful booking (Book.tsx navigates here).
// It has its own URL so Google Ads can use "page view of /booking-confirmed" as the
// booking conversion; the booking form's own URL (/book) can't tell visitors and
// bookers apart. It's noindex (src/seo/routeMeta.ts) so search visitors don't land here.
const BookingConfirmed: React.FC = () => {
  const location = useLocation();
  // Read after mount, not during render: the prerendered HTML has no booking, and
  // reading it during the first render would make hydration mismatch on refresh.
  const [booking, setBooking] = useState<BookingConfirmation | null>(null);
  const [checked, setChecked] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setBooking(loadBookingConfirmation(location.state));
    setChecked(true);
  }, [location.state]);

  // Google Ads "Book appointment" conversion: only for a real booking, once per
  // booking reference. Direct visits (no booking) never report anything.
  useEffect(() => {
    if (booking && markConversionReported(booking.bookingRef)) {
      adsBookingConversion(booking.bookingRef, booking.value);
    }
  }, [booking]);

  if (!checked) {
    // Prerendered HTML and the instant before the check: just the background, so a
    // direct visitor never flashes "Booking Request Received!".
    return <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-sage-50" />;
  }

  if (!booking) {
    // Opened directly (bookmark, shared link, new tab): no booking to show.
    return (
      <div className="py-16 sm:py-24 min-h-screen bg-gradient-to-br from-emerald-50 to-sage-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Looking to book a clean?</h1>
            <p className="text-gray-600 mb-6">
              We couldn't find a recent booking in this browser. If you've just booked, check
              your email for your confirmation and booking reference.
            </p>
            <div className="flex flex-col gap-3">
              <Link to="/book" className="btn-primary w-full text-center">
                Book a Clean
              </Link>
              <Link
                to="/"
                className="w-full rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 hover:border-emerald-300"
              >
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 sm:py-24 min-h-screen bg-gradient-to-br from-emerald-50 to-sage-50 flex items-center justify-center">
      {booking && <Confetti />}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md mx-auto px-4 text-center"
      >
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Request Received!</h1>

          {booking && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Your booking reference
              </p>
              <p className="mt-1 font-mono text-xl font-bold tracking-wider text-gray-900">
                {booking.bookingRef}
              </p>
            </div>
          )}

          <p className="text-gray-600 mb-3">
            Thank you for choosing Wipely! We'll contact you within 24 hours to confirm your
            booking and arrange the perfect time for your clean.
          </p>

          {booking?.email && (
            <p className="text-sm text-gray-500 mb-6">
              A confirmation has been sent to
              <span className="block font-medium text-gray-700 [overflow-wrap:anywhere]">{booking.email}</span>
              Can't see it? Check your spam folder.
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <Link to="/" className="btn-primary w-full text-center">
              Return to Home
            </Link>
            <a
              href="tel:+61435137936"
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Questions? Call +61 435 137 936
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingConfirmed;
