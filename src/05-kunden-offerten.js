"use strict";
/* Kundenliste und Offerten (Board, Liste) */
/* ================= Kunden ================= */
const KU={q:"",ad:"",werk:"",kt:"",st:"",quick:"",sort:"prio",dir:-1,limit:100};
function kuRows(){const q=KU.q.toLowerCase();const yr=perRange("y");return firms.filter(f=>{if(isAD()&&KU.ad===""&&f.ad!==myName())return false;if(KU.ad&&f.ad!==KU.ad)return false;if(KU.werk&&f.werk!==KU.werk)return false;if(KU.kt&&f.kt!==KU.kt)return false;if(KU.st&&f.status!==KU.st)return false;
  if(KU.quick&&QK[KU.quick]&&!QK[KU.quick][1](f))return false;if(q&&!(f.name.toLowerCase().includes(q)||(f.ort||"").toLowerCase().includes(q)||String(f.plz).startsWith(q)||(f.kdnr||"")===q))return false;return true})
  .map(f=>({f,p:prio(f),lv:lastVisit(f),vy:(vByFirm.get(f.id)||[]).filter(v=>isDone(v)&&inR(v.date,yr)).length,oo:(oByFirm.get(f.id)||[]).filter(openO).length}))}
function renderKunden(){const rows=kuRows();const S_={prio:o=>o.p.s,name:o=>o.f.name,ort:o=>o.f.ort,status:o=>o.f.status,ad:o=>o.f.ad,werk:o=>o.f.werk,lv:o=>o.lv||"",vy:o=>o.vy,oo:o=>o.oo,ums:o=>o.f.umsatz||0};
  const g=S_[KU.sort];rows.sort((a,b)=>{const x=g(a),y=g(b);return(x>y?1:x<y?-1:0)*KU.dir});
  const th=(k,l,r)=>`<th class="s ${r?"r":""}" data-s="${k}">${l}${KU.sort===k?(KU.dir>0?" ▲":" ▼"):""}</th>`;
  $("vKunden").innerHTML=`<div class="ph"><div><h1>${isAD()?"Meine Kunden":"Kunden"}</h1><p>${num(rows.length)} Firmen</p></div><div class="sp"></div><button class="btn" id="kuX">Als Excel</button><button class="btn pri" id="kuNeu">Neue Firma anmelden</button></div>
  <div class="bar"><input type="search" id="kuQ" placeholder="Suchen …" value="${esc(KU.q)}" style="min-width:220px">
   <select id="kuAD">${isAD()?opt("","Meine Kunden",KU.ad)+TEAM.filter(t=>t.name!==myName()).map(t=>opt(t.name,t.name,KU.ad)).join(""):opt("","Alle Mitarbeiter",KU.ad)+TEAM.map(t=>opt(t.name,t.name,KU.ad)).join("")+opt(NONE,NONE,KU.ad)}</select>
   <select id="kuW">${opt("","Alle Standorte",KU.werk)}${WERKE.map(w=>opt(w.name,w.name,KU.werk)).join("")}</select>
   <select id="kuKt">${opt("","Alle Kantone",KU.kt)}${Object.keys(KTN).sort().map(k=>opt(k,k,KU.kt)).join("")}</select>
   <select id="kuSt">${opt("","Jeder Status",KU.st)}${Object.entries(ST_L).map(([k,l])=>opt(k,l,KU.st)).join("")}</select>
   <select id="kuQk">${opt("","Kein Schnellfilter",KU.quick)}${Object.entries(QK).map(([k,v])=>opt(k,v[0],KU.quick)).join("")}</select></div>
  <div class="tw"><table class="t"><thead><tr>${th("prio","Prio")}${th("name","Firma")}${th("ort","Ort")}${th("status","Status")}${th("ad","Betreut von")}${th("werk","Standort")}${th("lv","Letzter Besuch")}${th("vy","Besuche Jahr",1)}${th("oo","Offerten offen",1)}${th("ums","Umsatz",1)}</tr></thead><tbody>
  ${rows.slice(0,KU.limit).map((o,i)=>`<tr class="cl" data-i="${i}"><td><span class="prio p${o.p.level}" title="${esc(o.p.why.join(" · "))}">${o.p.s}</span></td><td><b>${esc(o.f.name)}</b>${o.p.level>=2?`<div class="hint">${esc(o.p.why[0])}</div>`:""}</td><td>${o.f.plz} ${esc(o.f.ort)}</td>
   <td><span class="tag"><i class="dot" style="background:var(--${o.f.status})"></i>${ST_L[o.f.status]}</span></td><td>${esc(o.f.ad)}${o.f.adMan?' <span class="hint">(manuell)</span>':""}</td><td>${esc(o.f.werk)}</td><td>${o.lv?fD(o.lv):'<span class="hint">nie</span>'}</td><td class="r">${o.vy||""}</td><td class="r">${o.oo||""}</td><td class="r">${o.f.umsatz?num(o.f.umsatz):""}</td></tr>`).join("")}</tbody></table></div>
  ${rows.length>KU.limit?`<div style="text-align:center;margin-top:12px"><button class="btn" id="kuMore">Weitere 200 anzeigen (${num(rows.length-KU.limit)} übrig)</button></div>`:""}`;
  const sorted=rows;$("vKunden").querySelectorAll("tr[data-i]").forEach(tr=>tr.onclick=()=>openFirm(sorted[+tr.dataset.i].f));
  $("vKunden").querySelectorAll("th[data-s]").forEach(t=>t.onclick=()=>{const k=t.dataset.s;if(KU.sort===k)KU.dir*=-1;else{KU.sort=k;KU.dir=["name","ort","ad","werk","status"].includes(k)?1:-1}renderKunden()});
  $("kuQ").oninput=debounce(e=>{KU.q=e.target.value.trim();KU.limit=100;renderKunden();$("kuQ").focus();const el=$("kuQ");el.setSelectionRange(el.value.length,el.value.length)},250);
  [["kuAD","ad"],["kuW","werk"],["kuKt","kt"],["kuSt","st"],["kuQk","quick"]].forEach(([id,k])=>$(id).onchange=e=>{KU[k]=e.target.value;KU.limit=100;renderKunden()});
  const m=$("kuMore");if(m)m.onclick=()=>{KU.limit+=200;renderKunden()};
  $("kuNeu").onclick=openNeu;
  $("kuX").onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(sorted.map(o=>({Priorität:o.p.s,Grund:o.p.why.join("; "),Firma:o.f.name,Strasse:infoOf(o.f).str,PLZ:o.f.plz,Ort:o.f.ort,Kanton:o.f.kt,Status:ST_L[o.f.status],"Betreut von":o.f.ad,Standort:o.f.werk,"Letzter Besuch":o.lv?fD(o.lv):"","Besuche Jahr":o.vy,"Offerten offen":o.oo,Kundennr:o.f.kdnr||"",Umsatz:o.f.umsatz||""}))),"Kunden");saveXlsx("Kunden_"+today()+".xlsx",wb)}}

