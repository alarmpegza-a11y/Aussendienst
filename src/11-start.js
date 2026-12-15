"use strict";
/* Globale Events und Start */
/* ================= Allgemein & Start ================= */
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.querySelector("dialog[open]")&&DR.f)closeDrawer()});
window.addEventListener("storage",async e=>{if(!e.key)return;if(e.key.startsWith("pelink_")){await syncPortalOffers();renderCurrent();if(e.key==="pelink_requests")toast("Neue Daten aus dem Kundenportal");return}
  if(e.key.startsWith("pe5_")&&!S.db){const k=e.key.slice(4);if(COLLS.includes(k)){const before=unreadN();S[k]=LS.get(k,{});reindex();if(k==="msgs"&&unreadN()>before){const m=visMsgs().filter(isUnread).pop();toast("Neue Nachricht von "+(m?m.from:""))}}
    else if(k==="config"){S.config={...JSON.parse(JSON.stringify(DEF)),...LS.get("config",{})};applyConfig()}else if(k==="assign"){S.assign=LS.get("assign",{});firms.forEach(enrich);reindex()}else return;renderCurrent()}});
document.querySelectorAll("#themeSeg button").forEach(b=>b.onclick=()=>applyTheme(b.dataset.v));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(THEME==="auto")applyTheme("auto")});
initHilfe();
(async()=>{applyTheme(THEME);linkSeed();loadFirms();applyConfig();fillRole();fbStart();
  if(!window.claude){downloads={save:async({filename,data})=>{const a=document.createElement("a");a.href=URL.createObjectURL(data);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}}}
  else{try{downloads=await window.claude.use("downloads")}catch(e){downloads=null}}
  setInterval(()=>{if(cur==="kalender"&&!document.querySelector("dialog[open]"))renderKalender()},300000)})();
