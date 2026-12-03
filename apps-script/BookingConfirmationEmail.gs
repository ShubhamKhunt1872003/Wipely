/**
 * Wipely booking confirmation email (Google Apps Script).
 *
 * Paste this whole file into the SAME Apps Script project that receives the website's
 * booking form and writes it to the owner's sheet, as a new script file
 * (Files > + > Script > name it "BookingConfirmationEmail"). Then call
 * sendBookingConfirmation(e.parameter) from doPost after the row is saved.
 * Full setup steps: apps-script/README.md.
 *
 * The website (src/pages/Book.tsx) sends ready-made labels with every booking
 * (bookingRef, serviceLabel, frequencyLabel, preferredDateLabel, preferredTimeLabel,
 * extrasLabels, springCleaningHoursLabel), so this file holds no price or label
 * tables that could drift out of sync with the site.
 */

var WIPELY = {
  brandName: 'Wipely',
  senderName: 'Wipely Cleaning Services',
  // Sends From this address when it's set up as a verified "Send mail as" alias in the
  // Gmail account running the script, routed through GoDaddy's SMTP (see README).
  // wipely.au's SPF (-all) + DMARC (p=reject) mean Google must NOT send as this
  // address directly, so without the alias the script falls back to the account's
  // own address.
  fromAddress: 'info@wipely.au',
  replyTo: 'info@wipely.au',
  siteUrl: 'https://www.wipely.au',
  // Must be a PNG/JPG on a public URL: Gmail and Outlook don't display SVG logos.
  // White wordmark, as in the website footer (public/images/wipely-logo-white.png,
  // 1600x699). It sits on the navy header band below, so it needs that dark background.
  logoUrl: 'https://www.wipely.au/images/wipely-logo-white.png',
  phoneDisplay: '+61 435 137 936',
  phoneHref: 'tel:+61435137936',
  whatsappUrl: 'https://wa.me/61435137936',
  email: 'info@wipely.au',
  // Brand palette, matching the website (tailwind.config.js)
  green: '#059669',      // emerald-600: buttons, accents
  greenDark: '#047857',  // emerald-700
  greenLight: '#ecfdf5', // emerald-50
  greenBorder: '#a7f3d0',// emerald-200
  ink: '#141A2E',        // logo wordmark navy
  text: '#374151',       // gray-700
  muted: '#6b7280',      // gray-500
  line: '#e5e7eb',       // gray-200
  page: '#f3f6f4'
};

/**
 * Sends the "booking request received" email to the customer.
 * Never throws: a mail failure must not fail the booking, which is already saved.
 * @param {Object} p  e.parameter from doPost (all values are strings)
 * @return {{sent: boolean, bookingRef: string, error?: string}}
 */
function sendBookingConfirmation(p) {
  var bookingRef = p.bookingRef || generateBookingRef_();
  try {
    var to = String(p.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return { sent: false, bookingRef: bookingRef, error: 'Missing or invalid customer email' };
    }
    var data = Object.assign({}, p, { bookingRef: bookingRef });

    var subject = 'Booking request received – ' + bookingRef + ' | Wipely';
    var html = buildBookingConfirmationHtml(data);
    var text = buildBookingConfirmationText(data);

    if (hasSendAsAlias_(WIPELY.fromAddress)) {
      GmailApp.sendEmail(to, subject, text, {
        htmlBody: html,
        name: WIPELY.senderName,
        from: WIPELY.fromAddress,
        replyTo: WIPELY.replyTo
      });
      return { sent: true, bookingRef: bookingRef, from: WIPELY.fromAddress };
    }

    MailApp.sendEmail({
      to: to,
      subject: subject,
      htmlBody: html,
      body: text,
      name: WIPELY.senderName,
      replyTo: WIPELY.replyTo
    });
    return { sent: true, bookingRef: bookingRef, from: 'script account' };
  } catch (err) {
    console.error('Booking confirmation email failed for ' + bookingRef + ': ' + err);
    return { sent: false, bookingRef: bookingRef, error: String(err) };
  }
}

