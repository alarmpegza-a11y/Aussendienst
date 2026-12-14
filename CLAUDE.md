# PE Aussendienst-Tool

Web-Tool für den Verkauf der **PE Fabrikation AG** (Vorfabrikation von Geberit-GIS-Vorwandelementen und PE-Rohrleitungen/Abläufen, Standorte Lachen, Oberentfelden und Manno, dazu Schwesterfirmen).
Das Tool bündelt Marktkarte, Kundenbetreuung, Besuchsplanung, Besuchsprotokolle, Offerten, Auswertungen und interne Nachrichten. Es ist mit dem Kundenportal (`PE_Kundenportal.html`) verknüpft.

Stand: Prototyp für die Präsentation bei der Geschäftsleitung. Läuft komplett im Browser, ohne Server. Daten liegen im `localStorage`. Demo-Firmen und Demo-Aktivitäten sind eingebaut.

**Sprache:** Oberfläche und Texte immer in Schweizer Hochdeutsch (kein «ß», Anführungszeichen «…», Zahlen `1'234`, Datum `14.12.2026`, Währung `CHF`).

---

## Schnellstart

- **Entwickeln:** `index.html` direkt im Browser öffnen (Doppelklick). Alle Dateien werden lokal geladen, nur die Schriften kommen von Google Fonts.
- **Eine einzige Datei bauen** (zum Verschicken oder für den Desktop):
  ```bash
  python3 build.py   # schreibt dist/PE_Aussendienst.html
  ```
- **Mit Kundenportal testen:** `PE_Kundenportal.html` im selben Ordner und im selben Browser öffnen. Beide teilen sich den `localStorage` (Präfix `pelink_`). Demo-Kundennummer: `0001` (Hans Ziegler, Lachen).
- **Daten zurücksetzen:** In den DevTools `localStorage` leeren (Schlüssel `pe5_*` und `pelink_*`).

Es gibt kein Build-System, kein npm und kein Framework: reines HTML, CSS und Vanilla-JavaScript. So bleibt das bitte, solange nichts anderes entschieden ist.

---

## Dateistruktur

```
pe-aussendienst/
├── CLAUDE.md                 ← diese Datei
├── index.html                ← Grundgerüst: Layout, alle Dialoge, lädt die Skripte in fester Reihenfolge
├── build.py                  ← fügt alles zu dist/PE_Aussendienst.html zusammen
├── PE_Kundenportal.html      ← Kundenportal (separates Tool, nur zum Testen der Verknüpfung)
├── src/
│   ├── styles.css            ← gesamtes Styling, Design-Tokens, hell/dunkel
│   ├── pe-link.js            ← gemeinsamer Speicher mit dem Kundenportal (Kunden, Anfragen, Kapazitäten)
│   ├── 01-grundlagen.js      ← Helfer, Speicher, Konfiguration, Rollen, Firmen, Demo-Daten, Indizes, Priorität, Kennzahlen, PDF, Downloads, Theme
│   ├── 02-navigation-cockpit.js
│   ├── 03-karte.js
│   ├── 04-kalender.js
│   ├── 05-kunden-offerten.js
│   ├── 06-auswertung.js
│   ├── 07-einstellungen.js
│   ├── 08-kundenportal.js    ← Koordination der Portal-Anfragen
│   ├── 09-nachrichten.js
│   ├── 10-dialoge.js         ← Firmenfenster, Suche, Termin, Protokoll, Offerte, Kontakt, Besuchstag, Portal-Zugang, Import
│   └── 11-start.js           ← globale Events und App-Start
├── data/
│   ├── geo.js                ← const GEO: Kantone und Seen (GeoJSON, WGS84, vereinfacht)
│   └── plz.js                ← const PLZ: [PLZ, Breite, Länge, Ort, Kanton] für alle Schweizer PLZ
├── vendor/                   ← Leaflet 1.9.4 und SheetJS (xlsx) 0.18.5, lokal
└── dist/PE_Aussendienst.html ← Build-Ergebnis, nicht von Hand bearbeiten
```

**Wichtig zur Architektur:** Alle `src/*.js` sind klassische Skripte (keine ES-Module). Sie teilen sich den globalen Gültigkeitsbereich und werden in der Reihenfolge der Nummern geladen. Funktionen aus späteren Dateien dürfen in früheren nur **zur Laufzeit** aufgerufen werden, nicht beim Laden. Neuer Code, der beim Start laufen muss, gehört in `11-start.js`. Neue Dateien in `index.html` an der richtigen Stelle eintragen.

---

## Rollen

