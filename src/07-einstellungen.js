"use strict";
/* Einstellungen (nur GL) */
/* ================= Einstellungen ================= */
function renderSettings(){const c=S.config;
  $("vSettings").innerHTML=`<div class="ph"><div><h1>Einstellungen</h1><p>Nur für die Geschäftsleitung</p></div></div>
  <div class="grid g2"><div class="card"><h2>Aussendienst-Team</h2><div class="teamed hint" style="font-weight:600"><span>Farbe</span><span>Name</span><span>Ziel / Woche</span><span></span></div><div id="sTeam">${(c.team||[]).map((t,i)=>`<div class="teamed"><input type="color" value="${esc(t.color)}" data-i="${i}" data-k="color" aria-label="Farbe"><input type="text" value="${esc(t.name)}" data-i="${i}" data-k="name" aria-label="Name"><input type="number" min="1" max="30" value="${t.ziel||8}" data-i="${i}" data-k="ziel" aria-label="Ziel"><button class="btn sm ghost" data-del="${i}" aria-label="Entfernen">×</button></div>`).join("")}</div>
    <button class="btn sm" id="sAdd">+ Mitarbeiter</button><p class="hint">Gebiete teilen Sie auf der <a href="#karte" id="sGeb">Karte unter «Gebiete»</a> zu.</p></div>
   <div class="card"><h2>Standorte und Schwesterfirmen</h2><div id="sWerke">${(c.werke||[]).map((w,i)=>`<div style="display:grid;grid-template-columns:1.3fr 80px 1.5fr 36px;gap:8px;margin-bottom:6px"><input type="text" value="${esc(w.name)}" data-w="${i}" data-k="name" aria-label="Name"><input type="text" value="${esc(w.plz)}" data-w="${i}" data-k="plz" aria-label="PLZ"><input type="text" value="${esc(w.prod||"")}" data-w="${i}" data-k="prod" aria-label="Produkte"><button class="btn sm ghost" data-wdel="${i}" aria-label="Entfernen">×</button></div>`).join("")}</div><button class="btn sm" id="sWAdd">+ Standort</button></div>
   ${bossCardsHTML()}
   <div class="card"><h2>Geschäftsleitung</h2><label class="f" for="sGL">Name</label><input type="text" id="sGL" value="${esc(c.glName||"")}"></div>
   <div class="card"><h2>Innendienst</h2><label class="f" for="sBuero">Namen (Offertenbüro, Koordination), durch Komma getrennt</label><input type="text" id="sBuero" value="${esc((c.buero||[]).join(", "))}">
    <label class="f" for="sMon">Eingeschlafener Kunde: keine Bestellung seit Monaten</label><input type="number" id="sMon" min="3" max="60" value="${c.months}" style="max-width:120px"></div>
   <div class="card"><h2>Daten</h2><p class="hint">Live-Betrieb: Es werden nur echte Daten angezeigt.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="sBak">Sicherung exportieren</button></div></div></div>
  <div class="foot"><button class="btn pri" id="sSave">Einstellungen speichern</button></div>
  <div class="card gebT" style="margin-top:14px"><h2>Gebiete: Kantone zuteilen<span class="sp"></span><a class="btn sm" href="#karte" id="sGeb2">Auf der Karte</a></h2><p class="hint">Jede Änderung gilt sofort für alle Firmen im Kanton. Einzelne Firmen weichen Sie im Firmenfenster ab.</p>
   <div class="tw" style="border:0"><table class="t"><thead><tr><th>Kanton</th><th>Aussendienst</th><th>Standort / Schwesterfirma</th><th class="r">Firmen</th></tr></thead><tbody>${Object.keys(KTN).sort().map(k=>`<tr><td><b>${k}</b> ${KTN[k]}</td><td><select data-ra="${k}">${opt("","– niemand –",c.regAD[k]||"")}${TEAM.map(t=>opt(t.name,t.name,c.regAD[k]||"")).join("")}</select></td><td><select data-rw="${k}">${opt("","– nächster Standort –",c.regWerk[k]||"")}${WERKE.map(w=>opt(w.name,w.name,c.regWerk[k]||"")).join("")}</select></td><td class="r">${num(firms.filter(f=>f.kt===k).length)}</td></tr>`).join("")}</tbody></table></div></div>`;
  $("vSettings").querySelectorAll("[data-ra]").forEach(s=>s.onchange=()=>setRegion("regAD",s.dataset.ra,s.value));
  $("vSettings").querySelectorAll("[data-rw]").forEach(s=>s.onchange=()=>setRegion("regWerk",s.dataset.rw,s.value));
  $("sGeb2").onclick=()=>{K.mode="gebiete"};
  const read=()=>{const team=[...$("sTeam").querySelectorAll(".teamed")].map(r=>({color:r.querySelector('[data-k=color]').value,name:r.querySelector('[data-k=name]').value.trim(),ziel:+r.querySelector('[data-k=ziel]').value||8}));
    const werke=[...$("sWerke").children].map(r=>({name:r.querySelector('[data-k=name]').value.trim(),plz:+r.querySelector('[data-k=plz]').value||0,prod:r.querySelector('[data-k=prod]').value.trim()}));return{team,werke}};
  $("sAdd").onclick=()=>{const x=read();S.config.team=[...x.team,{name:"Neue Person",color:"#4A90A4",ziel:8}];S.config.werke=x.werke;renderSettings()};
  $("sWAdd").onclick=()=>{const x=read();S.config.team=x.team;S.config.werke=[...x.werke,{name:"Neuer Standort",plz:8000,prod:""}];renderSettings()};
  $("vSettings").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const x=read();x.team.splice(+b.dataset.del,1);S.config.team=x.team;S.config.werke=x.werke;renderSettings()});
  $("vSettings").querySelectorAll("[data-wdel]").forEach(b=>b.onclick=()=>{const x=read();x.werke.splice(+b.dataset.wdel,1);S.config.team=x.team;S.config.werke=x.werke;renderSettings()});
  bossCardsBind();
  $("sGeb").onclick=()=>{K.mode="gebiete"};
  $("sBak").onclick=()=>saveFile("Sicherung_Aussendienst_"+today()+".json",new Blob([JSON.stringify({version:5,exportiert:new Date().toISOString(),config:S.config,assign:S.assign,crm:S.crm,offers:S.offers,visits:S.visits},null,1)]));
  $("sSave").onclick=async()=>{const x=read();const old=(S.config.team||[]).map(t=>t.name);const bad=x.team.find(t=>!t.name);if(bad){toast("Jeder Mitarbeiter braucht einen Namen.");return}
    x.team.forEach((t,i)=>{const o=old[i];if(o&&o!==t.name){Object.keys(S.config.regAD).forEach(k=>{if(S.config.regAD[k]===o)S.config.regAD[k]=t.name})}});
    S.config={...S.config,team:x.team,werke:x.werke.filter(w=>w.name&&PLZMAP.get(w.plz)),buero:$("sBuero").value.split(",").map(s=>s.trim()).filter(Boolean),months:Math.max(3,+$("sMon").value||12),demoAct:false,glName:$("sGL").value.trim()||"Geschäftsleitung"};
    await Store.putConfig();applyConfig();fillRole();renderCurrent();toast("Gespeichert")}}
