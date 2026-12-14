"use strict";
/* Kalender: Team, Woche, Monat */
/* ================= Kalender ================= */
const CAL={view:null,date:today(),ads:null};
function calAds(){if(isAD())return[myName()];if(!CAL.ads)CAL.ads=TEAM.map(t=>t.name);return CAL.ads}
function renderKalender(){const ads=calAds();if(!CAL.view||(isAD()&&CAL.view==="team"))CAL.view=isAD()?"week":"team";const v=CAL.view;const d0=v!=="month"?mondayOf(CAL.date):CAL.date.slice(0,8)+"01";
  const label=v!=="month"?`${fD(d0)} – ${fD(addD(d0,4))} · KW ${kw(d0)}`:new Date(d0+"T12:00:00").toLocaleDateString("de-CH",{month:"long",year:"numeric"});
  const showAll=!isAD();const missN=VIS.filter(x=>isMiss(x)&&ads.includes(x.ad)).length;
  $("vKalender").innerHTML=`<div class="ph"><div><h1>Kalender</h1><p>${isAD()?"Ihre Termine und Besuche":"Termine des Aussendienstes"}</p></div><div class="sp"></div>
    ${isID()?"":`<button class="btn" id="cDay">Besuchstag planen</button><button class="btn pri" id="cNew">+ Termin</button>`}</div>
   <div class="bar"><button class="btn" id="cPrev" aria-label="Zurück">‹</button><button class="btn" id="cToday">Heute</button><button class="btn" id="cNext" aria-label="Weiter">›</button><b style="font-size:16px;margin-left:6px">${label}</b><div class="sp"></div>
    ${missN?`<span class="tag bad">${missN} ohne Protokoll</span>`:""}<div class="seg" id="cView">${isAD()?"":`<button data-v="team" aria-pressed="${v==="team"}">Team</button>`}<button data-v="week" aria-pressed="${v==="week"}">Woche</button><button data-v="month" aria-pressed="${v==="month"}">Monat</button></div></div>
   ${showAll?`<div class="adleg" style="margin-bottom:12px">${TEAM.map(t=>`<button data-ad="${esc(t.name)}" aria-pressed="${ads.includes(t.name)}"><span class="av" style="background:${t.color};width:22px;height:22px;font-size:10px">${ini(t.name)}</span>${esc(t.name)}</button>`).join("")}<button id="cAll" class="btn sm ghost">Alle</button></div>`:""}
   <div class="cal" id="calBody"></div><p class="hint" style="margin-top:8px">Auf einen freien Platz klicken, um einen Termin zu erfassen. Rot gestrichelt: Besuch ohne Protokoll.</p>`;
  const evs=VIS.filter(x=>ads.includes(x.ad));
  $("calBody").innerHTML=v==="team"?teamHTML(d0,ads,evs):v==="week"?weekHTML(d0,evs):monthHTML(d0,evs);
  $("cPrev").onclick=()=>{CAL.date=v!=="month"?addD(d0,-7):iso(new Date(new Date(d0).getFullYear(),new Date(d0).getMonth()-1,1));renderKalender()};
  $("cNext").onclick=()=>{CAL.date=v!=="month"?addD(d0,7):iso(new Date(new Date(d0).getFullYear(),new Date(d0).getMonth()+1,1));renderKalender()};
  $("cToday").onclick=()=>{CAL.date=today();renderKalender()};
  $("cView").querySelectorAll("button").forEach(b=>b.onclick=()=>{CAL.view=b.dataset.v;renderKalender()});
  const cn=$("cNew");if(cn)cn.onclick=()=>openTermin(null,{});const cd=$("cDay");if(cd)cd.onclick=openDay;
  $("vKalender").querySelectorAll(".adleg [data-ad]").forEach(b=>b.onclick=()=>{const n=b.dataset.ad;const s=new Set(calAds());if(s.has(n)&&s.size>1)s.delete(n);else s.add(n);CAL.ads=[...s];renderKalender()});
  const ca=$("cAll");if(ca)ca.onclick=()=>{CAL.ads=TEAM.map(t=>t.name);renderKalender()};
  $("calBody").querySelectorAll("[data-ev]").forEach(e=>e.onclick=x=>{x.stopPropagation();openEvent(e.dataset.ev)});
  $("calBody").querySelectorAll(".col[data-d]").forEach(c=>c.onclick=e=>{if(isID())return;const rect=c.getBoundingClientRect();const mins=Math.max(7*60,Math.min(18*60,7*60+Math.floor((e.clientY-rect.top)/48*4)*15));openTermin(null,{date:c.dataset.d,from:tm(mins),to:tm(mins+60)})});
  $("calBody").querySelectorAll(".d[data-d]").forEach(c=>c.onclick=()=>{if(isID())return;openTermin(null,{date:c.dataset.d})});
  $("calBody").querySelectorAll(".cell[data-d]").forEach(c=>c.onclick=()=>{if(isID())return;openTermin(null,{date:c.dataset.d,ad:c.dataset.ad})});
  const sc=$("calBody");if(v==="week")sc.scrollTop=0}