Oben rechts bei «Ich bin» umschaltbar (gespeichert in `pe5_me`). Rolle wird über `role()` ermittelt: `isGL()`, `isAD()`, `isID()`, Name über `myName()`.

| Rolle | Wer | Sieht / darf |
|---|---|---|
| Geschäftsleitung (`GL`) | Daniele Porcella (Name in Einstellungen änderbar, `config.glName`) | Alles. Cockpit Verkauf, Kantone zuteilen, Firmen zuteilen, Aufträge erteilen, Auswertung aller Mitarbeiter, Einstellungen |
| Aussendienst (`AD:<Name>`) | Team aus `config.team` | Mein Cockpit, eigener Kalender, Karte (Standard: eigenes Gebiet), meine Kunden, eigene Offerten, eigene Auswertung, Nachrichten |
| Innendienst (`ID:<Name>`) | `config.buero` (Offertenbüro, Koordination) | Cockpit Innendienst, Offerten, Kundenportal, Kalender (nur lesen), Nachrichten |

Menüpunkte pro Rolle: `navItems()` in `02-navigation-cockpit.js`.

---

## Bereiche (Ansichten)

Routing über `location.hash` (`#cockpit`, `#nachrichten`, `#kalender`, `#karte`, `#kunden`, `#offerten`, `#portal`, `#auswertung`, `#einstellungen`). Zuordnung in `VIEWS`, Render-Funktion in `renderCurrent()`.

- **Cockpit**
  - GL: Kennzahlen pro Zeitraum mit Vergleich zur Vorperiode, Balkendiagramm «Besuche pro Monat» (SVG, gestapelt nach Mitarbeiter), automatische Hinweise (`insightsGL`), Team-Tabelle mit Wochenziel, erteilte Aufträge, Rückmeldungen aus Besuchen, gewonnene Offerten.
  - Aussendienst: Termine heute mit Google-Maps-Route, Wochenziel, offene Aufträge der GL, Wiedervorlagen, «Passt zu Ihren Terminen», Top-Priorität im Gebiet.
  - Innendienst: fällige Offerten, Kundenportal-Eingang.
- **Nachrichten:** Chat pro Person. Anhänge (Firma, Offerte, Besuch) über «Teilen» im Firmenfenster, bei Offerten und Terminen. GL kann Nachrichten als **Auftrag mit Frist** senden, der Empfänger meldet «Erledigt». Löschen: eigene für alle, fremde nur für sich.
- **Kalender:** Ansichten Team (nur GL/ID), Woche, Monat. Klick auf freien Platz erstellt Termin. Termine ohne Protokoll nach dem Termin = rot («Protokoll fehlt», `isMiss`). Export einzelner Termine als `.ics` für Outlook.
- **Karte** (Leaflet, keine Kacheln, nur eigene Schweiz-Geometrie): Modi Firmen, Besuche, Gebiete (nur GL). Firmen werden nach Bildschirmraster zu Gruppen mit Zahl und farbigem Ring (conic-gradient) zusammengefasst, ab Zoom 11 einzelne Punkte. Kantone sind nach Aussendienst-Gebiet oder Standort-Region eingefärbt.
- **Kunden:** sortierbare Tabelle mit Priorität, Filtern und Excel-Export.
- **Offerten:** Board (Pendent, In Bearbeitung, Versendet, Gewonnen, Verloren; Drag-and-Drop) und Liste. Verlustgrund bei «Verloren».
- **Kundenportal:** Eingang der Portal-Anfragen (bestätigen, anderen Termin vorschlagen, ablehnen), Kapazitätskalender, Portal-Kunden, Portal-Einstellungen.
- **Auswertung & Export:** Filter (Zeitraum, Mitarbeiter, Standort, Kanton, Status, nur kritische Rückmeldungen), Berichte ankreuzen (`REPORTS`), Spalten wählen, Vorschau, Excel mit allen Blättern plus Info-Blatt. Protokolle gesammelt als PDF.
- **Einstellungen (GL):** Team mit Farbe und Wochenziel, Standorte und Schwesterfirmen, Name GL, Innendienst, «eingeschlafen nach X Monaten», Demo-Daten ein/aus, Import, Sicherung, Tabelle «Kantone zuteilen».

**Firmenfenster** (rechte Schublade, `openFirm(f)` / `renderDrawer()`): Aktionen Termin, Protokoll, Offerte, Kontakt, Teilen, Auftrag erteilen (GL); Priorität mit Begründung; Zuteilung Aussendienst/Standort/Kundenstatus (GL); Kontakt; Zahlen; Kundenportal-Zugang; Offerten; Verlauf.

