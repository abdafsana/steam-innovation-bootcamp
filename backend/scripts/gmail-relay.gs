// STEAM Bootcamp email sender: sends the backend's emails from YOUR Gmail.
// Render's free plan blocks SMTP, so the backend posts each email here over HTTPS instead.
//
// Setup (once):
//  1. Open https://script.google.com while signed in to the Gmail that should send, click "New project".
//  2. Delete what is there, paste this whole file, and save.
//  3. Project Settings (gear) > Script Properties > Add property:
//        RELAY_SECRET = the same long random text you put in Render as GMAIL_RELAY_SECRET
//  4. Deploy > New deployment > type "Web app":
//        Execute as: Me        Who has access: Anyone
//     Allow the permissions Google asks for (sending email as you).
//  5. Copy the Web app URL (ends with /exec) into Render as GMAIL_RELAY_URL.
// After changing this code: Deploy > Manage deployments > edit > Version: New version.

function doPost(e) {
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var secret = PropertiesService.getScriptProperties().getProperty('RELAY_SECRET');
    var m = JSON.parse(e.postData.contents);
    if (!secret || secret.length < 32 || m.secret !== secret) return out({ ok: false, error: 'forbidden' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.to || '')) return out({ ok: false, error: 'bad address' });

    var inline = {}, files = [];
    (m.attachments || []).forEach(function (a) {
      var blob = Utilities.newBlob(Utilities.base64Decode(a.base64), a.type || 'image/png', a.filename);
      if (a.cid) inline[a.cid] = blob;
      files.push(blob.copyBlob().setName(a.filename));
    });
    GmailApp.sendEmail(m.to, m.subject, m.text || '', {
      htmlBody: m.html,
      name: m.fromName || 'STEAM Innovation Bootcamp',
      inlineImages: inline,
      attachments: files,
    });
    return out({ ok: true, left: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  }
}
