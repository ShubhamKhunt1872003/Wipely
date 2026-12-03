/**
 * Wipely booking form receiver (Google Apps Script web app).
 *
 * Replaces the existing doPost in the Apps Script project. It needs
 * BookingConfirmationEmail.gs in the same project, for sendBookingConfirmation and
 * generateBookingRef_. See apps-script/README.md.
 *
 * Changes from the previous version:
 *  - Saves the booking reference, preferred date and preferred time in new columns S–U.
 *    Columns A–R are unchanged, so existing sheet rows still line up.
 *  - Puts the booking reference in the owner's email subject and body.
 *  - Sends the customer a branded confirmation email.
 *  - Returns bookingRef and emailSent so the website can show them.
 *  - Email problems (e.g. the daily quota) no longer turn a saved booking into an
 *    error. Before, the customer saw "failed" and booked again, creating a duplicate row.
 */
function doPost(e) {
  try {
    var sheet = SpreadsheetApp
      .openById('1yv0EJsDKquUZX-YeCcN4wfd_jq4KQKqT4k4CLjhGz3M')
      .getSheetByName('Wipely'); // Change to your sheet name

    var payload = {};
    if (e.postData && e.postData.type === 'application/json') {
      payload = JSON.parse(e.postData.contents);
    } else {
      payload = e.parameter || {};
      if (typeof payload.extras === 'string') {
        try {
          var maybe = JSON.parse(payload.extras);
          if (Array.isArray(maybe)) payload.extras = maybe;
        } catch (_) {
          payload.extras = payload.extras.split(',').map(function (s){return s.trim();});
        }
      }
      if (!Array.isArray(payload.extras)) payload.extras = [];
    }

    // The website sends a reference (src/lib/bookingRef.ts). Create one only if it's
    // missing, e.g. for an old cached copy of the site.
    var bookingRef = payload.bookingRef || generateBookingRef_();
    payload.bookingRef = bookingRef;

    function asBool(v){ return (v === true || v === 'true' || v === 'on' || v === 1 || v === '1'); }
    var row = [
      new Date(),                                                         // A  Timestamp
      payload.serviceType || '',                                          // B
      payload.frequency || '',                                            // C
      Number(payload.bedrooms || 0),                                      // D
      Number(payload.bathrooms || 0),                                     // E
      payload.postalCode || '',                                           // F
      payload.address || '',                                              // G
      payload.firstName || '',                                            // H
      payload.lastName || '',                                             // I
      payload.email || '',                                                // J
      payload.phone || '',                                                // K
      asBool(payload.hasPets),                                            // L
      asBool(payload.hasParking),                                         // M
      payload.notes || '',                                                // N
      (Array.isArray(payload.extras) ? payload.extras.join(', ') : ''),   // O
      payload.estimatedPrice || '',                                       // P
      payload.submittedAt || new Date().toISOString(),                    // Q
      payload.source || 'wipely-booking',                                 // R
      bookingRef,                                                         // S  Booking Ref (new)
      payload.preferredDateLabel || payload.preferredDate || '',          // T  Preferred Date (new)
      payload.preferredTimeLabel || payload.preferredTime || ''           // U  Preferred Time (new)
    ];

    sheet.appendRow(row);

    // ---- Owner notification. The booking is already saved, so a failure here is logged, not returned.
    try {
      var owner = "wipelycleaning@gmail.com"; // CHANGE THIS
      var subject = "New Wipely Inquiry – " + bookingRef;
      var body =
        "New Wipely Inquiry\n\n" +
        "Booking Ref: " + bookingRef + "\n" +
        "Name: " + (payload.firstName || '') + " " + (payload.lastName || '') + "\n" +
        "Email: " + (payload.email || '') + "\n" +
        "Phone: " + (payload.phone || '') + "\n" +
        "Postal Code: " + (payload.postalCode || '') + "\n" +
        "Address: " + (payload.address || '') + "\n" +
        "Service: " + (payload.serviceLabel || payload.serviceType || '') + " | " + (payload.frequency || '') + "\n" +
        "Preferred Date: " + (payload.preferredDateLabel || payload.preferredDate || '') + "\n" +
        "Preferred Time: " + (payload.preferredTimeLabel || payload.preferredTime || '') + "\n" +
        "Bedrooms: " + (payload.bedrooms || 0) + " | Bathrooms: " + (payload.bathrooms || 0) + "\n" +
        "Extras: " + (payload.extrasLabels || (Array.isArray(payload.extras) ? payload.extras.join(', ') : '')) + "\n" +
        "Estimated Price: " + (payload.estimatedPrice || '') + "\n" +
        "Notes: " + (payload.notes || '') + "\n" +
        "Submitted At: " + (payload.submittedAt || '') + "\n";

      MailApp.sendEmail({
        to: owner,
        subject: subject,
        body: body,
        replyTo: payload.email || owner // "Reply" in Gmail goes straight to the customer
      });
    } catch (ownerErr) {
      console.error('Owner notification failed for ' + bookingRef + ': ' + ownerErr);
    }

    // ---- Customer confirmation (BookingConfirmationEmail.gs). Never throws.
    var customerMail = sendBookingConfirmation(payload);

    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        message: "Submission received successfully",
        bookingRef: bookingRef,
        emailSent: customerMail.sent
      }))
      .setMimeType(ContentService.MimeType.TEXT);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        error: err.message || 'An unknown error occurred'
      }))
      .setMimeType(ContentService.MimeType.TEXT);
  }
}
