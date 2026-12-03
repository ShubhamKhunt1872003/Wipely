/**
 * Wipely "new booking" notification for the owner (Google Apps Script).
 *
 * Paste into the same Apps Script project as Code.gs and BookingConfirmationEmail.gs,
 * as a new script file named "OwnerNotificationEmail". It reuses that file's brand
 * settings (WIPELY) and helpers (esc_, font_, detailRow_, propertySummary_, ...).
 *
 * Same look as the customer confirmation, but built for acting on the booking:
 * the customer's contact details first, one-tap Call / WhatsApp / Email / Map
 * buttons, then the booking details and a link to the bookings sheet.
 */

var OWNER_NOTIFY = {
  to: 'wipelycleaning@gmail.com', // who receives new-booking alerts
  timeZone: 'Australia/Melbourne'
};

/**
 * Emails the owner about a new booking. Never throws: the booking is already saved.
 * @param {Object} p  the parsed booking payload (bookingRef must be set)
 * @param {string} sheetUrl  link to the bookings sheet, shown as a button
 * @return {{sent: boolean, error?: string}}
 */
function sendOwnerNotification(p, sheetUrl) {
  try {
    var name = ((p.firstName || '') + ' ' + (p.lastName || '')).trim() || 'New customer';
    var when = [p.preferredDateLabel || p.preferredDate, shortTime_(p.preferredTimeLabel || p.preferredTime)]
      .filter(Boolean).join(', ');
    var subject = 'New booking ' + p.bookingRef + ' · ' + name + (when ? ' · ' + when : '');

    var options = {
      htmlBody: buildOwnerNotificationHtml(p, sheetUrl),
      name: 'Wipely Bookings'
    };
    // Pressing Reply in Gmail answers the customer directly.
    if (isEmail_(p.email)) options.replyTo = String(p.email).trim();

    MailApp.sendEmail(OWNER_NOTIFY.to, subject, buildOwnerNotificationText(p, sheetUrl), options);
    return { sent: true };
  } catch (err) {
    console.error('Owner notification failed for ' + p.bookingRef + ': ' + err);
    return { sent: false, error: String(err) };
  }
}

