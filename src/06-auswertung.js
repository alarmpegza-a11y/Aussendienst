"use strict";
/* Auswertung & Excel-Export */
/* ================= Auswertung & Export ================= */
const A={from:"",to:"",perK:"y",ad:"",werk:"",kt:"",st:"",reps:["team","besuche","kunden"],active:"team",cols:{},onlyNeg:false};
const fv=v=>byId.get(v.firmId)||{name:"?",plz:"",ort:"",kt:"",status:"nicht",ad:"",werk:""};
const REPORTS={
 team:{n:"Aussendienst-Übersicht",d:"Pro Mitarbeiter: Besuche, Kunden, Offerten, Erfolg",unit:"ad",cols:[
  {k:"ad",l:"Mitarbeiter",g:r=>r.ad},{k:"visits",l:"Besuche",g:r=>r.s.visits},{k:"pw",l:"Besuche pro Woche",g:r=>+r.s.perWeek.toFixed(1)},{k:"ziel",l:"Ziel pro Woche",g:r=>r.ziel},{k:"firms",l:"Kunden besucht",g:r=>r.s.firms},{k:"neu",l:"Nicht-Kunden besucht",g:r=>r.s.neu},
  {k:"offJa",l:"Offerten aus Besuchen",g:r=>r.s.offJa},{k:"offq",l:"Offerten-Anteil %",g:r=>pct(r.s.offJa,r.s.visits)},{k:"won",l:"Gewonnen",g:r=>r.s.won},{k:"lost",l:"Verloren",g:r=>r.s.lost},{k:"quote",l:"Gewinnquote %",g:r=>r.s.quote},
  {k:"vol",l:"Volumen gewonnen CHF",g:r=>r.s.vol},{k:"aCov",l:"A-Kunden besucht %",g:r=>r.s.aCov},{k:"miss",l:"Besuche ohne Protokoll",g:r=>r.s.miss},{k:"protQ",l:"Protokoll-Quote %",g:r=>r.s.protQ},{k:"neg",l:"Kritische Rückmeldungen",g:r=>r.s.neg}]},
 besuche:{n:"Besuche (alle Protokolle)",d:"Jeder Besuch mit Gesprächsinhalt und Ergebnis",unit:"v",cols:[
  {k:"date",l:"Datum",g:v=>fD(v.date)},{k:"time",l:"Zeit",g:v=>v.from+"–"+v.to},{k:"ad",l:"Aussendienst",g:v=>v.ad},{k:"firma",l:"Firma",g:v=>fv(v).name},{k:"plz",l:"PLZ",g:v=>fv(v).plz},{k:"ort",l:"Ort",g:v=>fv(v).ort},{k:"kt",l:"Kanton",g:v=>fv(v).kt},
  {k:"status",l:"Kundenstatus",g:v=>ST_L[fv(v).status]},{k:"art",l:"Art",g:v=>v.art},{k:"stat",l:"Termin-Status",g:v=>isDone(v)?"Erledigt":isMiss(v)?"Protokoll fehlt":v.status==="abgesagt"?"Abgesagt":"Geplant"},
  {k:"partner",l:"Gesprächspartner",g:v=>(v.protocol||{}).partner||""},{k:"themen",l:"Themen",g:v=>((v.protocol||{}).themen||[]).join(", ")},{k:"verlauf",l:"Gesprächsverlauf",g:v=>(v.protocol||{}).verlauf||""},
  {k:"neg",l:"Was lief nicht gut",g:v=>(v.protocol||{}).neg||""},{k:"anm",l:"Anmerkungen",g:v=>(v.protocol||{}).anm||""},{k:"wunsch",l:"Wünsche",g:v=>(v.protocol||{}).wunsch||""},{k:"int",l:"Interesse",g:v=>v.protocol?INT[v.protocol.int||0]:""},
  {k:"off",l:"Offerte möglich",g:v=>({ja:"Ja",spaeter:"Später",nein:"Nein"})[(v.protocol||{}).offerte]||""},{k:"grund",l:"Grund (keine Offerte)",g:v=>(v.protocol||{}).grund||""},{k:"obj",l:"Objekt",g:v=>(v.protocol||{}).objekt||""},
  {k:"ost",l:"Offerte Status",g:v=>{const o=v.offerId&&oById(v.offerId);return o?OST.find(s=>s.v===o.status).l:""}},{k:"obet",l:"Offerte Betrag CHF",g:v=>{const o=v.offerId&&oById(v.offerId);return o?o.betrag||"":""}},
  {k:"next",l:"Nächster Schritt",g:v=>(v.protocol||{}).next||""},{k:"due",l:"Wiedervorlage",g:v=>fD((v.protocol||{}).due)}]},
 kunden:{n:"Besuche pro Kunde",d:"Wie oft welcher Kunde besucht wurde und mit welchem Erfolg",unit:"f",cols:[
  {k:"firma",l:"Firma",g:r=>r.f.name},{k:"ort",l:"Ort",g:r=>r.f.plz+" "+r.f.ort},{k:"kt",l:"Kanton",g:r=>r.f.kt},{k:"status",l:"Status",g:r=>ST_L[r.f.status]},{k:"ad",l:"Betreut von",g:r=>r.f.ad},{k:"werk",l:"Standort",g:r=>r.f.werk},
  {k:"n",l:"Anzahl Besuche",g:r=>r.vs.length},{k:"wer",l:"Besucht von",g:r=>[...new Set(r.vs.map(v=>v.ad))].join(", ")},{k:"first",l:"Erster Besuch",g:r=>fD(r.vs[r.vs.length-1].date)},{k:"last",l:"Letzter Besuch",g:r=>fD(r.vs[0].date)},
  {k:"offs",l:"Offerten",g:r=>r.os.length},{k:"won",l:"Gewonnen",g:r=>r.os.filter(o=>o.status==="gewonnen").length},{k:"vol",l:"Volumen gewonnen CHF",g:r=>r.os.filter(o=>o.status==="gewonnen").reduce((s,o)=>s+(o.betrag||0),0)},
  {k:"int",l:"Interesse (letztes)",g:r=>INT[intOf(r.f)]},{k:"ums",l:"Umsatz 12 Mt. CHF",g:r=>r.f.umsatz||""}]},
 monat:{n:"Besuche pro Monat",d:"Matrix Mitarbeiter × Monat",unit:"m",cols:[]},
 offerten:{n:"Offerten",d:"Alle Offerten mit Ergebnis und Verlustgrund",unit:"o",cols:[
  {k:"nr",l:"Nr.",g:o=>o.nr},{k:"dat",l:"Erstellt",g:o=>fD(tsIso(o.createdAt))},{k:"firma",l:"Kunde",g:o=>o.firmName},{k:"obj",l:"Objekt",g:o=>o.objekt},{k:"ad",l:"Aussendienst",g:o=>o.ad||""},{k:"werk",l:"Standort",g:o=>o.werk},
  {k:"frist",l:"Frist",g:o=>fD(o.frist)},{k:"st",l:"Status",g:o=>OST.find(s=>s.v===o.status).l},{k:"bet",l:"Betrag CHF",g:o=>o.betrag||""},{k:"bear",l:"Bearbeiter",g:o=>o.bearbeiter||""},{k:"lost",l:"Verlustgrund",g:o=>o.lost||""},
  {k:"close",l:"Entschieden am",g:o=>o.closedAt?fD(tsIso(o.closedAt)):""},{k:"src",l:"Quelle",g:o=>o.portalReq?"Kundenportal":o.visitId?"Besuch":"Innendienst"}]},
 feedback:{n:"Rückmeldungen & Wünsche",d:"Was nicht gut lief, Wünsche und Anmerkungen der Kunden",unit:"fb",cols:[
  {k:"date",l:"Datum",g:v=>fD(v.date)},{k:"ad",l:"Aussendienst",g:v=>v.ad},{k:"firma",l:"Firma",g:v=>fv(v).name},{k:"ort",l:"Ort",g:v=>fv(v).ort},{k:"neg",l:"Was lief nicht gut",g:v=>v.protocol.neg||""},{k:"wunsch",l:"Wünsche",g:v=>v.protocol.wunsch||""},{k:"anm",l:"Anmerkungen",g:v=>v.protocol.anm||""}]}};