**Besuchsprotokoll** (`openProt`): Gesprächspartner, Themen, Verlauf (Pflicht), «Was lief nicht gut», Anmerkungen, Wünsche, Interesse, **Offerte möglich: Ja / Später / Nein (mit Grund)** (Pflicht). «Ja» erzeugt automatisch eine Offerte im Board. PDF über unsichtbares `<iframe id="printFrame">` und Browser-Druckdialog (`printProtocols`).

**Besuchstag planen** (`openDay`): wählt die wichtigsten Firmen einer Region (nach Priorität minus Distanz), Reihenfolge per Nearest-Neighbour, Zeiten mit Fahrzeit (Luftlinie × 1,3 bei 55 km/h), respektiert bestehende Termine, trägt sie als Termine ein.

---

## Datenmodell

### Speicher

`Store` in `01-grundlagen.js` abstrahiert den Speicher:
- Ist die App als Claude-Artifact mit `db`-Capability geöffnet (`window.claude.use("db")`), werden Sammlungen dort gespeichert (Echtzeit über `onSnapshot`).
- Sonst `localStorage` mit Präfix **`pe5_`**. Mehrere Tabs synchronisieren sich über das `storage`-Event (`11-start.js`).

Dieser Wechsel ist die Stelle, an der später Firebase/Firestore oder eine eigene API angeschlossen wird: `Store.init`, `Store.put`, `Store.putConfig`, `Store.putAssign` ersetzen, Rest bleibt.

| Schlüssel / Sammlung | Inhalt |
|---|---|
| `pe5_config` (`S.config`) | `team[{name,color,ziel}]`, `buero[]`, `werke[{name,plz,prod}]`, `regAD{Kanton→Mitarbeiter}`, `regWerk{Kanton→Standort}`, `months`, `demoAct`, `glName` |
| `pe5_assign` (`S.assign`) | `{firmId:{ad?,werk?}}` manuelle Abweichungen pro Firma |
| `pe5_crm` (`S.crm`) | `{firmId:{int, intAt, stOv, info:{str,tel,email,web,kontakt}}}` |
| `pe5_visits` (`S.visits`) | Termine/Besuche (siehe unten) |
| `pe5_offers` (`S.offers`) | Offerten (siehe unten) |
| `pe5_msgs` (`S.msgs`) | Nachrichten (siehe unten) |
| `pe5_firms` | importierte Firmenliste (sonst Demo-Firmen) |
| `pe5_me`, `pe5_theme` | gewählte Rolle, Darstellung (`light`/`dark`/`auto`) |

### Objekte

```js
// Firma (zur Laufzeit angereichert durch enrich(f))
{ id, name, str, plz, ort, kt, lat, lng, kdnr, last /*ms*/, umsatz, tel, email, web, demo,
  // berechnet: ad, adAuto, adMan, werk, werkAuto, werkMan, werkKm, status ('aktiv'|'schlaf'|'nicht'), stAuto, aKunde }

// Besuch / Termin
{ id, firmId, ad, date:'YYYY-MM-DD', from:'08:00', to:'09:00', art, ziel,
  status:'geplant'|'erledigt'|'abgesagt', offerId?, createdBy, createdAt,
  protocol?: { partner, themen[], verlauf, neg, anm, wunsch, int:0-3, offerte:'ja'|'spaeter'|'nein',
               grund, objekt, wert, next, due, savedAt, by } }

// Offerte
{ id, nr:'OF-YYMMDD-XXXX', firmId, firmName, ort, ad, visitId?, portalReq?, objekt, text, werk, frist,
  betrag, prio:'normal'|'hoch', status:'pendent'|'bearbeitung'|'versendet'|'gewonnen'|'verloren',
  bearbeiter, termin, lost, createdAt, closedAt, log:[{t,by,txt}] }

// Nachricht
{ id, from, to, text, att?:{t:'firm'|'offer'|'visit', id}, task?:{due, done, doneAt},
  createdAt, readBy:{name:true}, hidden:{name:true}, deleted? }
```

Zuteilung einer Firma: manuelle Zuteilung (`S.assign`) vor Kanton-Zuteilung (`config.regAD` / `config.regWerk`). Ohne Regel beim Standort: nächstgelegener Standort.
Kundenstatus: manuell (`crm.stOv`) vor automatisch: Bestellung innerhalb `config.months` → aktiv, älter → eingeschlafen, keine Kundennummer → Nicht-Kunde. A-Kunde = aktiv mit Umsatz ≥ CHF 50'000.

### Indizes und Demo-Daten