function buildOwnerNotificationHtml(p, sheetUrl) {
  var W = WIPELY;
  var name = esc_(((p.firstName || '') + ' ' + (p.lastName || '')).trim() || 'New customer');
  var ref = esc_(p.bookingRef);
  var phone = String(p.phone || '').trim();
  var email = String(p.email || '').trim();
  var address = String(p.address || '').trim();
  var price = Number(p.estimatedPrice);
  var priceText = isFinite(price) && price > 0 ? '$' + price.toFixed(2).replace(/\.00$/, '') : '';
  var received = Utilities.formatDate(new Date(), OWNER_NOTIFY.timeZone, "EEE d MMM yyyy, h:mm a");

  // ---- Action buttons (2 x 2 grid so they fit on a phone)
  var actions = [];
  if (phone) actions.push(actionButton_('tel:' + esc_(telNumber_(phone)), '&#128222; Call', W.green, '#ffffff', W.green));
  if (phone) actions.push(actionButton_('https://wa.me/' + esc_(waNumber_(phone)), '&#128172; WhatsApp', '#ffffff', W.greenDark, W.greenBorder));
  if (isEmail_(email)) {
    actions.push(actionButton_(
      'mailto:' + esc_(email) + '?subject=' + encodeURIComponent('Your Wipely booking ' + p.bookingRef),
      '&#9993;&#65039; Email', '#ffffff', W.greenDark, W.greenBorder));
  }
  if (address) {
    actions.push(actionButton_(
      'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address),
      '&#128205; Map', '#ffffff', W.greenDark, W.greenBorder));
  }
  var actionRows = '';
  for (var i = 0; i < actions.length; i += 2) {
    actionRows += '<tr>' + actions[i] +
      '<td width="4%" style="width:4%;min-width:10px;font-size:0;">&nbsp;</td>' +
      (actions[i + 1] || '<td width="48%">&nbsp;</td>') + '</tr>' +
      '<tr><td colspan="3" style="height:10px;line-height:10px;font-size:0;">&nbsp;</td></tr>';
  }

  // ---- Booking details
  var rows = [];
  rows.push(detailRow_('Service', esc_(p.serviceLabel || p.serviceType)));
  if (p.serviceType === 'regular_cleaning' && p.frequencyLabel) rows.push(detailRow_('Frequency', esc_(p.frequencyLabel)));
  rows.push(detailRow_('Preferred date', esc_(p.preferredDateLabel || p.preferredDate)));
  rows.push(detailRow_('Preferred time', esc_(p.preferredTimeLabel || p.preferredTime)));
  rows.push(detailRow_('Address', esc_(address)));
  if (p.postalCode) rows.push(detailRow_('Postcode', esc_(p.postalCode)));
  var property = propertySummary_(p);
  if (property) rows.push(detailRow_(p.serviceType === 'spring_cleaning' ? 'Duration' : 'Property', esc_(property)));
  var extras = p.extrasLabels || (Array.isArray(p.extras) ? p.extras.join(', ') : p.extras);
  if (extras) rows.push(detailRow_('Extras', esc_(extras)));
  rows.push(detailRow_('Pets', String(p.hasPets) === 'true' ? 'Yes' : 'No'));
  rows.push(detailRow_('Parking', String(p.hasParking) === 'true' ? 'Yes' : 'No'));

  var notesHtml = p.notes
    ? '<tr><td class="wp-pad" style="padding:0 32px 8px;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fffbeb;border-left:4px solid #f59e0b;border-radius:8px;">' +
          '<tr><td style="padding:14px 16px;font-family:' + font_() + ';">' +
            '<div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#b45309;">Customer notes</div>' +
            '<div style="margin-top:6px;font-size:15px;line-height:1.55;color:' + W.ink + ';">' + esc_(p.notes).replace(/\n/g, '<br>') + '</div>' +
          '</td></tr>' +
        '</table>' +
      '</td></tr>'
    : '';

  var preheader = name + ' · ' + (p.serviceLabel || '') + ' · ' + (p.preferredDateLabel || '') + (priceText ? ' · ' + priceText : '');

  return '' +
'<!DOCTYPE html>' +
'<html lang="en"><head>' +
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">' +
  '<title>New booking ' + ref + '</title>' +
  '<style>' +
    '@media only screen and (max-width:620px){' +
      '.wp-container{width:100%!important;border-radius:0!important;}' +
      '.wp-pad{padding-left:20px!important;padding-right:20px!important;}' +
      '.wp-h1{font-size:22px!important;}' +
      '.wp-label{display:block!important;width:100%!important;padding-bottom:2px!important;border:0!important;}' +
      '.wp-value{display:block!important;width:100%!important;padding-top:0!important;}' +
      '.wp-stat{display:block!important;width:100%!important;text-align:left!important;padding:4px 0!important;}' +
    '}' +
  '</style>' +
'</head>' +
'<body style="margin:0;padding:0;background:' + W.page + ';-webkit-text-size-adjust:100%;">' +
  '<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:' + W.page + ';">' + esc_(preheader) + '&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>' +

  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + W.page + ';">' +
  '<tr><td align="center" style="padding:28px 12px;">' +

    '<table role="presentation" class="wp-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(20,26,46,0.06);">' +

      // Navy brand header with "New booking" badge
      '<tr><td class="wp-pad" bgcolor="' + W.ink + '" style="padding:18px 32px;background:' + W.ink + ';">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td valign="middle"><img src="' + W.logoUrl + '" width="110" height="48" alt="Wipely" style="display:block;border:0;width:110px;height:48px;font-family:' + font_() + ';font-size:22px;font-weight:800;color:#ffffff;"></td>' +
          '<td valign="middle" align="right"><span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#fbbf24;font-family:' + font_() + ';font-size:12px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;color:' + W.ink + ';">New booking</span></td>' +
        '</tr></table>' +
      '</td></tr>' +

      // Green summary band: who, ref, price, received
      '<tr><td class="wp-pad" style="padding:26px 32px;background:' + W.green + ';background-image:linear-gradient(135deg,' + W.green + ' 0%,' + W.greenDark + ' 100%);">' +
        '<p style="margin:0 0 4px;font-family:' + font_() + ';font-size:14px;color:#d1fae5;">' + esc_(p.serviceLabel || p.serviceType) + '</p>' +
        '<h1 class="wp-h1" style="margin:0 0 16px;font-family:' + font_() + ';font-size:26px;line-height:1.25;font-weight:800;color:#ffffff;">' + name + '</h1>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          stat_('Reference', '<span style="font-family:\'SFMono-Regular\',Menlo,Consolas,monospace;letter-spacing:1px;">' + ref + '</span>', 'left') +
          stat_('Estimated total', priceText || '&ndash;', 'center') +
          stat_('Received', esc_(received), 'right') +
        '</tr></table>' +
      '</td></tr>' +

      // Customer contact + actions
      '<tr><td class="wp-pad" style="padding:26px 32px 6px;">' +
        '<h2 style="margin:0 0 12px;font-family:' + font_() + ';font-size:18px;font-weight:700;color:' + W.ink + ';">Customer</h2>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
          detailRow_('Phone', phone ? '<a href="tel:' + esc_(telNumber_(phone)) + '" style="color:' + W.green + ';text-decoration:none;">' + esc_(phone) + '</a>' : '') +
          detailRow_('Email', email ? '<a href="mailto:' + esc_(email) + '" style="color:' + W.green + ';text-decoration:none;word-break:break-all;">' + esc_(email) + '</a>' : '') +
        '</table>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;">' + actionRows + '</table>' +
      '</td></tr>' +

      notesHtml +

      // Booking details
      '<tr><td class="wp-pad" style="padding:18px 32px 8px;">' +
        '<h2 style="margin:0 0 12px;font-family:' + font_() + ';font-size:18px;font-weight:700;color:' + W.ink + ';">Booking details</h2>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rows.join('') + '</table>' +
      '</td></tr>' +

      // Next step reminder + sheet link
      '<tr><td class="wp-pad" style="padding:20px 32px 30px;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + W.greenLight + ';border-radius:12px;">' +
          '<tr><td style="padding:18px 20px;font-family:' + font_() + ';">' +
            '<p style="margin:0 0 4px;font-size:15px;font-weight:700;color:' + W.ink + ';">Next step: confirm within 24 hours</p>' +
            (p.customerEmailSent === false
              ? '<p style="margin:0 0 14px;font-size:14px;line-height:1.55;color:#b91c1c;"><strong>&#9888;&#65039; The confirmation email to the customer could not be sent.</strong> Please contact them directly and give them reference <strong>' + ref + '</strong>.</p>'
              : '<p style="margin:0 0 14px;font-size:14px;line-height:1.55;color:' + W.text + ';">The customer has been emailed reference <strong>' + ref + '</strong> and told we’ll contact them within 24 hours.</p>') +
            (sheetUrl
              ? '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
                  button_(esc_(sheetUrl), 'Open bookings sheet', W.ink, '#ffffff', W.ink) +
                '</tr></table>'
              : '') +
          '</td></tr>' +
        '</table>' +
      '</td></tr>' +

    '</table>' +

    '<table role="presentation" class="wp-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">' +
      '<tr><td class="wp-pad" align="center" style="padding:20px 32px 24px;font-family:' + font_() + ';font-size:12px;line-height:1.6;color:#9ca3af;">' +
        'Sent automatically by the booking form on <a href="' + W.siteUrl + '" style="color:' + W.green + ';text-decoration:none;">wipely.au</a>. Reply to this email to answer the customer directly.' +
      '</td></tr>' +
    '</table>' +

  '</td></tr></table>' +
'</body></html>';
}