/** Builds the HTML email. Table-based with inline styles so it renders in Gmail, Outlook and Apple Mail. */
function buildBookingConfirmationHtml(p) {
  var W = WIPELY;
  var firstName = esc_(p.firstName || 'there');
  var ref = esc_(p.bookingRef);

  var rows = [];
  rows.push(detailRow_('Service', esc_(p.serviceLabel || p.serviceType)));
  if (p.serviceType === 'regular_cleaning' && p.frequencyLabel) {
    rows.push(detailRow_('Frequency', esc_(p.frequencyLabel)));
  }
  rows.push(detailRow_('Preferred date', esc_(p.preferredDateLabel || p.preferredDate)));
  rows.push(detailRow_('Preferred time', esc_(p.preferredTimeLabel || p.preferredTime)));
  rows.push(detailRow_('Address', esc_(p.address)));
  var property = propertySummary_(p);
  if (property) rows.push(detailRow_(p.serviceType === 'spring_cleaning' ? 'Duration' : 'Property', esc_(property)));
  if (p.extrasLabels) rows.push(detailRow_('Extras', esc_(p.extrasLabels)));
  var access = accessSummary_(p);
  if (access) rows.push(detailRow_('Access', esc_(access)));
  if (p.notes) rows.push(detailRow_('Your notes', esc_(p.notes).replace(/\n/g, '<br>')));

  var price = Number(p.estimatedPrice);
  var priceHtml = isFinite(price) && price > 0
    ? '<tr><td colspan="2" style="padding:0;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + W.greenLight + ';border-radius:10px;">' +
          '<tr>' +
            '<td style="padding:16px 18px;font-family:' + font_() + ';font-size:15px;font-weight:600;color:' + W.ink + ';">Estimated total</td>' +
            '<td align="right" style="padding:16px 18px;font-family:' + font_() + ';font-size:22px;font-weight:800;color:' + W.greenDark + ';">$' + esc_(price.toFixed(2).replace(/\.00$/, '')) + '</td>' +
          '</tr>' +
        '</table>' +
      '</td></tr>'
    : '';

  var preheader = 'Thanks ' + (p.firstName || '') + ', we’ve received your booking request ' + (p.bookingRef || '') + '. We’ll be in touch within 24 hours.';

  return '' +
'<!DOCTYPE html>' +
'<html lang="en"><head>' +
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">' +
  '<title>Booking request received</title>' +
  '<style>' +
    '@media only screen and (max-width:620px){' +
      '.wp-container{width:100%!important;border-radius:0!important;}' +
      '.wp-pad{padding-left:20px!important;padding-right:20px!important;}' +
      '.wp-h1{font-size:24px!important;}' +
      '.wp-label{display:block!important;width:100%!important;padding-bottom:2px!important;border:0!important;}' +
      '.wp-value{display:block!important;width:100%!important;padding-top:0!important;}' +
      '.wp-step{display:block!important;width:100%!important;padding:0 0 14px 0!important;}' +
      '.wp-trust{display:block!important;}' +
      '.wp-sep{display:none!important;}' +
    '}' +
  '</style>' +
'</head>' +
'<body style="margin:0;padding:0;background:' + W.page + ';-webkit-text-size-adjust:100%;">' +
  // Hidden preheader (the preview line in the inbox list)
  '<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:' + W.page + ';">' + esc_(preheader) + '&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>' +

  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + W.page + ';">' +
  '<tr><td align="center" style="padding:28px 12px;">' +

    '<table role="presentation" class="wp-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(20,26,46,0.06);">' +

      // Brand header
      '<tr><td class="wp-pad" align="center" bgcolor="' + W.ink + '" style="padding:20px 32px 16px;background:' + W.ink + ';">' +
        // Alt text is styled so the brand name still reads well if images are blocked.
        '<a href="' + W.siteUrl + '" style="text-decoration:none;">' +
          '<img src="' + W.logoUrl + '" width="128" height="56" alt="Wipely" style="display:block;border:0;width:128px;height:56px;font-family:' + font_() + ';font-size:26px;font-weight:800;color:#ffffff;">' +
        '</a>' +
      '</td></tr>' +

      // Hero band
      '<tr><td class="wp-pad" align="center" style="padding:36px 32px 32px;background:' + W.green + ';background-image:linear-gradient(135deg,' + W.green + ' 0%,' + W.greenDark + ' 100%);">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td align="center" valign="middle" width="56" height="56" style="width:56px;height:56px;border-radius:28px;background:#ffffff;font-family:Arial,sans-serif;font-size:30px;line-height:56px;font-weight:700;color:' + W.green + ';">&#10003;</td>' +
        '</tr></table>' +
        '<h1 class="wp-h1" style="margin:18px 0 8px;font-family:' + font_() + ';font-size:28px;line-height:1.25;font-weight:800;color:#ffffff;">Booking request received</h1>' +
        '<p style="margin:0;font-family:' + font_() + ';font-size:16px;line-height:1.5;color:#d1fae5;">Thank you for choosing Wipely, ' + firstName + '.</p>' +
      '</td></tr>' +

      // Intro + reference
      '<tr><td class="wp-pad" style="padding:30px 32px 8px;">' +
        '<p style="margin:0 0 20px;font-family:' + font_() + ';font-size:16px;line-height:1.6;color:' + W.text + ';">' +
          'We’ve received your booking request. A member of our team will contact you <strong style="color:' + W.ink + ';">within 24 hours</strong> to confirm your booking and lock in the time for your clean.' +
        '</p>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px dashed ' + W.greenBorder + ';border-radius:12px;background:' + W.greenLight + ';">' +
          '<tr><td align="center" style="padding:16px;">' +
            '<div style="font-family:' + font_() + ';font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:' + W.greenDark + ';">Booking reference</div>' +
            '<div style="margin-top:6px;font-family:\'SFMono-Regular\',Menlo,Consolas,\'Courier New\',monospace;font-size:24px;font-weight:700;letter-spacing:2px;color:' + W.ink + ';">' + ref + '</div>' +
            '<div style="margin-top:6px;font-family:' + font_() + ';font-size:13px;color:' + W.muted + ';">Please quote this if you contact us about your booking.</div>' +
          '</td></tr>' +
        '</table>' +
      '</td></tr>' +

      // Booking details
      '<tr><td class="wp-pad" style="padding:26px 32px 6px;">' +
        '<h2 style="margin:0 0 12px;font-family:' + font_() + ';font-size:18px;font-weight:700;color:' + W.ink + ';">Your booking details</h2>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
          rows.join('') +
          '<tr><td colspan="2" style="height:16px;line-height:16px;font-size:0;">&nbsp;</td></tr>' +
          priceHtml +
        '</table>' +
      '</td></tr>' +

      // What happens next
      '<tr><td class="wp-pad" style="padding:28px 32px 4px;">' +
        '<h2 style="margin:0 0 14px;font-family:' + font_() + ';font-size:18px;font-weight:700;color:' + W.ink + ';">What happens next</h2>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          step_('1', 'We review your request', 'We check your details and cleaner availability for your preferred time.') +
          step_('2', 'We confirm with you', 'You’ll hear from us within 24 hours by phone or email.') +
          step_('3', 'We clean, you relax', 'Our insured cleaner arrives with eco-friendly products.') +
        '</tr></table>' +
      '</td></tr>' +

      // Need to change something
      '<tr><td class="wp-pad" style="padding:22px 32px 30px;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f9fafb;border-radius:12px;">' +
          '<tr><td style="padding:20px;">' +
            '<p style="margin:0 0 6px;font-family:' + font_() + ';font-size:16px;font-weight:700;color:' + W.ink + ';">Need to change something?</p>' +
            '<p style="margin:0 0 16px;font-family:' + font_() + ';font-size:14px;line-height:1.6;color:' + W.text + ';">Just reply to this email, or call or WhatsApp us on <a href="' + W.phoneHref + '" style="color:' + W.green + ';font-weight:600;text-decoration:none;">' + W.phoneDisplay + '</a>. Please have your reference <strong style="color:' + W.ink + ';">' + ref + '</strong> handy.</p>' +
            '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
              button_(W.phoneHref, 'Call us', W.green, '#ffffff', W.green) +
              '<td style="width:10px;font-size:0;">&nbsp;</td>' +
              button_(W.whatsappUrl, 'WhatsApp', '#ffffff', W.greenDark, W.greenBorder) +
            '</tr></table>' +
          '</td></tr>' +
        '</table>' +
      '</td></tr>' +

      // Trust strip
      '<tr><td class="wp-pad" align="center" style="padding:16px 32px;border-top:1px solid ' + W.line + ';font-family:' + font_() + ';font-size:13px;line-height:1.8;color:' + W.muted + ';">' +
        '<span class="wp-trust" style="white-space:nowrap;">&#128737;&#65039; Fully insured</span><span class="wp-sep">&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>' +
        '<span class="wp-trust" style="white-space:nowrap;">&#127793; Eco-friendly products</span><span class="wp-sep">&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>' +
        '<span class="wp-trust" style="white-space:nowrap;">&#11088; Free re-clean within 24 hours</span>' +
      '</td></tr>' +

    '</table>' +

    // Footer
    '<table role="presentation" class="wp-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">' +
      '<tr><td class="wp-pad" align="center" style="padding:22px 32px 8px;font-family:' + font_() + ';font-size:13px;line-height:1.7;color:' + W.muted + ';">' +
        '<strong style="color:' + W.ink + ';">Wipely Cleaning Services</strong> &middot; Melbourne, VIC<br>' +
        '<a href="' + W.siteUrl + '" style="color:' + W.green + ';text-decoration:none;">wipely.au</a> &middot; ' +
        '<a href="mailto:' + W.email + '" style="color:' + W.green + ';text-decoration:none;">' + W.email + '</a> &middot; ' +
        '<a href="' + W.phoneHref + '" style="color:' + W.green + ';text-decoration:none;">' + W.phoneDisplay + '</a>' +
      '</td></tr>' +
      '<tr><td class="wp-pad" align="center" style="padding:4px 32px 24px;font-family:' + font_() + ';font-size:12px;line-height:1.6;color:#9ca3af;">' +
        'You’re receiving this email because a booking was requested at wipely.au with this address. If this wasn’t you, please reply and let us know.' +
      '</td></tr>' +
    '</table>' +

  '</td></tr></table>' +
'</body></html>';
}

