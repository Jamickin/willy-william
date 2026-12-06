/**
 * Resolute Beauty Spa: booking log for Google Sheets.
 *
 * The website sends every booking here at the moment the client taps
 * "Send booking" (WhatsApp or SMS). Each booking becomes one row, and
 * William uses the Sheet (or the Google Sheets app on his phone) as his
 * list of bookings.
 *
 * Setup (once, in William's Google account): see HANDOFF.md, step 4.
 *   1. Make a new Google Sheet. Extensions > Apps Script, paste this file.
 *   2. Run `setup` once (it asks for permission to edit this Sheet).
 *   3. Deploy > New deployment > Web app.
 *      Execute as: Me. Who has access: Anyone.
 *   4. Copy the web app URL (ends in /exec) into js/data.js as bookingSheetUrl.
 *
 * This file is not part of the website: scripts/build.js leaves it out.
 */

var SHEET_NAME = 'Bookings';
var HEADERS = ['Received', 'Ref', 'Status', 'Name', 'Phone', 'Treatments',
               'Date', 'Time', 'Duration', 'Total', 'Note', 'Sent by'];
var STATUSES = ['New', 'Confirmed', 'Done', 'No-show', 'Cancelled'];

/** Run once from the editor: makes the Bookings tab, header and Status dropdown. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME, 0);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#f3ece4');
  sh.setFrozenRows(1);
  // Phone and Ref as plain text, so "081..." keeps its leading 0.
  sh.getRange('B:B').setNumberFormat('@');
  sh.getRange('E:E').setNumberFormat('@');
  sh.getRange('A:A').setNumberFormat('ddd d mmm yyyy, hh:mm');
  sh.getRange('C2:C').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sh.setColumnWidth(6, 320);
  sh.setColumnWidth(11, 240);
}

/** The website posts a booking here. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var b = JSON.parse(e.postData.contents);
    // Ignore anything that isn't a booking from the site.
    if (!/^RB\d{4}-\d{4}$/.test(String(b.ref || ''))) return reply('ignored');

    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME); }

    // One row per booking: if the client sends the same booking twice, skip it.
    var last = sh.getLastRow();
    if (last > 1) {
      var refs = sh.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < refs.length; i++) if (refs[i][0] === b.ref) return reply('duplicate');
    }

    sh.appendRow([
      new Date(), b.ref, 'New', clean(b.name), clean(b.phone), clean(b.treatments),
      clean(b.date), clean(b.time), clean(b.duration), clean(b.total), clean(b.note), clean(b.channel)
    ]);
    return reply('ok');
  } finally {
    lock.releaseLock();
  }
}

/** Opening the URL in a browser just shows that it is running. */
function doGet() { return reply('Resolute booking log is running.'); }

// Text from the public form: cap the length, and stop Sheets reading it as a formula.
function clean(v) {
  var s = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT);
}