function buildOwnerNotificationText(p, sheetUrl) {
  var price = Number(p.estimatedPrice);
  var lines = [
    'NEW WIPELY BOOKING ' + p.bookingRef,
    '',
    'Customer: ' + ((p.firstName || '') + ' ' + (p.lastName || '')).trim(),
    'Phone: ' + (p.phone || ''),
    'Email: ' + (p.email || ''),
    '',
    'Service: ' + (p.serviceLabel || p.serviceType || '') + (p.serviceType === 'regular_cleaning' && p.frequencyLabel ? ' (' + p.frequencyLabel + ')' : ''),
    'Preferred date: ' + (p.preferredDateLabel || p.preferredDate || ''),
    'Preferred time: ' + (p.preferredTimeLabel || p.preferredTime || ''),
    'Address: ' + (p.address || '') + (p.postalCode ? ' (' + p.postalCode + ')' : ''),
    'Property: ' + propertySummary_(p),
    'Extras: ' + (p.extrasLabels || (Array.isArray(p.extras) ? p.extras.join(', ') : p.extras || '')),
    'Pets: ' + (String(p.hasPets) === 'true' ? 'Yes' : 'No') + ' | Parking: ' + (String(p.hasParking) === 'true' ? 'Yes' : 'No'),
    'Notes: ' + (p.notes || ''),
    'Estimated total: ' + (isFinite(price) && price > 0 ? '$' + price.toFixed(2).replace(/\.00$/, '') : ''),
    ''
  ];
  if (p.customerEmailSent === false) {
    lines.push('WARNING: the confirmation email to the customer could not be sent. Please contact them directly.', '');
  }
  if (sheetUrl) lines.push('Bookings sheet: ' + sheetUrl);
  return lines.join('\n');
}

