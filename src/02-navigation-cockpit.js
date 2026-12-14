"use strict";
/* Navigation, Routing, Cockpit (GL, Aussendienst, Innendienst) */
/* ================= Navigation ================= */
const IC={
 cockpit:'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 9h8V3h-8z"/>',
 karte:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
 kalender:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 kunden:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-1.5-5-4-5.7"/>',
 offerten:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
 portal:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>',
 auswertung:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 nachrichten:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>'};
const svgI=k=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const VIEWS={cockpit:"vCockpit",nachrichten:"vMsg",karte:"vKarte",kalender:"vKalender",kunden:"vKunden",offerten:"vOfferten",portal:"vPortal",auswertung:"vAuswertung",einstellungen:"vSettings"};
function navItems(){const r=role().t;
  if(r==="ad")return[["cockpit","Mein Cockpit"],["nachrichten","Nachrichten"],["kalender","Kalender"],["karte","Karte"],["kunden","Meine Kunden"],["offerten","Offerten"],["auswertung","Meine Auswertung"]];
  if(r==="id")return[["cockpit","Cockpit"],["nachrichten","Nachrichten"],["offerten","Offerten"],["portal","Kundenportal"],["kalender","Kalender"],["kunden","Kunden"],["karte","Karte"]];
  return[["cockpit","Cockpit"],["nachrichten","Nachrichten"],["kalender","Kalender"],["karte","Karte"],["kunden","Kunden"],["offerten","Offerten"],["portal","Kundenportal"],["auswertung","Auswertung & Export"],["einstellungen","Einstellungen"]]}
let cur="cockpit";
function renderNav(){const it=navItems();const miss=VIS.filter(v=>isMiss(v)&&(!isAD()||v.ad===myName())).length;const pin=portalNeeds().length;const un=unreadN();
  const iconKey={einstellungen:"settings"};
  $("nav").innerHTML=it.map(([k,l])=>`<a href="#${k}" ${k===cur?'aria-current="page"':""}>${svgI(iconKey[k]||k)}<span>${l}</span>${k==="kalender"&&miss&&!isID()?`<span class="bdg">${miss}</span>`:""}${k==="portal"&&pin?`<span class="bdg">${pin}</span>`:""}${k==="nachrichten"&&un?`<span class="bdg">${un}</span>`:""}</a>`).join("");
  const r=role();$("roleBadge").textContent=r.t==="gl"?"Geschäftsleitung":r.t==="ad"?"Aussendienst":"Innendienst"}
function fillRole(){const canSwitch=isGL()||(typeof isBoss==="function"&&isBoss());if(!canSwitch){$("me").innerHTML=opt(me,myName(),me);$("me").disabled=true;return}$("me").disabled=false;$("me").innerHTML=opt("GL","Geschäftsleitung – "+glName(),me)+`<optgroup label="Aussendienst">${TEAM.map(t=>opt("AD:"+t.name,t.name,me)).join("")}</optgroup><optgroup label="Innendienst">${BUERO.map(b=>opt("ID:"+b,b,me)).join("")}</optgroup>`}
$("me").onchange=e=>{me=e.target.value;LS.set("me",me);closeDrawer();K.ad=isAD()?myName():"";CAL.ads=null;A.ad=isAD()?myName():"";const ok=navItems().some(x=>x[0]===cur);if(!ok)location.hash="cockpit";renderCurrent();toast("Ansicht: "+role().name)};
function route(){let h=location.hash.slice(1)||"cockpit";if(h!==cur&&typeof closeDrawer==="function")closeDrawer();if(!VIEWS[h]||!navItems().some(x=>x[0]===h))h="cockpit";cur=h;Object.entries(VIEWS).forEach(([k,id])=>$(id).classList.toggle("on",k===h));renderCurrent()}
window.addEventListener("hashchange",route);
function renderCurrent(){renderNav();({cockpit:renderCockpit,nachrichten:renderMsgs,karte:renderKarte,kalender:renderKalender,kunden:renderKunden,offerten:renderOfferten,portal:renderPortal,auswertung:renderAuswertung,einstellungen:renderSettings})[cur]();if(DR.f)renderDrawer()}
const go=(h)=>{if(location.hash==="#"+h)route();else location.hash=h};

/* ================= Cockpit ================= */
let CK={per:"y"};
function perSeg(sel,id){return`<div class="seg" id="${id}">${Object.entries({m:"Monat",q:"Quartal",y:"Jahr",r12:"12 Monate"}).map(([k,l])=>`<button data-v="${k}" aria-pressed="${k===sel}">${l}</button>`).join("")}</div>`}
function delta(a,b){if(!b)return"";const d=Math.round((a-b)/b*100);return`<span class="d ${d>=0?"up":"down"}">${d>=0?"+":""}${d} % zur Vorperiode</span>`}
function renderCockpit(){const r=role().t;if(r==="ad")return cockpitAD();if(r==="id")return cockpitID();cockpitGL()}
function chartMonths(range,ads){const months=[];let d=new Date(range.from+"T12:00:00");d.setDate(1);const end=new Date(range.to+"T12:00:00");
  while(d<=end){months.push(d.getFullYear()+"-"+pad(d.getMonth()+1));d.setMonth(d.getMonth()+1)}if(months.length>13)months.splice(0,months.length-13);
  const data=months.map(m=>ads.map(a=>VIS.filter(v=>v.ad===a.name&&isDone(v)&&v.date.startsWith(m)).length));const max=Math.max(4,...data.map(x=>x.reduce((s,y)=>s+y,0)));
  const W=720,H=230,pl=34,pb=24,bw=Math.min(42,(W-pl)/months.length*.62),step=(W-pl)/months.length;const sc=v=>v/max*(H-pb-12);
  let g="";for(let i=0;i<=4;i++){const y=H-pb-sc(max*i/4);g+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line2)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--faint)">${Math.round(max*i/4)}</text>`}
  months.forEach((m,i)=>{let y=H-pb;const x=pl+i*step+(step-bw)/2;data[i].forEach((v,j)=>{if(!v)return;const h=sc(v);y-=h;g+=`<rect x="${x}" y="${y}" width="${bw}" height="${h}" fill="${ads[j].color}" rx="2"><title>${esc(ads[j].name)}: ${v} Besuche</title></rect>`});
    const tot=data[i].reduce((s,v)=>s+v,0);if(tot)g+=`<text x="${x+bw/2}" y="${y-4}" text-anchor="middle" font-size="11" fill="var(--muted)">${tot}</text>`;
    g+=`<text x="${x+bw/2}" y="${H-6}" text-anchor="middle" font-size="11.5" fill="var(--muted)">${new Date(m+"-15").toLocaleDateString("de-CH",{month:"short"})}</text>`});
  return`<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Besuche pro Monat">${g}</svg></div><div class="legendRow">${ads.map(a=>`<span><i class="dot" style="background:${a.color}"></i>${esc(a.name)}</span>`).join("")}</div>`}
