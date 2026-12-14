"use strict";
/* Firmenfenster, Suche, Termin, Protokoll, Offerte, Kontakt, Besuchstag, Portal-Zugang, Import */
/* ================= Firmenfenster ================= */
const DR={f:null};
function openFirm(f){if(!f)return;DR.f=f;renderDrawer();$("drawer").classList.add("on")}
function closeDrawer(){DR.f=null;$("drawer").classList.remove("on")}
function renderDrawer(){const f=DR.f;if(!f)return;const inf=infoOf(f);const p=prio(f);const vs=vByFirm.get(f.id)||[];const os=(oByFirm.get(f.id)||[]).slice().sort((a,b)=>b.createdAt-a.createdAt);const yr=perRange("y");
  const np=nextPlan(f),lv=lastVisit(f),due=dueOf(f);const gl=isGL();const cu=custOfFirm(f);const c=crmOf(f);const web=inf.web?(/^https?:/.test(inf.web)?inf.web:"https://"+inf.web):"";
  const tl=vs.filter(v=>v.status!=="abgesagt").slice(0,25);
  $("drawer").innerHTML=`<div class="dh"><button class="x" id="dX" aria-label="Schliessen">×</button><h2>${esc(f.name)}</h2><div class="ad">${inf.str?esc(inf.str)+", ":""}${f.plz} ${esc(f.ort)} (${f.kt})</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="tag"><i class="dot" style="background:var(--${f.status})"></i>${ST_L[f.status]}</span>${f.aKunde?'<span class="tag info">A-Kunde</span>':""}${lv?`<span class="tag ok">Besucht ${fD(lv)}</span>`:'<span class="tag">Nie besucht</span>'}${np?`<span class="tag info">Termin ${fD(np.date)}</span>`:""}${due?`<span class="tag ${dTo(due)<=0?"bad":"warn"}">Wiedervorlage ${fD(due)}</span>`:""}</div></div>
  <div class="db">
   <div class="acts">${isID()?"":`<button class="btn pri" id="dT">Termin planen</button><button class="btn" id="dP">Besuch protokollieren</button>`}<button class="btn" id="dO">Offerte erfassen</button><button class="btn" id="dI">Kontakt bearbeiten</button><button class="btn" id="dSh">Teilen</button>${gl?'<button class="btn" id="dTask">Auftrag erteilen</button>':""}</div>
   ${p.why.length?`<div class="box" style="margin-top:12px"><div style="display:flex;gap:8px;align-items:center;font-weight:600"><span class="prio p${p.level}">${p.s}</span>Priorität ${PL[p.level]}</div><ul class="why">${p.why.map(w=>`<li>${esc(w)}</li>`).join("")}</ul></div>`:""}
   <h3>Zuteilung</h3>${gl?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="f" style="margin-top:0">Aussendienst</label><select id="dAD">${opt("","Gebiet: "+f.adAuto,(S.assign[f.id]||{}).ad||"")}${TEAM.map(t=>opt(t.name,t.name,(S.assign[f.id]||{}).ad||"")).join("")}</select></div>
     <div><label class="f" style="margin-top:0">Standort</label><select id="dW">${opt("","Region: "+f.werkAuto,(S.assign[f.id]||{}).werk||"")}${WERKE.map(w=>opt(w.name,w.name,(S.assign[f.id]||{}).werk||"")).join("")}</select></div></div>
     <label class="f">Kundenstatus</label><select id="dSt">${opt("","Automatisch: "+ST_L[f.stAuto],c.stOv||"")}${Object.entries(ST_L).map(([k,l])=>opt(k,l,c.stOv||"")).join("")}</select>`
    :`<dl class="kv"><dt>Aussendienst</dt><dd>${esc(f.ad)}${f.adMan?" (manuell)":""}</dd><dt>Standort</dt><dd>${esc(f.werk)} · ${Math.round(f.werkKm)} km</dd></dl>`}
   <h3>Kontakt</h3><dl class="kv"><dt>Telefon</dt><dd>${inf.tel?`<a href="tel:${esc(inf.tel.replace(/\s/g,""))}">${esc(inf.tel)}</a>`:"–"}</dd><dt>E-Mail</dt><dd>${inf.email?`<a href="mailto:${esc(inf.email)}">${esc(inf.email)}</a>`:"–"}</dd><dt>Webseite</dt><dd>${web?`<a href="${esc(web)}" target="_blank" rel="noopener">${esc(inf.web)}</a>`:"–"}</dd><dt>Hauptkontakt</dt><dd>${esc(inf.kontakt||"–")}</dd></dl>
   <h3>Zahlen</h3><dl class="kv"><dt>Kundennr.</dt><dd>${esc(f.kdnr||"–")}</dd><dt>Umsatz 12 Mt.</dt><dd>${chf(f.umsatz)}</dd><dt>Letzte Bestellung</dt><dd>${f.last?new Date(f.last).toLocaleDateString("de-CH"):"–"}</dd><dt>Besuche dieses Jahr</dt><dd>${vs.filter(v=>isDone(v)&&inR(v.date,yr)).length}</dd><dt>Interesse</dt><dd>${INT[intOf(f)]}</dd></dl>
   <h3>Kundenportal</h3>${cu?`<div class="box"><b>Kundennr. ${esc(cu.kdnr)}</b> · ${cu.active?'<span class="tag ok">aktiv</span>':'<span class="tag bad">gesperrt</span>'}<div class="hint">${(cu.objects||[]).map(o=>esc(o.name)).join(", ")||"Keine Objekte"}</div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" id="pbObj">Objekt hinzufügen</button>${gl||isID()?`<button class="btn sm" id="pbLock">${cu.active?"Sperren":"Aktivieren"}</button>`:""}</div></div>`:f.status==="aktiv"?`<button class="btn" id="pbNew">Portal-Zugang erstellen</button>`:'<p class="hint">Nur für aktive Kunden.</p>'}
   <h3>Offerten (${os.length})</h3>${os.slice(0,8).map(o=>`<div class="box" style="margin-bottom:6px;cursor:pointer" data-o="${o.id}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(o.objekt)}</b><span class="tag ${o.status==="gewonnen"?"ok":o.status==="verloren"?"bad":"info"}">${OST.find(s=>s.v===o.status).l}</span></div><div class="hint">${fD(tsIso(o.createdAt))} · ${esc(o.werk)} · ${chf(o.betrag)}</div></div>`).join("")||'<p class="empty" style="padding:0">Keine Offerten.</p>'}
   <h3>Verlauf (${vs.length})</h3>${tl.length?`<ul class="tl">${tl.map(v=>`<li class="${isDone(v)?"":"plan"}"><div class="m">${fD(v.date)} ${esc(v.from)} · ${esc(v.art)} · ${esc(v.ad)}${isMiss(v)?' · <b style="color:var(--bad)">Protokoll fehlt</b>':v.status==="geplant"?" · geplant":""}</div>
     ${v.protocol?`<div class="b">${esc(v.protocol.verlauf)}</div>${v.protocol.neg?`<div class="b" style="color:var(--bad)">Nicht gut: ${esc(v.protocol.neg)}</div>`:""}${v.protocol.wunsch?`<div class="b hint">Wunsch: ${esc(v.protocol.wunsch)}</div>`:""}`:v.ziel?`<div class="b hint">${esc(v.ziel)}</div>`:""}
     <div style="display:flex;gap:6px;margin-top:4px">${v.protocol?`<button class="btn sm" data-pdf="${v.id}">PDF</button>`:""}<button class="btn sm ghost" data-ev="${v.id}">Details</button></div></li>`).join("")}</ul>`:'<p class="empty" style="padding:0">Noch keine Besuche.</p>'}
  </div>`;
  $("dX").onclick=closeDrawer;const b=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
  b("dT",()=>openTermin(null,{firm:f}));b("dSh",()=>openShare({t:"firm",id:f.id}));b("dTask",()=>openShare({t:"firm",id:f.id},true));b("dP",()=>openProt(null,f));b("dO",()=>openOffer(null,null,f));b("dI",()=>openInfo(f));b("pbNew",()=>openAccess(f));b("pbObj",()=>openObj(custOfFirm(f)));
  b("pbLock",()=>{const cs=linkCust();const k=custOfFirm(f).kdnr;cs[k].active=!cs[k].active;LK.set("customers",cs);renderDrawer()});
  const ad=$("dAD");if(ad){ad.onchange=()=>saveAssign(f,"ad",ad.value);$("dW").onchange=e=>saveAssign(f,"werk",e.target.value);$("dSt").onchange=async e=>{await Store.put("crm",f.id,{...crmOf(f),stOv:e.target.value});enrich(f);reindex();renderCurrent();toast("Status gespeichert")}}
  $("drawer").querySelectorAll("[data-o]").forEach(x=>x.onclick=()=>openOffer(oById(x.dataset.o)));
  $("drawer").querySelectorAll("[data-pdf]").forEach(x=>x.onclick=()=>printProtocols([vById(x.dataset.pdf)],"Besuchsprotokoll "+f.name));
  $("drawer").querySelectorAll("[data-ev]").forEach(x=>x.onclick=()=>openEvent(x.dataset.ev))}
async function saveAssign(f,k,v){const a={...(S.assign[f.id]||{})};if(v)a[k]=v;else delete a[k];if(a.ad||a.werk)S.assign[f.id]=a;else delete S.assign[f.id];await Store.putAssign();enrich(f);reindex();renderCurrent();toast("Zuteilung gespeichert")}

/* ================= Firmen-Autocomplete & Suche ================= */
function searchFirms(q,n){q=q.toLowerCase().trim();if(!q)return[];const out=[];for(const f of firms){if(f.name.toLowerCase().includes(q)||(f.ort||"").toLowerCase().startsWith(q)||String(f.plz).startsWith(q)||(f.kdnr||"")===q){out.push(f);if(out.length>=n)break}}return out}
let gi=-1;
$("gq").oninput=debounce(()=>{const r=searchFirms($("gq").value,10);gi=-1;$("gres").hidden=!r.length;$("gres").innerHTML=r.map((f,i)=>`<button data-i="${i}"><i class="dot" style="background:var(--${f.status})"></i><span style="flex:1">${esc(f.name)}<br><small>${f.plz} ${esc(f.ort)} · ${esc(f.ad)}</small></span></button>`).join("");
  $("gres").querySelectorAll("button").forEach(b=>b.onmousedown=e=>{e.preventDefault();openFirm(r[+b.dataset.i]);$("gres").hidden=true;$("gq").value=""})},120);
$("gq").onkeydown=e=>{const bs=[...$("gres").querySelectorAll("button")];if(!bs.length)return;if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();gi=(gi+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length;bs.forEach((x,i)=>x.classList.toggle("on",i===gi))}if(e.key==="Enter"){e.preventDefault();(bs[gi<0?0:gi]).dispatchEvent(new MouseEvent("mousedown"))}if(e.key==="Escape")$("gres").hidden=true};
$("gq").onblur=()=>setTimeout(()=>$("gres").hidden=true,150);
function acBind(inp,list,onPick){inp.oninput=debounce(()=>{const r=searchFirms(inp.value,8);list.hidden=!r.length;list.innerHTML=r.map((f,i)=>`<button type="button" data-i="${i}">${esc(f.name)} <small>${f.plz} ${esc(f.ort)} · ${esc(f.ad)}</small></button>`).join("");
  list.querySelectorAll("button").forEach(b=>b.onmousedown=e=>{e.preventDefault();onPick(r[+b.dataset.i]);list.hidden=true})},120);inp.onblur=()=>setTimeout(()=>list.hidden=true,150)}

/* ================= Termin ================= */
let TR={v:null,f:null};
function openTermin(v,pre){TR={v,f:v?byId.get(v.firmId):(pre.firm||null)};$("tTitle").textContent=v?"Termin bearbeiten":"Termin planen";
  $("tFirm").value=TR.f?TR.f.name+" ("+TR.f.ort+")":"";$("tDate").value=v?v.date:(pre.date||nextWork());$("tFrom").value=v?v.from:(pre.from||"08:00");$("tTo").value=v?v.to:(pre.to||"09:00");$("tArt").value=v?v.art:"Kundenbesuch";$("tZiel").value=v?v.ziel||"":"";
  const adDef=v?v.ad:isAD()?myName():(pre.ad||(TR.f&&TEAM.some(t=>t.name===TR.f.ad)?TR.f.ad:TEAM[0].name));$("tAD").innerHTML=(isAD()?TEAM.filter(t=>t.name===myName()):TEAM).map(t=>opt(t.name,t.name,adDef)).join("");$("tAD").disabled=isAD();
  $("tErr").textContent="";$("tCancel").hidden=!v||isDone(v);$("dlgTermin").showModal()}
function nextWork(){let d=today();if(new Date().getHours()>=16)d=addD(d,1);while([0,6].includes(new Date(d+"T12:00:00").getDay()))d=addD(d,1);return d}
acBind($("tFirm"),$("tFirmL"),f=>{TR.f=f;$("tFirm").value=f.name+" ("+f.ort+")";if(!isAD())$("tAD").value=TEAM.some(t=>t.name===f.ad)?f.ad:$("tAD").value});
$("tFrom").onchange=()=>{const a=tmin($("tFrom").value),b=tmin($("tTo").value);if(b<=a)$("tTo").value=tm(a+60)};
$("fTermin").onsubmit=async e=>{e.preventDefault();if(!TR.f){$("tErr").textContent="Bitte eine Firma aus der Liste wählen.";return}if(!$("tDate").value){$("tErr").textContent="Bitte Datum wählen.";return}
  if(tmin($("tTo").value)<=tmin($("tFrom").value)){$("tErr").textContent="Ende muss nach dem Beginn liegen.";return}const ad=$("tAD").value;
  const clash=VIS.find(x=>x.ad===ad&&x.date===$("tDate").value&&x.status!=="abgesagt"&&(!TR.v||x.id!==TR.v.id)&&tmin(x.from)<tmin($("tTo").value)&&tmin(x.to)>tmin($("tFrom").value));
  if(clash&&!confirm(`${ad} hat um ${clash.from} bereits einen Termin (${(byId.get(clash.firmId)||{}).name}). Trotzdem speichern?`))return;
  const v={...(TR.v||{id:"v"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),status:"geplant",createdBy:myName(),createdAt:Date.now()}),firmId:TR.f.id,ad,date:$("tDate").value,from:$("tFrom").value,to:$("tTo").value,art:$("tArt").value,ziel:$("tZiel").value.trim()};delete v.demo;
  await Store.put("visits",v.id,v);$("dlgTermin").close();CAL.date=v.date;renderCurrent();toast("Termin gespeichert: "+fDL(v.date)+" "+v.from)};
$("tCancel").onclick=async()=>{if(!confirm("Termin absagen?"))return;const v={...TR.v,status:"abgesagt"};delete v.demo;await Store.put("visits",v.id,v);$("dlgTermin").close();renderCurrent();toast("Termin abgesagt")};

/* ================= Termin-Details ================= */
function openEvent(id){const v=vById(id);if(!v)return;const f=byId.get(v.firmId)||{};const p=v.protocol;const o=v.offerId?oById(v.offerId):null;const canEdit=!isID()&&(isGL()||v.ad===myName());
  $("evBody").innerHTML=`<button class="x" data-close aria-label="Schliessen">×</button><h2>${esc(f.name||"")}</h2><p class="hint">${fDL(v.date)} · ${esc(v.from)}–${esc(v.to)} · ${esc(v.art)} · <span style="color:${adColor(v.ad)};font-weight:700">${esc(v.ad)}</span></p>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">${isDone(v)?'<span class="tag ok">Protokoll erfasst</span>':isMiss(v)?'<span class="tag bad">Protokoll fehlt</span>':v.status==="abgesagt"?'<span class="tag muted">Abgesagt</span>':'<span class="tag info">Geplant</span>'}${v.demo?'<span class="tag">Demo</span>':""}</div>
   ${v.ziel?`<p><b>Ziel:</b> ${esc(v.ziel)}</p>`:""}
   ${p?`<div class="box"><p style="margin:0 0 6px"><b>Gesprächspartner:</b> ${esc(p.partner||"–")} · <b>Themen:</b> ${esc((p.themen||[]).join(", ")||"–")}</p><p style="margin:0 0 6px">${esc(p.verlauf)}</p>${p.neg?`<p style="margin:0 0 6px;color:var(--bad)"><b>Nicht gut:</b> ${esc(p.neg)}</p>`:""}${p.anm?`<p style="margin:0 0 6px"><b>Anmerkungen:</b> ${esc(p.anm)}</p>`:""}${p.wunsch?`<p style="margin:0 0 6px"><b>Wünsche:</b> ${esc(p.wunsch)}</p>`:""}
     <p style="margin:0"><b>Interesse:</b> ${INT[p.int||0]} · <b>Offerte:</b> ${p.offerte==="ja"?"Ja"+(o?" ("+OST.find(s=>s.v===o.status).l+")":""):p.offerte==="spaeter"?"Später":"Nein"+(p.grund?" – "+esc(p.grund):"")}${p.next?` · <b>Nächster Schritt:</b> ${esc(p.next)}`:""}${p.due?" bis "+fD(p.due):""}</p></div>`:""}
   <div class="foot"><button class="btn l" id="evF">Firma öffnen</button>${p?`<button class="btn" id="evPdf">PDF</button>`:""}<button class="btn" id="evSh">Teilen</button><button class="btn" id="evIcs">In Outlook</button>${canEdit&&!isDone(v)&&v.status!=="abgesagt"?`<button class="btn" id="evEd">Verschieben</button>`:""}${canEdit&&v.status!=="abgesagt"?`<button class="btn pri" id="evP">${p?"Protokoll bearbeiten":"Protokoll erfassen"}</button>`:""}</div>`;
  $("evBody").querySelector("[data-close]").onclick=()=>$("dlgEvent").close();const b=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
  b("evF",()=>{$("dlgEvent").close();openFirm(f)});b("evSh",()=>{$("dlgEvent").close();openShare({t:"visit",id:v.id})});b("evPdf",()=>printProtocols([v],"Besuchsprotokoll"));b("evEd",()=>{$("dlgEvent").close();openTermin(v)});b("evP",()=>{$("dlgEvent").close();openProt(v.id)});
  b("evIcs",()=>saveFile("Termin_"+(f.name||"").replace(/[^\wäöü]+/gi,"_")+".ics",new Blob([icsFor(v)],{type:"text/calendar"})));
  $("dlgEvent").showModal()}

/* ================= Protokoll ================= */
let PR={v:null,f:null,off:"",int:0};
function openProt(vid,firm){const v=vid?vById(vid):null;const f=v?byId.get(v.firmId):firm;if(!f)return;PR={v,f,off:"",int:intOf(f)};const p=(v&&v.protocol)||{};
  $("pFirm").textContent=`${f.name}, ${f.plz} ${f.ort}${v?" · Termin "+fDL(v.date)+" "+v.from:""}`;$("pDate").value=v?v.date:today();$("pArt").value=v?v.art:"Kundenbesuch";$("pPartner").value=p.partner||infoOf(f).kontakt||"";
  $("pThemen").innerHTML=THEMEN.map(t=>`<label class="pill"><input type="checkbox" value="${esc(t)}" ${(p.themen||[]).includes(t)?"checked":""}>${esc(t)}</label>`).join("");
  $("pVerlauf").value=p.verlauf||"";$("pNeg").value=p.neg||"";$("pAnm").value=p.anm||"";$("pWunsch").value=p.wunsch||"";$("pNext").value=p.next||"";$("pDue").value=p.due||"";$("pObj").value=p.objekt||"";$("pWert").value=p.wert||"";
  $("pWerk").innerHTML=WERKE.map(w=>opt(w.name,w.name,f.werk)).join("");if(p.grund)$("pGrund").value=p.grund;PR.int=p.int!=null?p.int:PR.int;setPInt(PR.int);setPOff(p.offerte||"");$("pErr").textContent="";$("dlgProt").showModal()}
function setPInt(i){PR.int=i;$("pInt").innerHTML=INT.map((l,k)=>`<button type="button" data-v="${k}" aria-pressed="${k===i}">${l}</button>`).join("");$("pInt").querySelectorAll("button").forEach(b=>b.onclick=()=>setPInt(+b.dataset.v))}
function setPOff(v){PR.off=v;$("pOff").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v));$("pOffJa").hidden=v!=="ja";$("pOffNein").hidden=v!=="nein"}
$("pOff").querySelectorAll("button").forEach(b=>b.onclick=()=>setPOff(b.dataset.v));
async function saveProt(){const{v,f}=PR;if(!$("pVerlauf").value.trim()){$("pErr").textContent="Bitte den Gesprächsverlauf ausfüllen.";$("pVerlauf").focus();return null}if(!PR.off){$("pErr").textContent="Bitte angeben, ob eine Offerte möglich war.";return null}
  if(PR.off==="ja"&&!$("pObj").value.trim()){$("pErr").textContent="Bitte das Objekt für die Offerte angeben.";return null}
  const p={partner:$("pPartner").value.trim(),themen:[...$("pThemen").querySelectorAll("input:checked")].map(i=>i.value),verlauf:$("pVerlauf").value.trim(),neg:$("pNeg").value.trim(),anm:$("pAnm").value.trim(),wunsch:$("pWunsch").value.trim(),
    int:PR.int,offerte:PR.off,grund:PR.off==="nein"?$("pGrund").value:"",objekt:PR.off==="ja"?$("pObj").value.trim():"",wert:PR.off==="ja"?+$("pWert").value||0:0,next:$("pNext").value.trim(),due:$("pDue").value||"",savedAt:Date.now(),by:myName()};
  const ad=v?v.ad:(isAD()?myName():f.ad!==NONE?f.ad:TEAM[0].name);
  const nv={...(v||{id:"v"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),firmId:f.id,ad,from:"08:00",to:"09:00",createdBy:myName(),createdAt:Date.now()}),date:$("pDate").value||today(),art:$("pArt").value,status:"erledigt",protocol:p};delete nv.demo;
  if(PR.off==="ja"&&!nv.offerId){const oid="o"+Date.now().toString(36);const d=new Date();nv.offerId=oid;
    await Store.put("offers",oid,{id:oid,nr:"OF-"+String(d.getFullYear()).slice(2)+pad(d.getMonth()+1)+pad(d.getDate())+"-"+oid.slice(-4).toUpperCase(),firmId:f.id,firmName:f.name,ort:f.ort,ad,visitId:nv.id,objekt:p.objekt,text:p.verlauf,werk:$("pWerk").value,frist:addD(today(),10),betrag:p.wert,prio:"normal",status:"pendent",bearbeiter:"",termin:"",createdAt:Date.now(),log:[{t:Date.now(),by:myName(),txt:"Offerte aus Besuch angefragt"}]})}
  await Store.put("visits",nv.id,nv);await Store.put("crm",f.id,{...crmOf(f),int:PR.int,intAt:Date.now()});$("dlgProt").close();renderCurrent();toast(PR.off==="ja"?"Protokoll gespeichert – Offerte ans Offertenbüro":"Protokoll gespeichert");return nv}
$("fProt").onsubmit=e=>{e.preventDefault();saveProt()};
$("pSavePdf").onclick=async()=>{const v=await saveProt();if(v)printProtocols([v],"Besuchsprotokoll "+PR.f.name)};

/* ================= Offerte ================= */
let OC={o:null,f:null};
function openOffer(o,forceStatus,firm){const f=o?byId.get(o.firmId):firm;OC={o,f};$("oTitle").textContent=o?"Offerte "+o.nr:"Offerte erfassen";
  $("oFirm").textContent=`${o?o.firmName:f.name}${o?" · "+(o.ad||"")+" · erstellt "+fD(tsIso(o.createdAt)):""}${o&&o.portalReq?" · aus dem Kundenportal":""}`;
  $("oObj").value=o?o.objekt:"";$("oTxt").value=o?o.text||"":"";$("oW").innerHTML=WERKE.map(w=>opt(w.name,w.name,o?o.werk:(f?f.werk:""))).join("");$("oFrist").value=o?o.frist:addD(today(),10);$("oBetrag").value=o?o.betrag||"":"";$("oPrio").value=o?o.prio||"normal":"normal";
  $("oStatus").innerHTML=OST.map(s=>opt(s.v,s.l,forceStatus||(o?o.status:"pendent"))).join("");$("oBear").innerHTML=opt("","– offen –",o?o.bearbeiter:"")+BUERO.map(b=>opt(b,b,o?o.bearbeiter:"")).join("");$("oTermin").value=o?o.termin||"":"";
  if(o&&o.lost)$("oLost").value=o.lost;$("oLostW").hidden=(forceStatus||(o&&o.status))!=="verloren";$("oKomm").value="";$("oErr").textContent="";$("oFirmBtn").hidden=!f;$("oShareBtn").hidden=!o;
  $("oLog").innerHTML=o?(o.log||[]).slice().reverse().map(l=>`<li><div class="m">${new Date(l.t).toLocaleDateString("de-CH")} · ${esc(l.by||"")}</div><div class="b">${esc(l.txt)}</div></li>`).join(""):"";$("dlgOffer").showModal()}
$("oStatus").onchange=()=>$("oLostW").hidden=$("oStatus").value!=="verloren";
$("oFirmBtn").onclick=()=>{$("dlgOffer").close();openFirm(OC.f)};
$("oShareBtn").onclick=()=>{if(!OC.o){toast("Bitte die Offerte zuerst speichern.");return}$("dlgOffer").close();openShare({t:"offer",id:OC.o.id})};
$("fOffer").onsubmit=async e=>{e.preventDefault();const{o,f}=OC;if(!$("oObj").value.trim()){$("oErr").textContent="Bitte Objekt angeben.";return}const st=$("oStatus").value;const now=Date.now();
  const base=o?{...o}:{id:"o"+now.toString(36),nr:"OF-"+today().replace(/-/g,"").slice(2)+"-"+now.toString(36).slice(-4).toUpperCase(),firmId:f.id,firmName:f.name,ort:f.ort,ad:f.ad!==NONE?f.ad:"",createdAt:now,log:[{t:now,by:myName(),txt:"Offerte erfasst"}]};
  const ch=[];if(o&&o.status!==st)ch.push("Status: "+OST.find(s=>s.v===st).l);if(o&&(o.betrag||0)!==(+$("oBetrag").value||0))ch.push("Betrag: "+chf(+$("oBetrag").value));if(o&&(o.bearbeiter||"")!==$("oBear").value)ch.push("Bearbeiter: "+($("oBear").value||"–"));
  const n={...base,objekt:$("oObj").value.trim(),text:$("oTxt").value.trim(),werk:$("oW").value,frist:$("oFrist").value,betrag:+$("oBetrag").value||0,prio:$("oPrio").value,status:st,bearbeiter:$("oBear").value,termin:$("oTermin").value,lost:st==="verloren"?$("oLost").value:"",
    closedAt:["gewonnen","verloren"].includes(st)?(o&&o.closedAt&&o.status===st?o.closedAt:now):0,log:[...(base.log||[])]};delete n.demo;
  if(ch.length)n.log.push({t:now,by:myName(),txt:ch.join(", ")});if($("oKomm").value.trim())n.log.push({t:now,by:myName(),txt:$("oKomm").value.trim()});
  await Store.put("offers",n.id,n);mirrorOffer(n);$("dlgOffer").close();renderCurrent();toast("Offerte gespeichert")};

/* ================= Kontakt ================= */
let INF=null;
function openInfo(f){INF=f;const i=infoOf(f);$("iFirm").textContent=f.name;$("iStr").value=i.str;$("iTel").value=i.tel;$("iMail").value=i.email;$("iWeb").value=i.web;$("iKontakt").value=i.kontakt;$("dlgInfo").showModal()}
$("fInfo").onsubmit=async e=>{e.preventDefault();await Store.put("crm",INF.id,{...crmOf(INF),info:{str:$("iStr").value.trim(),tel:$("iTel").value.trim(),email:$("iMail").value.trim(),web:$("iWeb").value.trim(),kontakt:$("iKontakt").value.trim()}});$("dlgInfo").close();renderCurrent();toast("Kontakt gespeichert")};

/* ================= Besuchstag planen ================= */
let DAY=null;
function openDay(){const ad=isAD()?myName():(CAL.ads&&CAL.ads.length===1?CAL.ads[0]:TEAM[0].name);DAY={ad,pick:[]};$("dDate").value=nextWork();
  $("dForW").hidden=isAD();$("dFor").innerHTML=TEAM.map(t=>opt(t.name,t.name,ad)).join("");
  $("dStart").innerHTML=opt("auto","Automatisch – beste Region","auto")+WERKE.map((w,i)=>opt("w"+i,"Ab "+w.name,"")).join("");
  $("dOut").innerHTML='<p class="hint">«Automatisch» sucht die Gegend mit den wichtigsten Firmen oder startet beim ersten bestehenden Termin des Tages.</p>';$("dTake").disabled=true;$("dlgDay").showModal()}
$("dGo").onclick=()=>{const ad=isAD()?myName():$("dFor").value;DAY.ad=ad;const sv=$("dStart").value;const date=$("dDate").value;const N=+$("dN").value,maxKm=+$("dKm").value;
  const area=firms.filter(f=>f.ad===ad);const existing=VIS.filter(v=>v.ad===ad&&v.date===date&&v.status!=="abgesagt");const taken=new Set(existing.map(v=>v.firmId));
  const ok=f=>{const p=prio(f);return p.s>0&&!taken.has(f.id)&&intOf(f)!==1};let start=null;
  if(sv.startsWith("w"))start={...WERKE[+sv.slice(1)]};
  else if(existing.length){const f=byId.get(existing[0].firmId);start={lat:f.lat,lng:f.lng,name:"ersten Termin ("+f.name+")"}}
  else{const top=area.filter(ok).map(f=>({f,p:prio(f)})).sort((a,b)=>b.p.s-a.p.s).slice(0,25);let best=null,bs=-1;
    top.forEach(a=>{const sc=top.filter(b=>km(a.f.lat,a.f.lng,b.f.lat,b.f.lng)<=maxKm*.7).reduce((s,b)=>s+b.p.s,0);if(sc>bs){bs=sc;best=a.f}});start=best?{lat:best.lat,lng:best.lng,name:"Region "+best.ort}:null}
  if(!start){$("dOut").innerHTML='<p class="empty">Im Gebiet gibt es keine Firmen mit Priorität.</p>';$("dTake").disabled=true;return}
  let cand=area.filter(ok).map(f=>({f,p:prio(f),d:km(start.lat,start.lng,f.lat,f.lng)})).filter(o=>o.d<=maxKm);
  cand.forEach(o=>o.v=o.p.s-o.d*.7);cand.sort((a,b)=>b.v-a.v);let pick=cand.slice(0,N);
  let route=[],cur=start;while(pick.length){let bi=0,bd=1e9;pick.forEach((o,i)=>{const d=km(cur.lat,cur.lng,o.f.lat,o.f.lng);if(d<bd){bd=d;bi=i}});cur=pick[bi].f;route.push({...pick[bi],leg:bd});pick.splice(bi,1)}
  let mins=tmin($("dBegin").value);const busy=existing.map(v=>[tmin(v.from),tmin(v.to)]);const dur=+$("dDur").value;
  route.forEach((o,i)=>{if(i)mins+=Math.max(15,Math.round(o.leg*1.3/55*60/15)*15);let guard=0;while(busy.some(([a,b])=>mins<b&&mins+dur>a)&&guard++<40)mins+=15;o.from=tm(mins);o.to=tm(mins+dur);busy.push([mins,mins+dur]);mins+=dur});
  DAY.pick=route;DAY.date=date;
  $("dOut").innerHTML=route.length?`<p class="hint">Start: ${esc(start.name)} · ${route.length} Besuche für <b>${esc(ad)}</b> am ${fDL(date)}${existing.length?` · ${existing.length} bestehende Termine bleiben`:""}</p><table class="t"><thead><tr><th>Zeit</th><th>Firma</th><th>Grund</th><th class="r">km</th></tr></thead><tbody>${route.map(o=>`<tr><td>${o.from}–${o.to}</td><td><b>${esc(o.f.name)}</b><div class="hint">${esc(o.f.ort)}</div></td><td>${esc(o.p.why[0]||"")}</td><td class="r">${Math.round(o.leg)}</td></tr>`).join("")}</tbody></table>`:'<p class="empty">Keine passenden Firmen gefunden – Entfernung erhöhen oder anderen Start wählen.</p>';
  $("dTake").disabled=!route.length};
$("dTake").onclick=async()=>{for(const o of DAY.pick){const id="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);await Store.put("visits",id,{id,firmId:o.f.id,ad:DAY.ad,date:DAY.date,from:o.from,to:o.to,art:"Kundenbesuch",ziel:o.p.why[0]||"",status:"geplant",createdBy:myName(),createdAt:Date.now()})}
  $("dlgDay").close();CAL.date=DAY.date;CAL.view="week";if(!isAD())CAL.ads=[DAY.ad];toast(DAY.pick.length+" Termine eingetragen");go("kalender")};

/* ================= Portal: Zugang & Objekt ================= */
let ACF=null,OBC=null;
function openAccess(f){ACF=f;const i=infoOf(f);$("acFirm").textContent=f.name;$("acNr").value=nextKdnr();$("acName").value=i.kontakt;$("acMail").value=i.email;$("acTel").value=i.tel;$("acObj").value="";$("acObjOrt").value="";$("acErr").textContent="";$("dlgAccess").showModal()}
$("fAccess").onsubmit=e=>{e.preventDefault();const nr=$("acNr").value.trim();const cs=linkCust();if(!/^\d{3,8}$/.test(nr)){$("acErr").textContent="Nur Ziffern, 3–8 Stellen.";return}if(cs[nr]){$("acErr").textContent="Nummer ist vergeben ("+cs[nr].firma+").";return}
  const f=ACF,i=infoOf(f);const objs=[];if($("acObj").value.trim()){const m=$("acObjOrt").value.trim().match(/^(\d{4})\s*(.*)$/);objs.push({id:"obj-"+nr+"-"+Date.now().toString(36),name:$("acObj").value.trim(),str:"",plz:m?m[1]:"",ort:m?m[2]:$("acObjOrt").value.trim(),by:"PE"})}
  cs[nr]={kdnr:nr,firma:f.name,name:$("acName").value.trim(),email:$("acMail").value.trim(),tel:$("acTel").value.trim(),str:i.str,plz:String(f.plz),ort:f.ort,firmId:f.id,active:true,createdAt:Date.now(),createdBy:myName(),objects:objs};
  LK.set("customers",cs);$("dlgAccess").close();renderDrawer();toast("Zugang erstellt – Kundennr. "+nr)};
function openObj(cu){OBC=cu;$("obFirm").textContent=cu.firma+" · "+cu.kdnr;$("obName").value="";$("obStr").value="";$("obOrt").value="";$("dlgObj").showModal()}
$("fObj").onsubmit=e=>{e.preventDefault();const cs=linkCust();const c=cs[OBC.kdnr];const m=$("obOrt").value.trim().match(/^(\d{4})\s*(.*)$/);c.objects=[...(c.objects||[]),{id:"obj-"+c.kdnr+"-"+Date.now().toString(36),name:$("obName").value.trim(),str:$("obStr").value.trim(),plz:m?m[1]:"",ort:m?m[2]:$("obOrt").value.trim(),by:"PE"}];LK.set("customers",cs);$("dlgObj").close();renderDrawer();toast("Objekt hinzugefügt")};

/* ================= Import ================= */
const KEYS={name:["firma","name","firmenname","unternehmen","kunde","kundenname"],str:["strasse","adresse","street","rue"],plz:["plz","postleitzahl","zip","npa"],ort:["ort","ortschaft","city","gemeinde","localite"],kdnr:["kundennr","kundennummer","kdnr","debitor"],
  last:["letztebestellung","letzterauftrag","lastorder"],umsatz:["umsatz","umsatzchf","revenue"],tel:["telefon","tel","phone"],email:["email","mail"],web:["webseite","website","web","url"]};
const nk=s=>String(s).toLowerCase().replace(/[^a-zäöü0-9]/g,"");const norm=s=>String(s).toLowerCase().replace(/\b(ag|gmbh|sa|sàrl|sarl|sagl|kg|co|&|und|\+)\b/g,"").replace(/[^a-zäöüéèàç0-9]/g,"");
function mapRow(row){const o={};const ks=Object.keys(row);for(const[k,al]of Object.entries(KEYS)){const h=ks.find(x=>al.includes(nk(x)));if(h!=null)o[k]=row[h]}return o}
function pDate(v){if(v==null||v==="")return null;if(typeof v==="number")return Math.round((v-25569)*864e5);const m=String(v).match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);if(m){let y=+m[3];if(y<100)y+=2000;return+new Date(y,+m[2]-1,+m[1])}const t=Date.parse(v);return isNaN(t)?null:t}
function place(o){const plz=parseInt(String(o.plz||"").replace(/\D/g,"").slice(0,4));let r=PLZMAP.get(plz);if(!r&&o.ort)r=ORTMAP.get(String(o.ort).toLowerCase().trim());if(!r||!o.name)return null;
  const f={id:"i"+hash(norm(o.name)+"|"+r[0]).toString(36),name:String(o.name).trim(),str:String(o.str||"").trim(),plz:r[0],ort:String(o.ort||r[3]).trim(),kt:r[4],lat:r[1],lng:r[2],kdnr:o.kdnr?String(o.kdnr):"",last:pDate(o.last),umsatz:o.umsatz?+String(o.umsatz).replace(/[^\d.]/g,""):0,tel:String(o.tel||""),email:String(o.email||""),web:String(o.web||"")};jitter(f);return f}
async function readRows(file){const ext=file.name.split(".").pop().toLowerCase();const wb=ext==="csv"?XLSX.read(await file.text(),{type:"string"}):XLSX.read(await file.arrayBuffer(),{type:"array"});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""}).map(mapRow)}
function afterImport(){isDemoFirms=false;byId=new Map(firms.map(f=>[f.id,f]));LS.set("firms",firms);applyConfig();if(map){map.fitBounds(ktLayer.getBounds())}renderCurrent()}
$("iMarket").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const rows=await readRows(f);const pl=rows.map(place).filter(Boolean);const seen=new Set();firms=pl.filter(x=>!seen.has(x.id)&&seen.add(x.id));afterImport();$("mMarket").textContent=`${pl.length} von ${rows.length} Firmen platziert.`}catch(err){$("mMarket").textContent="Fehler: "+err.message}e.target.value=""};
$("iCust").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const rows=await readRows(f);if(isDemoFirms)firms=[];const idx=new Map(firms.map(x=>[norm(x.name)+"|"+x.plz,x]));let mt=0,ad=0;
  rows.forEach(o=>{const c=place(o);if(!c)return;const m=idx.get(norm(c.name)+"|"+c.plz);if(m){mt++;["kdnr","last","umsatz","tel","email","web","str"].forEach(k=>{if(c[k])m[k]=c[k]})}else{ad++;firms.push(c);idx.set(norm(c.name)+"|"+c.plz,c)}});afterImport();$("mCust").textContent=`${mt} abgeglichen, ${ad} neu.`}catch(err){$("mCust").textContent="Fehler: "+err.message}e.target.value=""};
/* ================= Neue Firma anmelden ================= */
function openNeu(){$("fNeu").reset();$("nOrt").value="";$("nErr").textContent="";$("dlgNeu").showModal();$("nName").focus()}
$("nPlz").oninput=e=>{const r=PLZMAP.get(parseInt(e.target.value,10));$("nOrt").value=r?r[3]:""};
$("fNeu").onsubmit=e=>{e.preventDefault();const name=$("nName").value.trim(),plz=parseInt($("nPlz").value,10),r=PLZMAP.get(plz);
  if(!name){$("nErr").textContent="Bitte den Firmennamen erfassen.";return}
  if(!r){$("nErr").textContent="PLZ nicht gefunden. Bitte eine gültige Schweizer PLZ eingeben.";return}
  if(firms.some(x=>norm(x.name)===norm(name)&&x.plz===r[0])){$("nErr").textContent="Diese Firma ist am selben Ort bereits erfasst.";return}
  const kd=$("nKdnr").value.trim();
  const f={id:"n"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name,str:$("nStr").value.trim(),plz:r[0],ort:r[3],kt:r[4],lat:r[1],lng:r[2],kdnr:kd,umsatz:0,tel:$("nTel").value.trim(),email:$("nMail").value.trim(),web:$("nWeb").value.trim(),angemeldet:today()};
  jitter(f);
  firms.push(f);afterImport();$("dlgNeu").close();openFirm(byId.get(f.id));toast("Firma angemeldet: "+name)};
$("bTemplate").onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([["Firma","Strasse","PLZ","Ort","Telefon","E-Mail","Webseite"],["Muster Sanitär AG","Bahnhofstrasse 5",8853,"Lachen","055 000 00 00","info@muster.ch","www.muster.ch"]]),"Marktliste");
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([["Kundennr","Firma","PLZ","Ort","Letzte Bestellung","Umsatz"],[2802,"Muster Sanitär AG",8853,"Lachen","15.09.2026",48000]]),"Kundenliste");saveXlsx("Vorlage_Import.xlsx",wb)};