- `reindex()` baut `VIS`, `OFF`, `vByFirm`, `oByFirm` neu auf und leert den Prioritäts-Cache. Nach jedem Schreiben aufrufen (macht `Store.put` automatisch).
- Demo-Besuche/-Offerten (`DV`, `DO`) und Demo-Nachrichten (`DM`) werden deterministisch aus den Demo-Firmen erzeugt (`genDemo`, `genDemoMsgs`), nur wenn `config.demoAct` und Demo-Firmen aktiv sind. Sie werden **nie gespeichert**. Wird ein Demo-Objekt bearbeitet, entsteht eine echte Kopie (Feld `demo` wird entfernt).
- `vById(id)` / `oById(id)` suchen zuerst in echten, dann in Demo-Daten.

### Priorität (`prio(f)`)

Punktesystem mit Begründungen (`why[]`), Stufen: ≥ 50 hoch, ≥ 25 mittel, > 0 tief. Plus-Punkte u. a. für fällige Wiedervorlage, Interesse ohne offene Offerte, versendete Offerte ohne Entscheid > 14 Tage, eingeschlafen (mehr bei hohem früherem Umsatz), A-Kunde lange nicht besucht, nie besuchte Firma. Minus-Punkte für kein Interesse, kürzlich besucht, bereits geplanter Termin.

### Verknüpfung Kundenportal (`pe-link.js`)

Gemeinsame Schlüssel `pelink_config` (Vorlaufzeit, Kapazität pro Tag, gesperrte Tage), `pelink_customers` (Portal-Kunden mit Kundennummer und Objekten), `pelink_requests` (Termine und Anfragen der Kunden). Offertanfragen aus dem Portal werden in `syncPortalOffers()` zu Offerten im Board; Statusänderungen gehen per `mirrorOffer()` zurück ans Portal. Schweizer Feiertage über `lkHoliday()`.

---

## Gestaltung

- Design-Tokens als CSS-Variablen in `styles.css` (`--bg`, `--panel`, `--ink`, `--muted`, `--pe` = PE-Blau, `--ok`, `--warn`, `--bad`, Kartenfarben `--map*`). Hell/Dunkel über `:root[data-theme]` und `prefers-color-scheme`; `applyTheme()` setzt zusätzlich `data-mode` für Karten-JS.
- Schrift Barlow / Barlow Semi Condensed.
- Farben der Mitarbeiter kommen aus `config.team[].color` (`adColor`), Standorte über `werkColor`.
- In der hellen Ansicht auf Kontrast achten: Text immer `--ink` oder `--muted`, nie helle Farben auf weissem Grund.
- Mobil: unter 860 px Navigation oben, Karte über der Seitenleiste, Firmenfenster als Sheet von unten.

---

## Bekannte Grenzen

- Kein echter Login, keine Rechteprüfung: die Rolle wird nur ausgewählt.
- Daten nur im Browser (`localStorage`), nicht zwischen Geräten geteilt. Ab ca. 5 MB ist der Speicher voll.
- Firmenliste ist Demo (rund 3'200 generierte Firmen ohne Adressen). Echte Daten per Import (Excel/CSV, Spalten siehe Import-Dialog).
- Firmen werden über die PLZ platziert (Ortsmitte mit kleiner Streuung), nicht über die genaue Adresse.
- Fahrzeiten bei der Tagesplanung sind geschätzt (Luftlinie).
- PDF über den Druckdialog des Browsers, keine direkte PDF-Erzeugung.

---

## Nächste Schritte (Vorschlag)

1. **Gemeinsame Datenbank und Login** (z. B. Firebase Auth + Firestore, Daten in der EU): `Store` umbauen, Rollen serverseitig absichern.
2. **ERP-Anbindung**: Kundenliste, Umsatz und letzte Bestellung automatisch übernehmen.
3. **Echte Marktliste** aller Sanitärfirmen importieren, Adressen geokodieren (swisstopo-API).
4. **Kundenportal** an dieselbe Datenbank hängen (statt `localStorage`).
5. Benachrichtigungen (E-Mail/Push) für Aufträge, Wiedervorlagen und Portal-Anfragen.
6. Echte Fahrzeiten über einen Routing-Dienst.

---

## Arbeitsweise mit Claude Code

- Änderungen in `src/` und `index.html` machen, danach `python3 build.py` für die Einzeldatei.
- Nach Änderungen im Browser testen: alle Ansichten in allen drei Rollen durchklicken, Konsole auf Fehler prüfen, hell und dunkel ansehen.
- Benutzereingaben immer mit `esc()` ausgeben, nie direkt per `innerHTML`.
- Datumswerte intern als `YYYY-MM-DD` (lokale Zeit, `iso()` / `today()`), Zeitstempel als Millisekunden.
- Keine neuen externen Abhängigkeiten ohne Rückfrage; wenn nötig, lokal in `vendor/` ablegen.