function insightsGL(rg){const L=[];const T=today();
  TEAM.forEach(a=>{const m=VIS.filter(v=>v.ad===a.name&&isMiss(v)).length;if(m)L.push({lv:"bad",ic:"!",t:`${a.name}: ${m} Besuch${m>1?"e":""} ohne Protokoll`,d:"Protokolle fehlen – Daten für Auswertung unvollständig.",go:()=>{CAL.ads=[a.name];CAL.view="week";go("kalender")}})});
  const aOld=firms.filter(f=>f.aKunde&&(!lastVisit(f)||dTo(lastVisit(f))<-180)&&!nextPlan(f));if(aOld.length)L.push({lv:"warn",ic:"A",t:`${aOld.length} A-Kunden seit über 6 Monaten nicht besucht`,d:"Kunden mit mehr als CHF 50'000 Umsatz ohne geplanten Termin.",go:()=>{KU.q="";KU.quick="aold";go("kunden")}});
  const os=OFF.filter(o=>o.status==="versendet"&&-dTo(tsIso(o.createdAt))>14);if(os.length)L.push({lv:"warn",ic:"€",t:`${os.length} Offerten seit über 2 Wochen ohne Entscheid`,d:`Offenes Volumen ${chf(os.reduce((s,o)=>s+(o.betrag||0),0))} – Aussendienst soll nachfassen.`,go:()=>{OF.quick="stale";go("offerten")}});
  const four={from:addD(T,-28),to:T};TEAM.forEach(a=>{const s=adStats(a.name,four);const w=s.visits/4;if(w<(a.ziel||8)*.75)L.push({lv:"info",ic:"↓",t:`${a.name}: ${w.toFixed(1)} Besuche pro Woche`,d:`Ziel ${a.ziel} pro Woche (letzte 4 Wochen).`,go:()=>{CAL.ads=[a.name];go("kalender")}})});
  const re=firms.filter(f=>f.status==="schlaf"&&(f.umsatz||0)>=30000&&!VIS.some(v=>v.firmId===f.id&&isDone(v)&&inR(v.date,rg)));if(re.length)L.push({lv:"info",ic:"↻",t:`${re.length} eingeschlafene Kunden mit Potenzial nicht besucht`,d:"Früher über CHF 30'000 Umsatz – Reaktivierung lohnt sich.",go:()=>{KU.quick="re";go("kunden")}});
  const lost=OFF.filter(o=>o.status==="verloren"&&o.closedAt&&inR(tsIso(o.closedAt),rg));if(lost.length>=5){const c={};lost.forEach(o=>c[o.lost||"–"]=(c[o.lost||"–"]||0)+1);const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
    L.push({lv:"info",ic:"%",t:`Häufigster Verlustgrund: ${top[0]} (${pct(top[1],lost.length)} %)`,d:`${lost.length} verlorene Offerten im Zeitraum.`,go:()=>{OF.status="verloren";go("offerten")}})}
  const neg=VIS.filter(v=>isDone(v)&&v.protocol&&v.protocol.neg&&inR(v.date,{from:addD(T,-30),to:T}));if(neg.length)L.push({lv:"bad",ic:"✎",t:`${neg.length} kritische Rückmeldungen in 30 Tagen`,d:"Aus den Besuchsprotokollen («Was lief nicht gut»).",go:()=>{A.reps=["besuche"];A.onlyNeg=true;go("auswertung")}});
  return L}
