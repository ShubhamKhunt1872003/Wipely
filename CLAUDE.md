# Wipely: cleaning business website

Marketing and booking site for **Wipely Cleaning Services**, a residential and end of lease cleaning
business in Melbourne, VIC. Live at **https://www.wipely.au** (Vercel, deployed from `master`).
Phone +61 435 137 936 · email info@wipely.au.

Australian audience: write user-facing copy in **Australian English** ("organise", "colour", "enquiry"),
show prices in **AUD**, and format dates as en-AU in the `Australia/Melbourne` time zone.

## Stack and commands

React 18 + TypeScript + Vite 6 + Tailwind + react-router v6. framer-motion for animation,
react-hook-form + yup for the booking form, lucide-react icons, some MUI.

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server. Does **not** serve `/api/*` (use `vercel dev` for that). |
| `npm run build` | 1. client build → `dist/` 2. SSR build → `dist-ssr/` 3. `scripts/prerender.mjs` writes `dist/<route>.html`, `sitemap.xml` and `robots.txt` |
| `npm run lint` | ESLint |
| `npx tsc --noEmit -p tsconfig.app.json` | Type check. Some errors already exist in `Book.tsx` (unused `fbc`/`fbp`/`attribution`, resolver and `handleSubmit` types) and `Blog.tsx` (unused `User`). They don't break the Vite build; don't add new ones. |
| `npm run preview` | Serve `dist/` locally to check the prerendered build |

Dev machine is Windows (PowerShell + Git Bash).

## Architecture

- **Routing:** `src/App.tsx` exports `AppRoutes`, shared by the browser (`main.tsx`, BrowserRouter) and the
  prerender (`entry-server.tsx`, StaticRouter). `ScrollToTop` is mounted first so every navigation
  starts at the top of the page.
- **SEO / prerender:** `src/seo/routeMeta.ts` is the single source of truth for routes, titles and
  descriptions. **Every new page must be added there**, or it won't be prerendered and will have no meta tags.
  `noindex: true` keeps a route out of search and the sitemap (`/booking-confirmed`, `/review`).
  `vercel.json` uses `cleanUrls` and rewrites everything else to `index.html`.
- **SSR safety:** components run during the prerender with no `window`/`document`. Read browser state
  inside effects. For layout effects use the isomorphic pattern
  (`typeof window !== 'undefined' ? useLayoutEffect : useEffect`) to avoid SSR warnings and hydration mismatches.
- **`api/google-reviews.ts`:** Vercel Edge Function that proxies Google Places reviews. It uses server-only
  env vars and falls back to `src/data/googleReviews.ts`.
- **Env vars:** see `.env.example`. Anything prefixed `VITE_` is put into the browser bundle, so never
  give a secret a `VITE_` prefix.

## Booking flow (main money path, so test changes carefully)

1. `src/pages/Book.tsx`: multi-step form. Prices come from `src/data/pricing.json` and `extras.json`
   (`calculatePrice()`). The postcode must be in `src/data/postalcode.json`. The running total stays
   visible: a sticky bar on mobile, a pinned footer in the desktop summary.
2. On submit it POSTs to the **Google Apps Script web app** (`WEB_APP_URL` in `Book.tsx`) with a booking
   reference from `src/lib/bookingRef.ts` (`WPL-YYMMDD-XXXX`) and display labels.
3. The Apps Script appends a row to the Google Sheet "Wipely", emails the customer a confirmation and
   emails the owner a notification. Source is in `apps-script/` (`Code.gs`, `BookingConfirmationEmail.gs`,
   `OwnerNotificationEmail.gs`). **It isn't deployed from this repo:** after editing, paste the files into
   the Apps Script editor and use *Manage deployments → Edit → New version* (that keeps the same URL;
   "New deployment" changes the URL, and `WEB_APP_URL` would then need updating).
   See `apps-script/README.md`.
4. On success: `saveBookingConfirmation()` (`src/lib/bookingConfirmation.ts`, router state plus
   sessionStorage), then navigate to **`/booking-confirmed`** (`src/pages/BookingConfirmed.tsx`: confetti,
   reference, Return to Home).

## Tracking and ads (don't break these)

- **GA4 + Google Ads** in `src/lib/ga4.ts` (GA4 `G-BJ0L1QYF32`, Ads `AW-18635427429`). `GA4Tracker`
  sends a manual `page_view` on every route change (`send_page_view: false` in config).
  - The local `gtag()` helper **must push the `arguments` object** to `dataLayer`. gtag.js silently ignores
    plain arrays such as `...args`. That bug once stopped GA4 and Ads from receiving anything.
- **Google Ads conversion "Book appointment"** (`AW-18635427429/vsLjCLylic0dEOWciLZF`) is sent from
  `BookingConfirmed.tsx` via `adsBookingConversion(bookingRef, value)`, **only** when a real booking is
  present, once per booking reference (`markConversionReported`), with the estimated price in AUD and
  `transaction_id` = booking ref. Visiting `/booking-confirmed` directly must never send a conversion.
- **Meta Pixel** in `src/lib/metaPixel.ts` (`VITE_META_PIXEL_ID`). Never send personal data
  (name/email/phone/address) as event parameters.
- **Service areas:** Google Ads targets the same postcodes as `postalcode.json`. When changing service
  areas, follow [docs/service-areas.md](docs/service-areas.md) and keep all three in sync.

## Content rules

- **Before/after photos** (`src/data/beforeAfterPhotos.ts`, images in `src/images/cleaning-jobs/jobN/{before,after}/<spot>.jpeg`):
  only real Wipely jobs, with the matching before and after of the same spot. Never mix jobs, use stock
  photos or edit results. Newest job goes first in `ALL_JOBS`. `src/images/jobs/` is a separate set
  used by `RecentJobs`.
- **Marketing claims** (site copy, ads, emails): only use claims the business actually makes. These are:
  fully insured, police-checked cleaners, eco-friendly/non-toxic products, same-day and weekend
  availability for end of lease, bond-back standard cleaning, instant online price, carpet steam
  cleaning from $80 for the first carpet. Don't invent guarantees, ratings, review counts, discounts
  or "24/7".
- **Brand colours:** emerald green (`#059669` primary, `#047857` dark), navy ink `#141A2E`.
  Logos are in `src/images/logos/`. Email-safe PNG copies are in `public/images/wipely-logo*.png`
  (email clients don't support SVG).

## Gotchas

- `index.html` has an intro overlay (`#wi`) and `html { scroll-behavior: smooth }`. Headless screenshots
  need the overlay removed and `scrollTo({ behavior: 'instant' })`.
- `src/images/after-before/` holds the original WhatsApp photos. They aren't used directly; the
  curated copies are in `src/images/cleaning-jobs/`.
