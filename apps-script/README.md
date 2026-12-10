# Booking confirmation email: setup

The booking form posts to a Google Apps Script web app (`WEB_APP_URL` in
`src/pages/Book.tsx`). That script writes the booking to the owner's sheet. Its
code lives in Google, not in this repo. These steps add the customer email to that
same script. You don't need a new service or API key: Gmail sends the email from the
Google account that owns the script.

## What the website already sends

Every booking now includes:

| Field | Example |
|---|---|
| `bookingRef` | `WPL-261203-K7QM` |
| `serviceLabel` | `End of Lease Cleaning` |
| `frequencyLabel` | `Bi-weekly` / `One-off` |
| `preferredDateLabel` | `Monday 15 December 2026` |
| `preferredTimeLabel` | `Morning (8am – 11am)` |
| `extrasLabels` | `Oven Deep Clean, Carpet Steam Cleaning (2 carpets)` |
| `springCleaningHoursLabel` | `3 hours` (spring cleaning only) |

These come on top of the existing fields (`email`, `firstName`, `address`,
`bedrooms`, `estimatedPrice`, and so on).

## Steps

1. Open the Apps Script project behind the booking form. You can reach it from the
   Google Sheet through **Extensions → Apps Script**, or from script.google.com.
2. Click **Files → + → Script** and name it `BookingConfirmationEmail`. Paste in the
   whole of `apps-script/BookingConfirmationEmail.gs`. Then add one more script file
   named `OwnerNotificationEmail` and paste in all of
   `apps-script/OwnerNotificationEmail.gs`. The owner email reuses the brand settings
   and helpers from the first file, so both files are needed.
3. Replace everything in the existing `Code.gs` (the `doPost` function) with
   `apps-script/Code.gs`. It's the owner's original code with these additions:
   - It saves the booking reference, preferred date and preferred time in new columns
     **S, T and U**. Columns A–R don't change. In row 1 of the "Wipely" sheet, type the
     headers `Booking Ref`, `Preferred Date` and `Preferred Time` into S1, T1 and U1.
   - After the row is saved, it emails the customer first, then the owner.
   - The owner's email now uses the same branded design. It has the customer's
     contact details, one-tap Call / WhatsApp / Email / Map buttons, the booking
     details, highlighted customer notes, and an "Open bookings sheet" button.
     Pressing Reply in Gmail answers the customer directly. If the customer's email
     failed, the owner's email shows a red warning to contact them directly. The
     recipient is `OWNER_NOTIFY.to` at the top of `OwnerNotificationEmail.gs`.
   - If either email fails, for example because the daily limit is reached, the
     booking still counts as saved. The customer doesn't see an error and book a
     second time.
4. Grant permission and preview the emails. Select `testBookingConfirmationEmail` in
   the toolbar and click **Run**. Google asks for permission to "Send email as you",
   so allow it. A sample customer email then arrives in your own inbox. Run
   `testOwnerNotificationEmail` to see the owner's version.
5. Redeploy while keeping the same URL. Go to **Deploy → Manage deployments**, click
   the pencil icon on the existing web app, set **Version: New version**, then click
   **Deploy**. Don't choose "New deployment": that creates a new URL, and the website
   would keep calling the old one.
6. Make a test booking on the live site using your own email address.

## Sending from info@wipely.au (optional)

The script sends From `info@wipely.au` automatically once that address is a verified
"Send mail as" alias in the Gmail account that runs the script. Until then, it sends
from that Gmail account's own address.

The alias **must** go through GoDaddy's mail server. wipely.au's SPF record
(`include:secureserver.net -all`) and DMARC policy (`p=reject`) tell other inboxes to
reject `@wipely.au` mail that GoDaddy didn't send.

1. In the Gmail account that runs the script, open **Settings (gear) → See all
   settings → Accounts and Import → Send mail as → Add another email address**.
2. Enter the name `Wipely Cleaning Services` and the email `info@wipely.au`.
   **Untick "Treat as an alias"**, then click Next.
3. Fill in the SMTP server settings (GoDaddy Workspace Email, which matches the MX
   records `smtp.secureserver.net` and `mailstore1.secureserver.net`):
   - SMTP server: `smtpout.secureserver.net`
   - Port: `465`, **Secured connection using SSL**
   - Username: `info@wipely.au`
   - Password: the info@wipely.au mailbox password
4. Gmail emails a confirmation code to info@wipely.au. Open that mailbox, then click
   the link or enter the code.
5. In Apps Script, run `testBookingConfirmationEmail` again. Approve the new Gmail
   permission it asks for. The sample should now arrive **From: info@wipely.au**.
   No redeploy is needed for the alias itself. If you changed any code, redeploy with
   Manage deployments → New version.

## Good to know

- **Sender:** the email comes from the Google account that owns the script, under the
  name "Wipely Cleaning Services". Replies go to `info@wipely.au` (set as `replyTo`
  in `WIPELY` at the top of the file).
- **Daily limit:** a free Gmail account can send emails to 100 recipients a day.
  Google Workspace raises that to 1,500.
- **Logo:** the email loads the full wordmark from
  `https://www.wipely.au/images/wipely-logo.png`, so keep that file in
  `public/images/`. It's a PNG because email apps don't show SVG. It shows up only
  after the website is deployed.
- **Website message:** the success screen only says "A confirmation has been sent to …"
  when the script returns `emailSent: true`. Until step 5 is done, customers still
  see their booking reference, but no email claim.