function insHTML(L){return L.length?L.map((x,i)=>`<div class="ins" data-i="${i}"><span class="ic ${x.lv}">${x.ic}</span><div><div class="tt">${esc(x.t)}</div><div class="ds">${esc(x.d)}</div></div></div>`).join(""):'<p class="empty">Alles im grünen Bereich.</p>'}
function bindIns(L,root){root.querySelectorAll(".ins[data-i]").forEach(el=>el.onclick=()=>L[+el.dataset.i].go())}
function cockpitGL(){const rg=perRange(CK.per),pr=prevRange(rg);const s=adStats("",rg),p=adStats("",pr);const L=insightsGL(rg);const T=today();
  const neg=VIS.filter(v=>isDone(v)&&v.protocol&&(v.protocol.neg||v.protocol.wunsch)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
  $("vCockpit").innerHTML=`<div class="ph"><div><h1>Cockpit Verkauf</h1><p>${PER[CK.per]}: ${fD(rg.from)} – ${fD(rg.to)}</p></div><div class="sp"></div>${perSeg(CK.per,"ckPer")}</div>
  ${s.miss?`<div class="alert"><b>${s.miss}</b>&nbsp;Besuche im Zeitraum ohne Protokoll. Ohne Protokoll fehlen Ergebnis und Offerten in der Auswertung.</div>`:""}
  <div class="kpis">
   <div class="kpi"><div class="l">Besuche</div><div class="n">${num(s.visits)}</div>${delta(s.visits,p.visits)}</div>
   <div class="kpi"><div class="l">Kunden besucht</div><div class="n">${num(s.firms)}</div><span class="d">davon ${s.neu} Nicht-Kunden</span></div>
   <div class="kpi"><div class="l">Offerten aus Besuchen</div><div class="n">${num(s.offJa)}</div><span class="d">${pct(s.offJa,s.visits)} % der Besuche</span></div>
   <div class="kpi"><div class="l">Gewinnquote</div><div class="n">${s.won+s.lost?s.quote+" %":"–"}</div><span class="d">${s.won} gewonnen, ${s.lost} verloren</span></div>
   <div class="kpi"><div class="l">Volumen gewonnen</div><div class="n">${s.vol?num(s.vol/1000)+"k":"–"}</div>${delta(s.vol,p.vol)}</div>
   <div class="kpi"><div class="l">A-Kunden besucht</div><div class="n">${s.aCov} %</div><span class="d">von ${s.aTot} A-Kunden</span></div></div>
  <div class="grid g21" style="margin-bottom:14px"><div class="card"><h2>Besuche pro Monat</h2>${chartMonths(CK.per==="m"||CK.per==="lm"||CK.per==="q"?perRange("y"):rg,TEAM)}</div>
   <div class="card"><h2>Hinweise <span class="bdg ${L.length?"":"n"}">${L.length}</span></h2><div id="insL" class="ins-wrap">${insHTML(L)}</div></div></div>
  <div class="card" style="margin-bottom:14px"><h2>Team<span class="sp"></span><span class="hint">Zeile anklicken: Besuche auf der Karte</span></h2><div class="tw" style="border:0"><table class="t"><thead><tr><th>Mitarbeiter</th><th class="r">Besuche</th><th>Pro Woche / Ziel</th><th class="r">Kunden</th><th class="r">Neu</th><th class="r">Offerten</th><th class="r">Gewonnen</th><th class="r">Quote</th><th class="r">Volumen</th><th class="r">A-Kunden</th><th class="r">Ohne Protokoll</th></tr></thead><tbody>
   ${TEAM.map(a=>{const x=adStats(a.name,rg);const w=x.perWeek;return`<tr class="cl" data-ad="${esc(a.name)}"><td><span style="display:inline-flex;gap:8px;align-items:center"><span class="av" style="background:${a.color}">${ini(a.name)}</span><b>${esc(a.name)}</b></span></td><td class="r">${x.visits}</td>
    <td style="min-width:150px"><div style="display:flex;gap:8px;align-items:center"><div class="prog" style="flex:1"><i style="width:${Math.min(100,pct(w,a.ziel||8))}%;background:${w>=(a.ziel||8)?"var(--ok)":w>=(a.ziel||8)*.75?"var(--warn)":"var(--bad)"}"></i></div><span class="hint">${w.toFixed(1)}/${a.ziel}</span></div></td>
    <td class="r">${x.firms}</td><td class="r">${x.neu}</td><td class="r">${x.offJa}</td><td class="r">${x.won}</td><td class="r">${x.won+x.lost?x.quote+" %":"–"}</td><td class="r">${chf(x.vol)}</td><td class="r">${x.aCov} %</td><td class="r">${x.miss?`<span class="tag bad">${x.miss}</span>`:"–"}</td></tr>`}).join("")}</tbody></table></div></div>
  <div class="grid g3"><div class="card" id="glTasks"><h2>Erteilte Aufträge<span class="sp"></span><a class="btn sm" href="#nachrichten">Nachrichten</a></h2>${taskCard(tasksFrom(glName()),"from")}</div><div class="card"><h2>Rückmeldungen aus Besuchen</h2>${neg.length?neg.map(v=>{const f=byId.get(v.firmId);return`<div class="ins" data-v="${v.id}"><span class="ic ${v.protocol.neg?"bad":"info"}">${v.protocol.neg?"!":"♥"}</span><div><div class="tt">${esc(f?f.name:"")}</div><div class="ds">${fD(v.date)} · ${esc(v.ad)}</div><div style="font-size:14px">${esc(v.protocol.neg||v.protocol.wunsch)}</div></div></div>`}).join(""):'<p class="empty">Noch keine Rückmeldungen.</p>'}</div>
   <div class="card"><h2>Gewonnene Offerten</h2>${OFF.filter(o=>o.status==="gewonnen"&&o.closedAt&&inR(tsIso(o.closedAt),rg)).sort((a,b)=>b.closedAt-a.closedAt).slice(0,6).map(o=>`<div class="ins" data-o="${o.id}"><span class="ic ok">✓</span><div><div class="tt">${esc(o.objekt)} · ${chf(o.betrag)}</div><div class="ds">${esc(o.firmName)} · ${esc(o.ad)} · ${fD(tsIso(o.closedAt))}</div></div></div>`).join("")||'<p class="empty">Keine im Zeitraum.</p>'}</div></div>
  <p class="demoNote">${S.config.demoAct&&isDemoFirms?"Kennzahlen enthalten Demo-Besuche seit Januar. In den Einstellungen ausschalten.":""}</p>`;
  bindPer("ckPer",v=>{CK.per=v;cockpitGL()});bindIns(L,$("insL"));bindTasks($("glTasks"));
  $("vCockpit").querySelectorAll("tr[data-ad]").forEach(tr=>tr.onclick=()=>{K.mode="besuche";K.ad=tr.dataset.ad;K.per=CK.per;go("karte")});
  $("vCockpit").querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>openEvent(el.dataset.v));
  $("vCockpit").querySelectorAll("[data-o]").forEach(el=>el.onclick=()=>openOffer(oById(el.dataset.o)))}