/** Sends a sample owner notification to OWNER_NOTIFY.to. Run from the editor to preview it. */
function testOwnerNotificationEmail() {
  var r = sendOwnerNotification({
    bookingRef: generateBookingRef_(),
    firstName: 'Sarah', lastName: 'Example',
    email: 'sarah@example.com', phone: '0412345678',
    serviceType: 'end_of_lease', serviceLabel: 'End of Lease Cleaning',
    preferredDate: '2026-12-15', preferredDateLabel: 'Monday 15 December 2026',
    preferredTime: 'morning', preferredTimeLabel: 'Morning (8am – 11am)',
    address: '12 Example Street, Richmond VIC 3121', postalCode: '3121',
    bedrooms: '3', bathrooms: '2', kitchens: '1', livingrooms: '1',
    extrasLabels: 'Oven Deep Clean, Carpet Steam Cleaning (2 carpets)',
    hasPets: 'true', hasParking: 'false',
    notes: 'Key is in the lockbox by the front door. Code 4821.',
    estimatedPrice: '489'
  }, typeof bookingSheetUrl_ === 'function' ? bookingSheetUrl_() : '');
  console.log(JSON.stringify(r));
}

// ---------- owner-email helpers ----------

function stat_(label, valueHtml, align) {
  return '<td class="wp-stat" valign="top" width="33%" align="' + align + '" style="font-family:' + font_() + ';">' +
    '<div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#a7f3d0;">' + label + '</div>' +
    '<div style="margin-top:4px;font-size:15px;font-weight:700;color:#ffffff;">' + valueHtml + '</div>' +
  '</td>';
}

function actionButton_(href, label, bg, color, border) {
  return '<td width="48%" align="center" style="border-radius:10px;background:' + bg + ';border:1px solid ' + border + ';">' +
    '<a href="' + href + '" style="display:block;padding:12px 8px;font-family:' + font_() + ';font-size:14px;font-weight:700;color:' + color + ';text-decoration:none;border-radius:10px;">' + label + '</a>' +
  '</td>';
}

/** "Morning (8am – 11am)" -> "Morning", for a short subject line. */
function shortTime_(label) {
  return String(label || '').replace(/\s*\(.*\)\s*$/, '');
}

function isEmail_(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
}

/** Australian number for a tel: link: 0412 345 678 -> +61412345678. */
function telNumber_(phone) {
  var d = String(phone).replace(/[^\d+]/g, '');
  if (d.charAt(0) === '0') return '+61' + d.slice(1);
  if (d.indexOf('61') === 0) return '+' + d;
  return d;
}

/** WhatsApp wants digits only with the country code: 0412345678 -> 61412345678. */
function waNumber_(phone) {
  return telNumber_(phone).replace(/\D/g, '');
}