/** Plain-text version for clients that don't show HTML (also helps spam scoring). */
function buildBookingConfirmationText(p) {
  var W = WIPELY;
  var lines = [
    'Hi ' + (p.firstName || 'there') + ',',
    '',
    'Thank you for choosing Wipely! We\'ve received your booking request.',
    'We\'ll contact you within 24 hours to confirm your booking.',
    '',
    'BOOKING REFERENCE: ' + p.bookingRef,
    '',
    'YOUR BOOKING DETAILS',
    'Service: ' + (p.serviceLabel || p.serviceType)
  ];
  if (p.serviceType === 'regular_cleaning' && p.frequencyLabel) lines.push('Frequency: ' + p.frequencyLabel);
  lines.push('Preferred date: ' + (p.preferredDateLabel || p.preferredDate));
  lines.push('Preferred time: ' + (p.preferredTimeLabel || p.preferredTime));
  lines.push('Address: ' + (p.address || ''));
  var property = propertySummary_(p);
  if (property) lines.push((p.serviceType === 'spring_cleaning' ? 'Duration: ' : 'Property: ') + property);
  if (p.extrasLabels) lines.push('Extras: ' + p.extrasLabels);
  var access = accessSummary_(p);
  if (access) lines.push('Access: ' + access);
  if (p.notes) lines.push('Your notes: ' + p.notes);
  var price = Number(p.estimatedPrice);
  if (isFinite(price) && price > 0) lines.push('Estimated total: $' + price.toFixed(2).replace(/\.00$/, ''));
  lines.push(
    '',
    'Need to change something? Reply to this email, or call/WhatsApp us on ' + W.phoneDisplay + ' and quote ' + p.bookingRef + '.',
    '',
    'Wipely Cleaning Services, Melbourne',
    W.siteUrl + ' | ' + W.email
  );
  return lines.join('\n');
}