/* ================= Offerten ================= */
const OF={view:"board",q:"",ad:"",werk:"",bear:"",per:"r12",status:"",quick:""};
function ofRows(){const rg=perRange(OF.per);const q=OF.q.toLowerCase();return OFF.filter(o=>{if(isAD()&&OF.ad===""&&o.ad!==myName())return false;if(OF.ad&&o.ad!==OF.ad)return false;if(OF.werk&&o.werk!==OF.werk)return false;if(OF.bear&&(OF.bear==="__"?o.bearbeiter:o.bearbeiter!==OF.bear))return false;
  if(OF.status&&o.status!==OF.status)return false;if(OF.quick==="stale"&&!(o.status==="versendet"&&-dTo(tsIso(o.createdAt))>14))return false;
  if(!openO(o)&&!inR(tsIso(o.closedAt||o.createdAt),rg))return false;if(q&&!((o.objekt+" "+o.firmName+" "+o.nr).toLowerCase().includes(q)))return false;return true})}
function renderOfferten(){const rows=ofRows();const T=today();const op=rows.filter(openO);const over=op.filter(o=>o.status!=="versendet"&&o.frist<T);const won=rows.filter(o=>o.status==="gewonnen"),lost=rows.filter(o=>o.status==="verloren");
  $("vOfferten").innerHTML=`<div class="ph"><div><h1>Offerten</h1><p>Aus Besuchen, vom Innendienst und aus dem Kundenportal</p></div><div class="sp"></div><button class="btn" id="ofX">Als Excel</button><div class="seg" id="ofV"><button data-v="board" aria-pressed="${OF.view==="board"}">Board</button><button data-v="list" aria-pressed="${OF.view==="list"}">Liste</button></div></div>
  <div class="kpis"><div class="kpi"><div class="l">Offen</div><div class="n">${op.length}</div><span class="d">${chf(op.reduce((s,o)=>s+(o.betrag||0),0))}</span></div><div class="kpi"><div class="l">Frist überschritten</div><div class="n" style="color:${over.length?"var(--bad)":""}">${over.length}</div></div>
   <div class="kpi"><div class="l">Gewonnen</div><div class="n">${won.length}</div><span class="d">${chf(won.reduce((s,o)=>s+(o.betrag||0),0))}</span></div><div class="kpi"><div class="l">Gewinnquote</div><div class="n">${won.length+lost.length?pct(won.length,won.length+lost.length)+" %":"–"}</div><span class="d">${PER[OF.per]}</span></div></div>
  <div class="bar"><input type="search" id="ofQ" placeholder="Objekt, Kunde, Nr." value="${esc(OF.q)}">
   <select id="ofAD">${opt("",isAD()?"Meine Offerten":"Alle Mitarbeiter",OF.ad)}${(isAD()?[]:TEAM).map(t=>opt(t.name,t.name,OF.ad)).join("")}</select>
   <select id="ofW">${opt("","Alle Standorte",OF.werk)}${WERKE.map(w=>opt(w.name,w.name,OF.werk)).join("")}</select>
   <select id="ofB">${opt("","Alle Bearbeiter",OF.bear)}${opt("__","Ohne Bearbeiter",OF.bear)}${BUERO.map(b=>opt(b,b,OF.bear)).join("")}</select>
   <select id="ofP">${Object.entries(PER).map(([k,l])=>opt(k,"Abgeschlossen: "+l,OF.per)).join("")}</select>
   ${OF.quick||OF.status?`<button class="btn sm" id="ofClr">Filter «${OF.quick==="stale"?"ohne Entscheid > 2 Wochen":OST.find(s=>s.v===OF.status).l}» entfernen</button>`:""}</div><div id="ofBody"></div>`;
  if(OF.view==="board"){$("ofBody").innerHTML=`<div class="board">${OST.map(s=>{const os=rows.filter(o=>o.status===s.v).sort((a,b)=>openO(a)?a.frist.localeCompare(b.frist):(b.closedAt||0)-(a.closedAt||0));
      return`<div class="bcol" data-s="${s.v}"><h3>${s.l} <span class="bdg n">${os.length}</span><small>${chf(os.reduce((t,o)=>t+(o.betrag||0),0))}</small></h3>${os.slice(0,40).map(o=>{const dc=openO(o)&&o.status!=="versendet"?(o.frist<T?"over":dTo(o.frist)<=3?"soon":""):"";
        return`<div class="oc ${dc}" draggable="true" data-o="${o.id}"><b>${esc(o.objekt)}</b><div class="m">${esc(o.firmName)} · ${esc(o.ad||"")}</div><div class="f"><span>bis ${fD(o.frist)}</span><span>${esc(o.werk)}</span>${o.betrag?`<span>${chf(o.betrag)}</span>`:""}${o.bearbeiter?`<span>${esc(o.bearbeiter)}</span>`:""}${o.lost?`<span>${esc(o.lost)}</span>`:""}</div></div>`}).join("")}${os.length>40?`<p class="hint">+${os.length-40} weitere in der Liste</p>`:""}</div>`}).join("")}</div>`;
    $("ofBody").querySelectorAll(".oc").forEach(c=>{c.onclick=()=>openOffer(oById(c.dataset.o));c.ondragstart=e=>e.dataTransfer.setData("text/plain",c.dataset.o)});
    $("ofBody").querySelectorAll(".bcol").forEach(col=>{col.ondragover=e=>{e.preventDefault();col.classList.add("drag")};col.ondragleave=()=>col.classList.remove("drag");col.ondrop=async e=>{e.preventDefault();col.classList.remove("drag");const o=oById(e.dataTransfer.getData("text/plain"));if(!o||o.status===col.dataset.s)return;
      if(col.dataset.s==="verloren"){openOffer(o,"verloren");return}await setOfferStatus(o,col.dataset.s)}})}
  else{$("ofBody").innerHTML=`<div class="tw"><table class="t"><thead><tr><th>Nr.</th><th>Erstellt</th><th>Objekt</th><th>Kunde</th><th>Aussendienst</th><th>Standort</th><th>Frist</th><th>Status</th><th class="r">Betrag</th></tr></thead><tbody>${rows.sort((a,b)=>b.createdAt-a.createdAt).slice(0,400).map(o=>`<tr class="cl" data-o="${o.id}"><td>${esc(o.nr)}</td><td>${fD(tsIso(o.createdAt))}</td><td><b>${esc(o.objekt)}</b></td><td>${esc(o.firmName)}</td><td>${esc(o.ad||"")}</td><td>${esc(o.werk)}</td><td>${fD(o.frist)}</td><td><span class="tag ${o.status==="gewonnen"?"ok":o.status==="verloren"?"bad":"info"}">${OST.find(s=>s.v===o.status).l}</span></td><td class="r">${o.betrag?num(o.betrag):""}</td></tr>`).join("")}</tbody></table></div>`;
    $("ofBody").querySelectorAll("tr[data-o]").forEach(t=>t.onclick=()=>openOffer(oById(t.dataset.o)))}
  $("ofV").querySelectorAll("button").forEach(b=>b.onclick=()=>{OF.view=b.dataset.v;renderOfferten()});
  $("ofQ").oninput=debounce(e=>{OF.q=e.target.value.trim();renderOfferten();const el=$("ofQ");el.focus();el.setSelectionRange(el.value.length,el.value.length)},250);
  [["ofAD","ad"],["ofW","werk"],["ofB","bear"],["ofP","per"]].forEach(([id,k])=>$(id).onchange=e=>{OF[k]=e.target.value;renderOfferten()});
  const c=$("ofClr");if(c)c.onclick=()=>{OF.quick="";OF.status="";renderOfferten()};
  $("ofX").onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(REPORTS.offerten.cols.length?rows.map(o=>Object.fromEntries(REPORTS.offerten.cols.map(c=>[c.l,c.g(o)]))):[]),"Offerten");saveXlsx("Offerten_"+today()+".xlsx",wb)}}
async function setOfferStatus(o,s,extra){const n={...o,...(extra||{}),status:s,closedAt:["gewonnen","verloren"].includes(s)?Date.now():0,log:[...(o.log||[]),{t:Date.now(),by:myName(),txt:"Status: "+OST.find(x=>x.v===s).l+(extra&&extra.lost?" ("+extra.lost+")":"")}]};delete n.demo;await Store.put("offers",n.id,n);mirrorOffer(n);renderCurrent();toast("Offerte: "+OST.find(x=>x.v===s).l)}