function bindPer(id,fn){$(id).querySelectorAll("button").forEach(b=>b.onclick=()=>fn(b.dataset.v))}
function cockpitAD(){const n=myName(),a=TEAM.find(t=>t.name===n)||{ziel:8};const T=today();const mine=VIS.filter(v=>v.ad===n);
  const todays=mine.filter(v=>v.date===T&&v.status!=="abgesagt").sort((x,y)=>x.from.localeCompare(y.from));const miss=mine.filter(isMiss).sort((x,y)=>y.date.localeCompare(x.date));
  const wk={from:mondayOf(T),to:addD(mondayOf(T),6)};const wDone=mine.filter(v=>isDone(v)&&inR(v.date,wk)).length,wPlan=mine.filter(v=>v.status==="geplant"&&inR(v.date,wk)&&v.date>=T).length;
  const rg=perRange(CK.per),s=adStats(n,rg);const due=firms.filter(f=>f.ad===n&&dueOf(f)&&dTo(dueOf(f))<=3).sort((x,y)=>dueOf(x).localeCompare(dueOf(y))).slice(0,8);
  const planned=mine.filter(v=>v.status==="geplant"&&v.date>=T&&v.date<=addD(T,7));const nearIds=new Set(planned.map(v=>v.firmId));
  const sugg=[];firms.forEach(f=>{if(f.ad!==n||nearIds.has(f.id))return;const p=prio(f);if(p.level<2)return;const nv=planned.find(v=>{const g=byId.get(v.firmId);return g&&km(g.lat,g.lng,f.lat,f.lng)<8});if(nv)sugg.push({f,p,nv})});
  sugg.sort((x,y)=>y.p.s-x.p.s);const top=firms.filter(f=>f.ad===n).map(f=>({f,p:prio(f)})).filter(o=>o.p.level>=2).sort((x,y)=>y.p.s-x.p.s).slice(0,6);
  const route=todays.map(v=>byId.get(v.firmId)).filter(Boolean);const gm=route.length?`https://www.google.com/maps/dir/${route.map(f=>f.lat.toFixed(5)+","+f.lng.toFixed(5)).join("/")}`:"";
  const h=new Date().getHours();
  $("vCockpit").innerHTML=`<div class="ph"><div><h1>${h<11?"Guten Morgen":h<17?"Grüezi":"Guten Abend"}, ${esc(n.split(" ")[0])}</h1><p>${new Date().toLocaleDateString("de-CH",{weekday:"long",day:"numeric",month:"long"})}</p></div><div class="sp"></div><button class="btn" id="ckDay">Besuchstag planen</button><button class="btn pri" id="ckNew">+ Termin</button></div>
  ${miss.length?`<div class="alert"><b>${miss.length}</b>&nbsp;Besuch${miss.length>1?"e":""} ohne Protokoll.&nbsp;<button class="btn sm" id="ckMiss">Jetzt erfassen</button></div>`:""}
  <div class="grid g21" style="margin-bottom:14px"><div class="card"><h2>Heute<span class="sp"></span>${gm?`<a class="btn sm" href="${gm}" target="_blank" rel="noopener">Route in Google Maps</a>`:""}</h2>
    ${todays.length?todays.map(v=>{const f=byId.get(v.firmId)||{};return`<div class="ins" data-v="${v.id}"><span class="ic ${isDone(v)?"ok":"info"}">${isDone(v)?"✓":v.from.slice(0,2)}</span><div style="flex:1"><div class="tt">${esc(v.from)}–${esc(v.to)} · ${esc(f.name)}</div><div class="ds">${esc(f.plz)} ${esc(f.ort)} · ${esc(v.art)}${v.ziel?" · "+esc(v.ziel):""}</div></div>${isDone(v)?'<span class="tag ok">Protokoll</span>':`<button class="btn sm" data-p="${v.id}">Protokoll</button>`}</div>`}).join(""):'<p class="empty">Heute keine Termine. Tipp: «Besuchstag planen» schlägt passende Kunden vor.</p>'}</div>
   <div class="card"><h2>Diese Woche</h2><div class="n" style="font:700 34px/1 'Barlow Semi Condensed',Barlow,Arial,sans-serif">${wDone} <span class="hint" style="font-size:16px">von ${a.ziel} Besuchen</span></div><div class="prog" style="margin:10px 0 6px"><i style="width:${Math.min(100,pct(wDone,a.ziel))}%"></i></div><p class="hint">${wPlan} weitere geplant. ${wDone+wPlan>=a.ziel?"Ziel erreichbar.":`Noch ${a.ziel-wDone-wPlan} Besuche einplanen.`}</p></div></div>
  ${tasksTo(n).length?`<div class="card" id="adTasks" style="margin-bottom:14px;border-color:var(--warn)"><h2>Aufträge für Sie <span class="bdg">${tasksTo(n).length}</span></h2>${taskCard(tasksTo(n),"to")}</div>`:""}
  <div class="ph" style="margin:6px 0 10px"><h1 style="font-size:20px">Meine Zahlen</h1><div class="sp"></div>${perSeg(CK.per,"ckPer")}</div>
  <div class="kpis"><div class="kpi"><div class="l">Besuche</div><div class="n">${s.visits}</div><span class="d">${s.perWeek.toFixed(1)} pro Woche</span></div><div class="kpi"><div class="l">Kunden besucht</div><div class="n">${s.firms}</div><span class="d">${s.neu} Nicht-Kunden</span></div>
   <div class="kpi"><div class="l">Offerten</div><div class="n">${s.offJa}</div><span class="d">${pct(s.offJa,s.visits)} % der Besuche</span></div><div class="kpi"><div class="l">Gewonnen</div><div class="n">${s.won}</div><span class="d">${s.won+s.lost?s.quote+" % Quote":"–"} · ${chf(s.vol)}</span></div><div class="kpi"><div class="l">A-Kunden besucht</div><div class="n">${s.aCov} %</div><span class="d">von ${s.aTot}</span></div></div>
  <div class="grid g3"><div class="card"><h2>Wiedervorlagen</h2>${due.length?due.map(f=>`<div class="ins" data-f="${f.id}"><span class="ic ${dTo(dueOf(f))<0?"bad":"warn"}">${fD(dueOf(f)).slice(0,5)}</span><div><div class="tt">${esc(f.name)}</div><div class="ds">${esc((lastProt(f)||{protocol:{}}).protocol.next||"Nachfassen")}</div></div></div>`).join(""):'<p class="empty">Keine fälligen Wiedervorlagen.</p>'}</div>
   <div class="card"><h2>Passt zu Ihren Terminen</h2>${sugg.length?sugg.slice(0,6).map(o=>`<div class="ins" data-f="${o.f.id}"><span class="prio p${o.p.level}">${o.p.s}</span><div><div class="tt">${esc(o.f.name)}</div><div class="ds">In der Nähe von ${esc((byId.get(o.nv.firmId)||{}).name)} am ${fDL(o.nv.date)} · ${esc(o.p.why[0]||"")}</div></div></div>`).join(""):'<p class="empty">Keine wichtigen Firmen in der Nähe Ihrer nächsten Termine.</p>'}</div>
   <div class="card"><h2>Top-Priorität im Gebiet</h2>${top.map(o=>`<div class="ins" data-f="${o.f.id}"><span class="prio p${o.p.level}">${o.p.s}</span><div><div class="tt">${esc(o.f.name)}</div><div class="ds">${esc(o.f.ort)} · ${esc(o.p.why[0]||"")}</div></div></div>`).join("")||'<p class="empty">Alles erledigt.</p>'}</div></div>`;
  bindPer("ckPer",v=>{CK.per=v;cockpitAD()});if($("adTasks"))bindTasks($("adTasks"));$("ckNew").onclick=()=>openTermin(null,{});$("ckDay").onclick=openDay;const cm=$("ckMiss");if(cm)cm.onclick=()=>openProt(miss[0].id);
  $("vCockpit").querySelectorAll("[data-p]").forEach(b=>b.onclick=e=>{e.stopPropagation();openProt(b.dataset.p)});
  $("vCockpit").querySelectorAll(".ins[data-v]").forEach(b=>b.onclick=()=>openEvent(b.dataset.v));
  $("vCockpit").querySelectorAll(".ins[data-f]").forEach(b=>b.onclick=()=>openFirm(byId.get(b.dataset.f)))}