/**
 * Sends a sample email to yourself so you can see the design and grant the
 * "send email as you" permission. Run it once from the Apps Script editor
 * (select testBookingConfirmationEmail in the toolbar, then Run).
 */
function testBookingConfirmationEmail() {
  var me = Session.getActiveUser().getEmail();
  var result = sendBookingConfirmation({
    bookingRef: generateBookingRef_(),
    email: me,
    firstName: 'Sarah',
    lastName: 'Example',
    serviceType: 'end_of_lease',
    serviceLabel: 'End of Lease Cleaning',
    frequencyLabel: 'One-off',
    preferredDate: '2026-12-15',
    preferredDateLabel: 'Monday 15 December 2026',
    preferredTime: 'morning',
    preferredTimeLabel: 'Morning (8am – 11am)',
    address: '12 Example Street, Richmond VIC 3121',
    bedrooms: '3', bathrooms: '2', kitchens: '1', livingrooms: '1',
    extrasLabels: 'Oven Deep Clean, Carpet Steam Cleaning (2 carpets)',
    hasPets: 'true', hasParking: 'true',
    notes: 'Key is in the lockbox by the front door.',
    estimatedPrice: '489'
  });
  console.log(JSON.stringify(result));
}

// ---------- helpers ----------

/** True when the Gmail account running the script has `address` as a verified "Send mail as" alias. */
function hasSendAsAlias_(address) {
  if (!address) return false;
  try {
    var want = String(address).toLowerCase();
    return GmailApp.getAliases().some(function (a) { return String(a).toLowerCase() === want; });
  } catch (err) {
    console.error('Could not read Gmail aliases: ' + err);
    return false;
  }
}

