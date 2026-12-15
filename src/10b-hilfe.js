"use strict";
/* Hilfe-Assistent: schwebender Button unten rechts («i»), Chatfenster mit Antworten,
   die auf die passende Stelle im Tool verweisen. Antworten richten sich nach der Rolle. */

/* Aktionen, die direkt aus dem Chat ausgeloest werden koennen */
const HILFE_F={
  termin:()=>openTermin(null,{}),
  tag:()=>openDay()
};

/* Wissensbasis.
   q  = Titel (Schaltflaeche bei Vorschlaegen)
   k  = Stichworte (Teilwoerter, kleingeschrieben); je laenger das Stichwort, desto mehr Gewicht
   r  = Rollen, fuer die der Eintrag gilt (gl, ad, id); ohne r fuer alle
   a  = Antwort (Text oder Funktion(rolle) -> Text)
   l  = Verweise: {t:"Beschriftung", h:"Ansicht"} oder {t:"Beschriftung", f:"Aktion"}
   top = erscheint als Vorschlag im Startfenster */
const HILFE_KB=[
 {q:"Begrüssung",k:["hallo","grüezi","guten tag","guten morgen","guten abend","servus","hey"],
  a:"Grüezi! Ich zeige Ihnen, wo Sie was finden und wie es geht. Wählen Sie unten ein Thema oder stellen Sie Ihre Frage."},

 {q:"Termin planen",r:["gl","ad"],top:true,k:["termin","planen","eintragen","besuch anlegen","neuer besuch","einplanen"],
  a:"Einen Termin planen Sie so: Im Cockpit auf «+ Termin» klicken oder im Kalender auf einen freien Platz klicken. Dann Firma, Datum, Zeit und Ziel des Termins eintragen und «Termin speichern» drücken.",
  l:[{t:"Cockpit öffnen",h:"cockpit"},{t:"Termin jetzt planen",f:"termin"}]},

 {q:"Protokoll schreiben",r:["gl","ad"],top:true,k:["protokoll","protokollieren","dokumentieren","nach dem besuch","gespräch erfassen","besuch erfassen"],
  a:"Nach dem Besuch erfassen Sie das Protokoll. Öffnen Sie den Termin im Cockpit oder im Kalender und klicken Sie auf «Protokoll». Pflicht sind der Gesprächsverlauf und die Angabe «Offerte möglich» (Ja, Später oder Nein). Termine ohne Protokoll sind im Kalender rot markiert.",
  l:[{t:"Cockpit öffnen",h:"cockpit"},{t:"Kalender öffnen",h:"kalender"}]},

 {q:"Tour im Umkreis planen",r:["gl","ad"],top:true,k:["tour","umkreis","umgebung","in der nähe","route","kunden exportieren","besucht markieren","abhaken"],
  a:"Touren planen Sie auf der Karte. Links bei «Tour im Umkreis» geben Sie Ihren Standort ein (z. B. Rorschach) und wählen den Radius in km. Mit «Umkreis anzeigen» sehen Sie die Firmen im Gebiet. Mit «Excel exportieren» laden Sie die Liste mit Adresse und Telefon herunter. Nach jedem Besuch haken Sie die Firma in der Liste ab.",
  l:[{t:"Karte öffnen",h:"karte"}]},

 {q:"Besuchstag planen",r:["gl","ad"],k:["besuchstag","tag planen","tagesplan","mehrere besuche"],
  a:"Mit «Besuchstag planen» schlägt das Tool die wichtigsten Firmen einer Region vor und ordnet sie zu einer kurzen Route. Die Termine tragen Sie danach mit einem Klick ein.",
  l:[{t:"Besuchstag planen",f:"tag"}]},

 {q:"Firma oder Kunde suchen",top:true,k:["firma","suchen","finden","kundennummer","kundennr","adresse"],
  a:"Oben im Suchfeld tippen Sie Firma, Ort, PLZ oder Kundennummer ein und wählen das Ergebnis aus. Im Firmenfenster sehen Sie Kontakt, Offerten und Verlauf. Von dort aus legen Sie Termin, Protokoll, Offerte oder Kontaktdaten an."},

 {q:"Kundenportal (Aussendienst)",r:["ad"],k:["kundenportal","portal"],
  a:"Das Kundenportal ist für den Aussendienst nicht vorgesehen. Anfragen aus dem Portal bearbeitet der Innendienst. Ihre eigenen Kunden finden Sie unter «Meine Kunden».",
  l:[{t:"Meine Kunden öffnen",h:"kunden"}]},

 {q:"Kunden ansehen",k:["kunden","kundenliste","meine kunden","a-kunde","eingeschlafen","priorität","excel"],
  a:(rl)=>rl==="ad"
   ? "Unter «Meine Kunden» sehen Sie Ihre Kunden und Interessenten, sortiert nach Priorität. Mit den Filtern finden Sie zum Beispiel fällige Wiedervorlagen oder noch nie besuchte Firmen. Mit «Als Excel» exportieren Sie die Liste."
   : "Unter «Kunden» finden Sie alle Firmen, sortiert nach Priorität. Mit den Filtern grenzen Sie ein, zum Beispiel auf A-Kunden oder eingeschlafene Kunden. Mit «Als Excel» exportieren Sie die Liste.",
  l:[{t:"Kunden öffnen",h:"kunden"}]},

 {q:"Offerten",top:true,k:["offerte","offerten","angebot","angebote","verloren","gewonnen"],
  a:"Offerten finden Sie unter «Offerten». Im Board verschieben Sie die Karten per Drag-and-Drop zwischen den Spalten. Eine Offerte entsteht automatisch, wenn im Besuchsprotokoll «Ja, Offerte» gewählt wird. Bei «Verloren» geben Sie einen Verlustgrund an.",
  l:[{t:"Offerten öffnen",h:"offerten"}]},

 {q:"Kundenportal",r:["gl","id"],top:true,k:["portal","kundenportal","kundenanfrage","anfragen","kapazität"],
  a:"Anfragen aus dem Kundenportal bearbeiten Sie unter «Kundenportal». Sie bestätigen einen Termin, schlagen einen anderen vor oder lehnen die Anfrage ab.",
  l:[{t:"Kundenportal öffnen",h:"portal"}]},

 {q:"Nachrichten und Teilen",top:true,k:["nachricht","chat","schreiben","teilen","frist","erledigt"],
  a:"Unter «Nachrichten» schreiben Sie direkt mit Kolleginnen und Kollegen. Firmen, Offerten oder Termine teilen Sie über «Teilen» im Firmenfenster oder bei Offerte und Termin. Aufträge mit Frist meldet der Empfänger mit «Erledigt».",
  l:[{t:"Nachrichten öffnen",h:"nachrichten"}]},

 {q:"Aufträge",r:["gl","ad"],k:["auftrag","aufträge","auftrag erteilen"],
  a:(rl)=>rl==="ad"
   ? "Aufträge der Geschäftsleitung sehen Sie im Cockpit unter «Aufträge für Sie». Mit «Erledigt» melden Sie den Auftrag zurück."
   : "Aufträge erteilen Sie in «Nachrichten» mit «Als Auftrag mit Frist» oder im Firmenfenster. Der Empfänger meldet den Auftrag mit «Erledigt». Erledigte Aufträge sehen Sie im Cockpit.",
  l:[{t:"Nachrichten öffnen",h:"nachrichten"}]},

 {q:"Kalender",r:["gl","ad","id"],top:true,k:["kalender","woche","monat","outlook","ics","termine anzeigen"],
  a:(rl)=>rl==="id"
   ? "Im Kalender sehen Sie die Termine des Teams als Woche oder Monat. Die Termine können Sie nur ansehen."
   : "Im Kalender sehen Sie Ihre Termine als Woche oder Monat. Mit einem Klick auf einen freien Platz erstellen Sie einen Termin. Einzelne Termine exportieren Sie als Datei für Outlook.",
  l:[{t:"Kalender öffnen",h:"kalender"}]},

 {q:"Cockpit",top:true,k:["cockpit","startseite","übersicht","heute","wochenziel","startansicht"],
  a:(rl)=>rl==="ad"
   ? "Ihr Cockpit zeigt die Termine von heute mit Route, Ihr Wochenziel, Aufträge der Geschäftsleitung, fällige Wiedervorlagen und die wichtigsten Kunden in Ihrem Gebiet."
   : rl==="id"
   ? "Das Cockpit zeigt die offenen und fälligen Offerten und den Eingang aus dem Kundenportal."
   : "Das Cockpit zeigt die Kennzahlen zum gewählten Zeitraum mit Vergleich zur Vorperiode, die Besuche pro Monat, Hinweise und die Zahlen jedes Mitarbeitenden.",
  l:[{t:"Cockpit öffnen",h:"cockpit"}]},

 {q:"Karte",k:["karte","landkarte","map"],
  a:"Die Karte zeigt die Firmen der Schweiz. Oben wählen Sie die Darstellung (Firmen, Besuche oder Gebiete). Eine Zahl im Kreis fasst mehrere Firmen zusammen; anklicken zoomt hinein.",
  l:[{t:"Karte öffnen",h:"karte"}]},

 {q:"Auswertung und Export",r:["gl","ad"],k:["auswertung","bericht","statistik","kennzahlen","zahlen","export"],
  a:(rl)=>rl==="ad"
   ? "Unter «Meine Auswertung» sehen Sie Ihre Besuche, Offerten und Gewinnquote. Die Berichte exportieren Sie als Excel."
   : "Unter «Auswertung & Export» wählen Sie Zeitraum, Mitarbeitende, Standort und Berichte aus. Die Vorschau zeigt das Ergebnis, die Excel-Datei enthält alle Blätter. Protokolle lassen sich gesammelt als PDF drucken.",
  l:[{t:"Auswertung öffnen",h:"auswertung"}]},

 {q:"Ansicht wechseln",k:["ich bin","ansicht","wechsle","wechseln","umschalten","rolle","als anderer","sehen was"],
  a:()=>hilfeCanSwitch()
   ? "Oben rechts bei «Ich bin» wählen Sie, wessen Ansicht Sie sehen wollen. So sehen Sie genau, was ein Mitarbeitender sieht."
   : "Ihre Ansicht ist fest auf Ihr Konto eingestellt. Nur die Geschäftsleitung und der Administrator können die Ansicht umschalten."},

 {q:"Darstellung hell oder dunkel",k:["dunkel","hell","darstellung","design","dark"],
  a:"Oben rechts wählen Sie die Darstellung: Hell, Dunkel oder «Auto» für die Einstellung Ihres Geräts."},

 {q:"Anmelden und Konto",k:["passwort","anmelden","login","konto","registrieren","bestätigung","abmelden","freigabe"],
  a:"Sie melden sich mit E-Mail und Passwort an. Ein neues Konto registrieren Sie selbst. Danach bestätigen Sie die E-Mail-Adresse, und die Geschäftsleitung gibt das Konto frei. Abmelden können Sie sich oben rechts."},

 {q:"Einstellungen und Team",r:["gl"],k:["einstellungen","team","mitarbeitende","wochenziel","standort","geschäftsleitung"],
  a:"Unter «Einstellungen» pflegen Sie das Team mit Farbe und Wochenziel, die Standorte und Schwesterfirmen, den Namen der Geschäftsleitung und die Innendienst-Liste.",
  l:[{t:"Einstellungen öffnen",h:"einstellungen"}]},

 {q:"Gebiete zuteilen",r:["gl"],k:["kanton","zuteilen","zuteilung","gebiet","gebiete","region"],
  a:"Gebiete teilen Sie auf der Karte zu: Im Modus «Gebiete» den Kanton anklicken, Mitarbeitende oder Standort wählen und «Zuteilen» drücken. Alternativ gibt es in den Einstellungen die Tabelle «Kantone zuteilen».",
  l:[{t:"Karte öffnen",h:"karte"},{t:"Einstellungen öffnen",h:"einstellungen"}]},

 {q:"Daten importieren",r:["gl"],k:["import","importieren","hochladen","marktliste","erp","csv"],
  a:"Den Import starten Sie in den Einstellungen. Dort laden Sie die Marktliste aller Sanitärfirmen oder die Kundenliste aus dem ERP hoch (Excel oder CSV). Eine Excel-Vorlage gibt es im Dialog.",
  l:[{t:"Einstellungen öffnen",h:"einstellungen"}]},

 {q:"Hilfe",k:["hilfe","help","was kann","anleitung","wie funktioniert","wie geht"],
  a:"Fragen Sie mich einfach in Ihren Worten, zum Beispiel «Wie plane ich einen Termin?» oder «Wie exportiere ich Kunden für eine Tour?». Ich zeige Ihnen dann die passende Stelle im Tool."}
];