function cockpitID(){const n=myName();const T=today();const op=OFF.filter(o=>o.status==="pendent"||o.status==="bearbeitung");const over=op.filter(o=>o.frist<T);const mineO=op.filter(o=>o.bearbeiter===n);const pin=portalNeeds();
  $("vCockpit").innerHTML=`<div class="ph"><div><h1>Cockpit Innendienst</h1><p>${esc(n)}</p></div></div>
  <div class="kpis"><div class="kpi"><div class="l">Offerten offen</div><div class="n">${op.length}</div></div><div class="kpi"><div class="l">Frist überschritten</div><div class="n" style="color:${over.length?"var(--bad)":""}">${over.length}</div></div><div class="kpi"><div class="l">Mir zugeteilt</div><div class="n">${mineO.length}</div></div><div class="kpi"><div class="l">Kundenportal: zu bearbeiten</div><div class="n">${pin.length}</div></div></div>
  <div class="grid g2"><div class="card"><h2>Fällige Offerten</h2>${op.sort((a,b)=>a.frist.localeCompare(b.frist)).slice(0,10).map(o=>`<div class="ins" data-o="${o.id}"><span class="ic ${o.frist<T?"bad":dTo(o.frist)<=3?"warn":"info"}">${fD(o.frist).slice(0,5)}</span><div><div class="tt">${esc(o.objekt)}</div><div class="ds">${esc(o.firmName)} · ${esc(o.werk)} · ${esc(o.bearbeiter||"ohne Bearbeiter")}</div></div></div>`).join("")||'<p class="empty">Keine offenen Offerten.</p>'}</div>
   <div class="card"><h2>Kundenportal<span class="sp"></span><a class="btn sm" href="#portal">Öffnen</a></h2>${pin.slice(0,8).map(r=>`<div class="ins"><span class="ic warn">${fD(r.date).slice(0,5)}</span><div><div class="tt">${RT[r.type].g} ${RT[r.type].l}</div><div class="ds">${esc((linkCust()[r.kdnr]||{}).firma||r.kdnr)} · ${esc(r.objName||"")}</div></div></div>`).join("")||'<p class="empty">Nichts offen.</p>'}</div></div>`;
  $("vCockpit").querySelectorAll("[data-o]").forEach(el=>el.onclick=()=>openOffer(oById(el.dataset.o)))}