function aRange(){if(A.perK==="c"&&A.from&&A.to)return{from:A.from,to:A.to};return perRange(A.perK==="c"?"y":A.perK)}
function aFirmOk(f){return(!A.werk||f.werk===A.werk)&&(!A.kt||f.kt===A.kt)&&(!A.st||f.status===A.st)}
function aVisits(){const r=aRange();const ad=isAD()?myName():A.ad;return VIS.filter(v=>inR(v.date,r)&&v.date<=today()&&(!ad||v.ad===ad)&&aFirmOk(fv(v))&&(!A.onlyNeg||(v.protocol&&v.protocol.neg))).sort((a,b)=>(b.date+b.from).localeCompare(a.date+a.from))}
function repRows(id){const r=aRange();const ad=isAD()?myName():A.ad;const vs=aVisits();
  if(id==="team")return(ad?TEAM.filter(t=>t.name===ad):TEAM).map(t=>({ad:t.name,ziel:t.ziel,s:adStats(t.name,r)}));
  if(id==="besuche")return vs;if(id==="feedback")return vs.filter(v=>isDone(v)&&v.protocol&&(v.protocol.neg||v.protocol.wunsch||v.protocol.anm));
  if(id==="kunden"){const m=new Map();vs.filter(isDone).forEach(v=>{if(!m.has(v.firmId))m.set(v.firmId,[]);m.get(v.firmId).push(v)});return[...m.entries()].map(([fid,list])=>({f:byId.get(fid),vs:list,os:(oByFirm.get(fid)||[]).filter(o=>inR(tsIso(o.createdAt),r))})).filter(x=>x.f).sort((a,b)=>b.vs.length-a.vs.length)}
  if(id==="offerten")return OFF.filter(o=>inR(tsIso(o.createdAt),r)&&(!ad||o.ad===ad)&&aFirmOk(byId.get(o.firmId)||{})).sort((a,b)=>b.createdAt-a.createdAt);
  if(id==="monat"){const months=[];let d=new Date(r.from+"T12:00:00");d.setDate(1);while(iso(d)<=r.to){months.push(d.getFullYear()+"-"+pad(d.getMonth()+1));d.setMonth(d.getMonth()+1)}
    const ads=ad?[ad]:TEAM.map(t=>t.name);return{months,rows:ads.map(a=>({ad:a,vals:months.map(m=>vs.filter(v=>v.ad===a&&isDone(v)&&v.date.startsWith(m)).length)}))}}}