function teamHTML(d0,ads,evs){const days=[0,1,2,3,4].map(i=>addD(d0,i));const T=today();
  let h=`<div class="team" style="--days:5"><div class="th" style="text-align:left">Mitarbeiter</div>${days.map(d=>`<div class="th ${d===T?"tdy":""}">${new Date(d+"T12:00:00").toLocaleDateString("de-CH",{weekday:"short"})}<b>${+d.slice(8)}</b></div>`).join("")}`;
  TEAM.filter(t=>ads.includes(t.name)).forEach(t=>{const wk=evs.filter(x=>x.ad===t.name&&x.date>=d0&&x.date<=addD(d0,6)&&x.status!=="abgesagt");const dn=wk.filter(isDone).length,ms=wk.filter(isMiss).length;
    h+=`<div class="who"><span class="av" style="background:${t.color}">${ini(t.name)}</span><div><b>${esc(t.name)}</b><small>${wk.length} Termine · ${dn}/${t.ziel} besucht${ms?` · <span style="color:var(--bad);font-weight:700">${ms} ohne Protokoll</span>`:""}</small></div></div>`;
    days.forEach(d=>{const es=evs.filter(x=>x.ad===t.name&&x.date===d).sort((a,b)=>a.from.localeCompare(b.from));
      h+=`<div class="cell ${d===T?"tdy":""}" data-d="${d}" data-ad="${esc(t.name)}">${es.map(e=>{const f=byId.get(e.firmId)||{};const c=isDone(e)?"done":isMiss(e)?"miss":e.status==="abgesagt"?"cx":"plan";return`<span class="tchip ${c}" data-ev="${e.id}" title="${esc(e.from+"–"+e.to+" "+(f.name||"")+", "+(f.ort||""))}"><b>${esc(e.from)}</b>${isDone(e)?"✓ ":isMiss(e)?"! ":""}${esc(f.name||"")}</span>`}).join("")}</div>`})});
  return h+"</div>"}
function kw(s){const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+3-((d.getDay()+6)%7));const w1=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-w1)/864e5-3+((w1.getDay()+6)%7))/7)}
function evCls(x){return isDone(x)?"done":x.status==="abgesagt"?"cx":isMiss(x)?"miss":""}
function weekHTML(d0,evs){const days=[0,1,2,3,4].map(i=>addD(d0,i));const sat=evs.some(x=>x.date===addD(d0,5));if(sat)days.push(addD(d0,5));const T=today();
  let h=`<div class="wk" style="--days:${days.length}"><div class="hd"></div>${days.map(d=>`<div class="hd ${d===T?"tdy":""}">${new Date(d+"T12:00:00").toLocaleDateString("de-CH",{weekday:"short"})}<b>${+d.slice(8)}</b></div>`).join("")}`;
  h+=`<div class="tc">${Array.from({length:12},(_,i)=>`<div>${7+i}:00</div>`).join("")}</div>`;
  days.forEach(d=>{const es=evs.filter(x=>x.date===d).sort((a,b)=>a.from.localeCompare(b.from));const lanes=[];es.forEach(e=>{let l=0;while(lanes[l]&&lanes[l]>tmin(e.from))l++;lanes[l]=tmin(e.to);e._l=l});const nl=Math.max(1,lanes.length);
    h+=`<div class="col ${d===T?"tdy":""}" data-d="${d}" style="height:${12*48}px">${es.map(e=>{const top=(tmin(e.from)-420)/60*48,ht=Math.max(22,(tmin(e.to)-tmin(e.from))/60*48-2);const f=byId.get(e.firmId)||{};const c=adColor(e.ad);const w=100/nl;
      return`<div class="ev ${evCls(e)}" data-ev="${e.id}" style="top:${top}px;height:${ht}px;left:calc(${e._l*w}% + 2px);right:auto;width:calc(${w}% - 4px);border-left-color:${c};background:color-mix(in srgb,${c} 14%,var(--panel))" title="${esc(e.from+" "+(f.name||""))}"><span class="st">${isDone(e)?"✓":isMiss(e)?"!":""}</span><b>${esc(f.name||"")}</b>${esc(e.from)} · ${esc(f.ort||"")}${nl===1?"<br>"+esc(e.ad.split(" ")[0]):""}</div>`}).join("")}
      ${d===T?`<div class="nowln" style="top:${(new Date().getHours()*60+new Date().getMinutes()-420)/60*48}px"></div>`:""}</div>`});
  return h+"</div>"}
function monthHTML(d0,evs){const f=new Date(d0+"T12:00:00");const st=new Date(f);st.setDate(1-((f.getDay()+6)%7));const T=today();
  let h=`<div class="mo">${["Mo","Di","Mi","Do","Fr","Sa","So"].map(x=>`<div class="h">${x}</div>`).join("")}`;
  for(let i=0;i<42;i++){const d=new Date(st);d.setDate(st.getDate()+i);if(i>=35&&d.getMonth()!==f.getMonth())break;const s=iso(d);const es=evs.filter(x=>x.date===s).sort((a,b)=>a.from.localeCompare(b.from));
    h+=`<div class="d ${d.getMonth()!==f.getMonth()?"out":""} ${s===T?"tdy":""}" data-d="${s}"><span class="n">${d.getDate()}</span>${es.slice(0,4).map(e=>{const c=adColor(e.ad);const fi=byId.get(e.firmId)||{};return`<span class="ch ${evCls(e)}" data-ev="${e.id}" style="border-left-color:${c};background:color-mix(in srgb,${c} 13%,var(--panel))">${isMiss(e)?"! ":isDone(e)?"✓ ":""}${esc(e.from)} ${esc(fi.name||"")}</span>`}).join("")}${es.length>4?`<span class="hint">+${es.length-4} weitere</span>`:""}</div>`}
  return h+"</div>"}