function detailRow_(label, valueHtml) {
  return '<tr>' +
    '<td class="wp-label" valign="top" width="36%" style="padding:11px 12px 11px 0;border-bottom:1px solid ' + WIPELY.line + ';font-family:' + font_() + ';font-size:14px;color:' + WIPELY.muted + ';">' + label + '</td>' +
    '<td class="wp-value" valign="top" style="padding:11px 0;border-bottom:1px solid ' + WIPELY.line + ';font-family:' + font_() + ';font-size:15px;font-weight:600;line-height:1.5;color:' + WIPELY.ink + ';">' + (valueHtml || '&ndash;') + '</td>' +
  '</tr>';
}

function step_(num, title, text) {
  return '<td class="wp-step" valign="top" width="33%" style="padding:0 8px 0 0;">' +
    '<div style="width:28px;height:28px;border-radius:14px;background:' + WIPELY.greenLight + ';color:' + WIPELY.greenDark + ';font-family:' + font_() + ';font-size:14px;font-weight:800;line-height:28px;text-align:center;">' + num + '</div>' +
    '<p style="margin:8px 0 4px;font-family:' + font_() + ';font-size:14px;font-weight:700;color:' + WIPELY.ink + ';">' + title + '</p>' +
    '<p style="margin:0;font-family:' + font_() + ';font-size:13px;line-height:1.5;color:' + WIPELY.muted + ';">' + text + '</p>' +
  '</td>';
}

function button_(href, label, bg, color, border) {
  return '<td style="border-radius:10px;background:' + bg + ';border:1px solid ' + border + ';">' +
    '<a href="' + href + '" style="display:inline-block;padding:11px 20px;font-family:' + font_() + ';font-size:14px;font-weight:700;color:' + color + ';text-decoration:none;border-radius:10px;">' + label + '</a>' +
  '</td>';
}

function propertySummary_(p) {
  if (p.serviceType === 'spring_cleaning') return p.springCleaningHoursLabel || '';
  var parts = [];
  [['bedrooms', 'bedroom'], ['bathrooms', 'bathroom'], ['kitchens', 'kitchen'], ['livingrooms', 'living room']]
    .forEach(function (f) {
      var n = Number(p[f[0]]) || 0;
      if (n > 0) parts.push(n + ' ' + f[1] + (n > 1 ? 's' : ''));
    });
  return parts.join(' · ');
}

function accessSummary_(p) {
  var parts = [];
  if (String(p.hasPets) === 'true') parts.push('Pets at home');
  if (String(p.hasParking) === 'true') parts.push('Parking available');
  return parts.join(' · ');
}

function font_() {
  return "'Plus Jakarta Sans','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
}

/** Escapes customer-typed text before it goes into the HTML email. */
function esc_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Fallback only: the website normally sends bookingRef. Same format as src/lib/bookingRef.ts. */
function generateBookingRef_() {
  var alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var stamp = Utilities.formatDate(new Date(), 'Australia/Melbourne', 'yyMMdd');
  var suffix = '';
  for (var i = 0; i < 4; i++) suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  return 'WPL-' + stamp + '-' + suffix;
}