function colsOf(id){const all=REPORTS[id].cols;const sel=A.cols[id];return sel?all.filter(c=>sel.includes(c.k)):all}
function sheetData(id){const rows=repRows(id);if(id==="monat"){const ml=rows.months.map(m=>new Date(m+"-15").toLocaleDateString("de-CH",{month:"short",year:"2-digit"}));
    return[["Mitarbeiter",...ml,"Total"],...rows.rows.map(r=>[r.ad,...r.vals,r.vals.reduce((s,x)=>s+x,0)]),["Total",...rows.months.map((m,i)=>rows.rows.reduce((s,r)=>s+r.vals[i],0)),rows.rows.reduce((s,r)=>s+r.vals.reduce((a,b)=>a+b,0),0)]]}
  const cs=colsOf(id);return[cs.map(c=>c.l),...rows.map(x=>cs.map(c=>c.g(x)))]}
function renderAuswertung(){const r=aRange();if(isAD())A.ad=myName();if(!A.reps.includes(A.active))A.active=A.reps[0]||"team";
  $("vAuswertung").innerHTML=`<div class="ph"><div><h1>${isAD()?"Meine Auswertung":"Auswertung & Export"}</h1><p>Filter wählen, Berichte ankreuzen, Spalten bestimmen – dann als Excel exportieren oder Protokolle als PDF drucken.</p></div></div>
  <div class="grid g12"><div class="grid" style="align-content:start">
   <div class="card"><h2>1. Filter</h2>
    <label class="f">Zeitraum</label><select id="aPer">${Object.entries(PER).map(([k,l])=>opt(k,l,A.perK)).join("")}${opt("c","Eigener Zeitraum",A.perK)}</select>
    ${A.perK==="c"?`<div class="row2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px"><input type="date" id="aFrom" value="${A.from||r.from}"><input type="date" id="aTo" value="${A.to||r.to}"></div>`:`<p class="hint">${fD(r.from)} – ${fD(r.to)}</p>`}
    ${isAD()?"":`<label class="f">Aussendienst</label><select id="aAD">${opt("","Alle Mitarbeiter",A.ad)}${TEAM.map(t=>opt(t.name,t.name,A.ad)).join("")}</select>`}
    <label class="f">Standort</label><select id="aW">${opt("","Alle",A.werk)}${WERKE.map(w=>opt(w.name,w.name,A.werk)).join("")}</select>
    <label class="f">Kanton</label><select id="aKt">${opt("","Alle",A.kt)}${Object.keys(KTN).sort().map(k=>opt(k,k+" – "+KTN[k],A.kt)).join("")}</select>
    <label class="f">Kundenstatus</label><select id="aSt">${opt("","Alle",A.st)}${Object.entries(ST_L).map(([k,l])=>opt(k,l,A.st)).join("")}</select>
    <label class="chk" style="margin-top:10px"><input type="checkbox" id="aNeg" ${A.onlyNeg?"checked":""}> Nur Besuche mit kritischer Rückmeldung</label></div>
   <div class="card"><h2>2. Berichte</h2><div class="rep">${Object.entries(REPORTS).filter(([k])=>!isAD()||k!=="team"||true).map(([k,v])=>`<label class="${A.reps.includes(k)?"on":""}"><input type="checkbox" data-r="${k}" ${A.reps.includes(k)?"checked":""}><span><b>${v.n}</b><span>${v.d}</span></span></label>`).join("")}</div></div>
   <div class="card"><h2>3. Export</h2><button class="btn pri" id="aX" style="width:100%;justify-content:center">Excel exportieren (${A.reps.length} Blätter)</button>
    <button class="btn" id="aPdf" style="width:100%;justify-content:center;margin-top:8px">Protokolle als PDF (${aVisits().filter(isDone).length})</button><p class="hint">Das Excel enthält zusätzlich ein Blatt «Info» mit den gewählten Filtern.</p></div></div>
  <div class="card" style="min-width:0"><div class="seg" id="aTabs" style="margin-bottom:12px;flex-wrap:wrap">${A.reps.map(k=>`<button data-v="${k}" aria-pressed="${k===A.active}">${REPORTS[k].n}</button>`).join("")}</div><div id="aPrev"></div></div></div>`;
  renderPreview();
  $("aPer").onchange=e=>{A.perK=e.target.value;renderAuswertung()};const af=$("aFrom");if(af){af.onchange=e=>{A.from=e.target.value;renderAuswertung()};$("aTo").onchange=e=>{A.to=e.target.value;renderAuswertung()}}
  [["aAD","ad"],["aW","werk"],["aKt","kt"],["aSt","st"]].forEach(([id,k])=>{const el=$(id);if(el)el.onchange=()=>{A[k]=el.value;renderAuswertung()}});
  $("aNeg").onchange=e=>{A.onlyNeg=e.target.checked;renderAuswertung()};
  $("vAuswertung").querySelectorAll("[data-r]").forEach(c=>c.onchange=()=>{const k=c.dataset.r;A.reps=c.checked?[...A.reps,k]:A.reps.filter(x=>x!==k);if(c.checked)A.active=k;renderAuswertung()});
  $("aTabs").querySelectorAll("button").forEach(b=>b.onclick=()=>{A.active=b.dataset.v;renderAuswertung()});
  $("aX").onclick=exportAll;$("aPdf").onclick=()=>printProtocols(aVisits().filter(v=>isDone(v)&&v.protocol).slice().reverse(),"Besuchsprotokolle")}
