/**
 * Versanddienst für die Belege-App.
 * Empfängt ein PDF von der App und schickt es per E-Mail an das
 * Rechnungseingang-Postfach von Das Programm.
 *
 * Vor dem Bereitstellen die zwei Werte unten ausfüllen.
 */
const ZIEL = 'HIER_POSTFACH_ADRESSE_EINTRAGEN';   // z. B. belege@ihre-firma.de
const SCHLUESSEL = 'HIER_SCHLUESSEL_EINTRAGEN';   // gleicher Schlüssel wie in der App

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.key !== SCHLUESSEL) return antwort({ ok: false, error: 'Falscher Schlüssel' });
    if (!d.pdf || !d.name) return antwort({ ok: false, error: 'Kein PDF erhalten' });
    const pdf = Utilities.newBlob(Utilities.base64Decode(d.pdf), 'application/pdf', String(d.name).slice(0, 120));
    MailApp.sendEmail({
      to: ZIEL,
      subject: String(d.subject || d.name).slice(0, 200),
      body: 'Kaufbeleg aus der Belege-App.',
      attachments: [pdf]
    });
    return antwort({ ok: true, rest: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return antwort({ ok: false, error: String(err) });
  }
}

function doGet() {
  return antwort({ ok: true, info: 'Belege-Versand läuft' });
}

// Einmal im Editor ausführen, um die Berechtigung zu erteilen und eine Testmail zu senden.
function test() {
  MailApp.sendEmail(ZIEL, 'Kaufbeleg Test Belege-App', 'Test: der Versand funktioniert.');
}

function antwort(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