const hilfeCanSwitch=()=>isGL()||(typeof isBoss==="function"&&isBoss());
const hilfeAllowed=(e,rl)=>!e.r||e.r.includes(rl);

function hilfeNorm(s){return String(s||"").toLowerCase().replace(/ß/g,"ss").replace(/[.,;:!?()"«»'’\-\/]/g," ").replace(/\s+/g," ").trim()}

/* Stichwort trifft, wenn es am Wortanfang steht (z. B. «termin» trifft «Termine», «teilen» trifft nicht «zuteilen») */
function hilfeHit(n,k){const re=new RegExp("(^|\\s)"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));return re.test(n)}

/* Sucht die passendste Antwort. Liefert null, wenn nichts passt. */
function hilfeFind(q){const n=hilfeNorm(q);if(!n)return null;const rl=role().t;
  const c=HILFE_KB.filter(e=>hilfeAllowed(e,rl))
    .map(e=>({e,s:e.k.reduce((a,k)=>a+(hilfeHit(n,k)?k.length:0),0)}))
    .filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
  return c.length?{best:c[0].e,others:c.slice(1,3).map(x=>x.e)}:null}

function hilfeTopics(){const rl=role().t;return HILFE_KB.filter(e=>e.top&&hilfeAllowed(e,rl)).slice(0,8)}

/* Baut Antwort-Text und Verweise fuer einen Eintrag; Verweise nur, wenn die Ansicht fuer die Rolle existiert */
function hilfeBuild(e){const rl=role().t;
  const t=typeof e.a==="function"?e.a(rl):e.a;
  const navOk=new Set(navItems().map(x=>x[0]));
  const links=(e.l||[]).filter(x=>x.f?!!HILFE_F[x.f]:navOk.has(x.h));
  return{t,links}}

/* DOM-Helfer ohne innerHTML */
function hlEl(tag,attrs,...kids){const e=document.createElement(tag);
  Object.entries(attrs||{}).forEach(([k,v])=>{if(k==="class")e.className=v;else if(k==="on")Object.entries(v).forEach(([ev,fn])=>e.addEventListener(ev,fn));else e.setAttribute(k,v)});
  kids.flat().forEach(c=>{if(c==null||c===false)return;e.append(c instanceof Node?c:document.createTextNode(String(c)))});
  return e}

function hlLogEl(){return $("hlLog")}
function hlScroll(){const l=hlLogEl();l.scrollTop=l.scrollHeight}
function hlUser(t){hlLogEl().append(hlEl("div",{class:"hl-msg user"},t));hlScroll()}
function hlRun(l){if(l.f)HILFE_F[l.f]();else go(l.h)}

function hlBot(text,links,chips){
  const wrap=hlEl("div",{class:"hl-bot"},hlEl("div",{class:"hl-msg bot"},text));
  if(links&&links.length)wrap.append(hlEl("div",{class:"hl-links"},links.map(l=>hlEl("button",{type:"button",class:"btn sm pri",on:{click:()=>hlRun(l)}},l.t))));
  if(chips&&chips.length)wrap.append(hlEl("div",{class:"hl-chips"},chips.map(c=>hlEl("button",{type:"button",class:"hl-chip",on:{click:()=>hlAnswer(c,c.q)}},c.q))));
  hlLogEl().append(wrap);hlScroll()}

/* Antwort auf einen bestimmten Eintrag (Vorschlag oder Treffer) */
function hlAnswer(e,userText){hlUser(userText);
  const b=hilfeBuild(e);
  hlBot(b.t,b.links,[])}

/* Freie Frage */
function hlAsk(q){const t=String(q||"").trim();if(!t)return;hlUser(t);
  const f=hilfeFind(t);
  if(!f){hlBot("Dazu habe ich leider noch keine Antwort. Versuchen Sie es mit anderen Worten oder wählen Sie ein Thema:",[],hilfeTopics());return}
  const b=hilfeBuild(f.best);
  hlBot(b.t,b.links,f.others)}

function hlWelcome(){const l=hlLogEl();l.innerHTML="";l.dataset.role=role().t;
  hlBot("Grüezi! Ich zeige Ihnen, wo Sie was finden. Wählen Sie ein Thema oder stellen Sie Ihre Frage.",[],hilfeTopics())}

function hlOpen(open){const p=$("hlPanel"),b=$("hlBtn");
  p.hidden=!open;b.setAttribute("aria-expanded",open?"true":"false");
  if(open){if(hlLogEl().dataset.role!==role().t)hlWelcome();setTimeout(()=>$("hlIn").focus(),0)}}

/* Einmal beim Start aufrufen (steht in 11-start.js) */
function initHilfe(){if($("hlBtn"))return;
  const btn=hlEl("button",{id:"hlBtn",class:"hl-btn",type:"button","aria-label":"Hilfe öffnen","aria-expanded":"false",title:"Hilfe: Wo finde ich was?",on:{click:()=>hlOpen($("hlPanel").hidden)}},"i");
  const panel=hlEl("section",{id:"hlPanel",class:"hl-panel",role:"dialog","aria-label":"Hilfe-Assistent",hidden:""},
    hlEl("header",{class:"hl-head"},hlEl("b",{},"Hilfe-Assistent"),hlEl("span",{class:"hint"},"Wo finde ich was?"),
      hlEl("button",{class:"hl-x",type:"button","aria-label":"Schliessen",on:{click:()=>hlOpen(false)}},"×")),
    hlEl("div",{id:"hlLog",class:"hl-log","aria-live":"polite"}),
    hlEl("form",{id:"hlForm",class:"hl-form",on:{submit:e=>{e.preventDefault();const i=$("hlIn");const v=i.value;i.value="";hlAsk(v)}}},
      hlEl("input",{id:"hlIn",type:"text",placeholder:"Ihre Frage, z. B. Wie plane ich einen Termin?",autocomplete:"off",maxlength:"200","aria-label":"Ihre Frage"}),
      hlEl("button",{class:"btn pri",type:"submit"},"Senden")));
  document.body.append(btn,panel);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("hlPanel").hidden&&!document.querySelector("dialog[open]"))hlOpen(false)});
}