function renderPreview(){const id=A.active;if(!id){$("aPrev").innerHTML='<p class="empty">Bitte mindestens einen Bericht ankreuzen.</p>';return}const R=REPORTS[id];
  let h="";if(R.cols.length){const sel=A.cols[id]||R.cols.map(c=>c.k);h+=`<details style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:600">Spalten wählen (${sel.length} von ${R.cols.length})</summary><div class="colpick" style="margin-top:8px">${R.cols.map(c=>`<label class="chk"><input type="checkbox" data-c="${c.k}" ${sel.includes(c.k)?"checked":""}>${esc(c.l)}</label>`).join("")}</div><div style="margin-top:6px"><button class="btn sm" id="cAllOn">Alle</button> <button class="btn sm" id="cAllOff">Keine</button></div></details>`}
  const data=sheetData(id);const n=data.length-1-(id==="monat"?1:0);
  h+=`<p class="hint">${num(n)} Zeilen${n>60?" – Vorschau zeigt die ersten 60":""}</p><div class="tw" style="max-height:62vh"><table class="t"><thead><tr>${data[0].map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${data.slice(1,61).map(rw=>`<tr>${rw.map(x=>`<td>${esc(typeof x==="number"?num(x):x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  if(id==="monat"&&!A.ad&&!isAD()){h=`<div style="margin-bottom:14px">${chartMonths(aRange(),TEAM)}</div>`+h}
  $("aPrev").innerHTML=h;
  $("aPrev").querySelectorAll("[data-c]").forEach(c=>c.onchange=()=>{const all=R.cols.map(x=>x.k);let s=A.cols[id]||all.slice();s=c.checked?[...s,c.dataset.c]:s.filter(x=>x!==c.dataset.c);A.cols[id]=all.filter(k=>s.includes(k));const op=true;renderPreview();$("aPrev").querySelector("details").open=op});
  const on=$("cAllOn"),off=$("cAllOff");if(on){on.onclick=()=>{delete A.cols[id];renderPreview();$("aPrev").querySelector("details").open=true};off.onclick=()=>{A.cols[id]=[];renderPreview();$("aPrev").querySelector("details").open=true}}}
function exportAll(){if(!A.reps.length){toast("Bitte einen Bericht ankreuzen.");return}const r=aRange();const wb=XLSX.utils.book_new();
  const info=[["PE Fabrikation AG – Auswertung Aussendienst"],[],["Erstellt",new Date().toLocaleString("de-CH")],["Erstellt von",myName()],["Zeitraum",fD(r.from)+" – "+fD(r.to)],["Aussendienst",(isAD()?myName():A.ad)||"Alle"],["Standort",A.werk||"Alle"],["Kanton",A.kt||"Alle"],["Kundenstatus",A.st?ST_L[A.st]:"Alle"],["Nur kritische Rückmeldungen",A.onlyNeg?"Ja":"Nein"],[],["Blätter",A.reps.map(k=>REPORTS[k].n).join(", ")]];
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(info),"Info");
  A.reps.forEach(k=>{const d=sheetData(k);const ws=XLSX.utils.aoa_to_sheet(d);ws["!cols"]=d[0].map((h,i)=>({wch:Math.min(50,Math.max(String(h).length,...d.slice(1,200).map(rw=>String(rw[i]??"").length))+2)}));XLSX.utils.book_append_sheet(wb,ws,REPORTS[k].n.slice(0,30).replace(/[\\/?*\[\]:]/g,""))});
  saveXlsx(`Auswertung_Aussendienst_${r.from}_${r.to}.xlsx`,wb);toast("Excel wird erstellt")}
