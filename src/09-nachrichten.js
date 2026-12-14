"use strict";
/* Nachrichten, Teilen, Aufträge */
/* ================= Nachrichten ================= */
let MSGS=[],DM={};
const glName=()=>S.config.glName||"Daniele Porcella";
const people=()=>[glName(),...TEAM.map(t=>t.name),...BUERO];
const roleLabel=n=>n===glName()?"Geschäftsleitung":TEAM.some(t=>t.name===n)?"Aussendienst":BUERO.includes(n)?"Innendienst":"";
const pColor=n=>n===glName()?"#17212B":TEAM.some(t=>t.name===n)?adColor(n):"#5F6B76";
function genDemoMsgs(){DM={};if(!S.config.demoAct||!isDemoFirms||!TEAM.length)return;const gl=glName();const now=Date.now(),H=36e5;
  const T=n=>TEAM[n%TEAM.length].name;const fOf=(ad,fn)=>firms.filter(f=>f.ad===ad).filter(fn).sort((a,b)=>(b.umsatz||0)-(a.umsatz||0))[0];
  const f1=fOf(T(0),f=>f.status==="aktiv"),f2=fOf(T(1),f=>f.status==="schlaf"),o3=OFF.find(o=>o.ad===T(2)&&o.status==="versendet"),v4=VIS.find(v=>v.ad===T(4)&&v.protocol&&v.protocol.neg),o5=OFF.find(o=>o.ad===T(5)&&o.status==="bearbeitung");
  const add=(id,m)=>DM[id]={id,demo:true,readBy:{},hidden:{},...m};
  if(f1)add("dm1",{from:T(0),to:gl,text:"Kunde möchte mit dir über die Konditionen 2027 sprechen. Kannst du ihn diese Woche anrufen?",att:{t:"firm",id:f1.id},createdAt:now-26*H});
  if(f2){add("dm2",{from:gl,to:T(1),text:"War früher ein grosser Kunde – bitte bis Freitag besuchen und herausfinden, warum nichts mehr kommt.",att:{t:"firm",id:f2.id},task:{due:addD(today(),3),done:false},createdAt:now-22*H,readBy:{[T(1)]:true}});
    add("dm3",{from:T(1),to:gl,text:"Mache ich, Termin ist am Donnerstag um 9 Uhr.",createdAt:now-20*H,readBy:{[gl]:true}})}
  if(o3)add("dm4",{from:T(2),to:gl,text:"Offerte ist raus, Kunde vergleicht mit der Konkurrenz. Haben wir Preisspielraum?",att:{t:"offer",id:o3.id},createdAt:now-5*H});
  if(v4)add("dm5",{from:gl,to:T(4),text:"Bitte die Reklamation aus deinem Besuch mit der Produktion klären und dem Kunden Rückmeldung geben.",att:{t:"visit",id:v4.id},task:{due:addD(today(),5),done:false},createdAt:now-50*H,readBy:{[T(4)]:true}});
  if(o5&&BUERO[0])add("dm6",{from:BUERO[0],to:T(5),text:"Für diese Offerte fehlen noch die Pläne – kannst du beim Kunden nachfragen?",att:{t:"offer",id:o5.id},createdAt:now-3*H})}
function reindexMsgs(){MSGS=Object.values({...DM,...S.msgs}).sort((a,b)=>a.createdAt-b.createdAt)}
const visMsgs=()=>{const n=myName();return MSGS.filter(m=>(m.from===n||m.to===n)&&!(m.hidden||{})[n])};
const isUnread=m=>m.to===myName()&&!(m.readBy||{})[myName()]&&!m.deleted;
const unreadN=()=>visMsgs().filter(isUnread).length;
function attInfo(a){if(!a)return null;if(a.t==="firm"){const f=byId.get(a.id);return f?{ic:"🏢",l:f.name,s:`${f.plz} ${f.ort} · ${ST_L[f.status]} · ${f.ad}`,open:()=>openFirm(f)}:null}
  if(a.t==="offer"){const o=oById(a.id);return o?{ic:"📄",l:"Offerte: "+o.objekt,s:`${o.firmName} · ${OST.find(s=>s.v===o.status).l}${o.betrag?" · "+chf(o.betrag):""}`,open:()=>openOffer(o)}:null}
  if(a.t==="visit"){const v=vById(a.id);const f=v&&byId.get(v.firmId);return v?{ic:"🗓",l:(isDone(v)?"Besuchsprotokoll: ":"Termin: ")+(f?f.name:""),s:`${fD(v.date)} ${v.from} · ${v.ad}`,open:()=>openEvent(v.id)}:null}return null}
const MS={with:null,att:null,task:false,due:"",reply:null};
async function sendMsg(to,text,att,task){const id="m"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const m={id,from:myName(),to,text:text.trim(),att:att||null,task:task?{due:task.due||"",done:false}:null,createdAt:Date.now(),readBy:{[myName()]:true},hidden:{}};await Store.put("msgs",id,m);return m}
async function patchMsg(m,ch){const n={...m,...ch};delete n.demo;await Store.put("msgs",n.id,n)}
function convs(){const n=myName();const by=new Map();visMsgs().forEach(m=>{const p=m.from===n?m.to:m.from;const c=by.get(p)||{p,last:null,un:0};c.last=m;if(isUnread(m))c.un++;by.set(p,c)});
  const list=[...by.values()].sort((a,b)=>b.last.createdAt-a.last.createdAt);people().filter(p=>p!==n&&!by.has(p)).forEach(p=>list.push({p,last:null,un:0}));return list}
function msgTime(t){const d=new Date(t);const td=today();const s=iso(d);return s===td?d.toLocaleTimeString("de-CH",{hour:"2-digit",minute:"2-digit"}):dTo(s)===-1?"Gestern":d.toLocaleDateString("de-CH",{day:"numeric",month:"numeric"})}
function renderMsgs(){const n=myName();const cs=convs();if(!MS.with||!people().includes(MS.with)||MS.with===n)MS.with=(cs.find(c=>c.last)||cs[0]||{}).p||null;
  const thread=visMsgs().filter(m=>(m.from===MS.with&&m.to===n)||(m.from===n&&m.to===MS.with));
  $("vMsg").innerHTML=`<div class="msgwrap"><aside class="msglist"><div class="msgh"><h1 style="font-size:22px">Nachrichten</h1></div>
    ${cs.map(c=>`<button class="conv ${c.p===MS.with?"on":""}" data-p="${esc(c.p)}"><span class="av" style="background:${pColor(c.p)}">${ini(c.p)}</span><span class="cx"><b>${esc(c.p)}</b><small>${c.last?esc((c.last.from===n?"Sie: ":"")+(c.last.deleted?"Nachricht gelöscht":c.last.text||(c.last.att?"Anhang":""))):esc(roleLabel(c.p))}</small></span><span class="cr">${c.last?`<small>${msgTime(c.last.createdAt)}</small>`:""}${c.un?`<span class="bdg">${c.un}</span>`:""}</span></button>`).join("")}</aside>
   <section class="thread">${MS.with?`<div class="thh"><span class="av" style="background:${pColor(MS.with)}">${ini(MS.with)}</span><div><b>${esc(MS.with)}</b><div class="hint">${esc(roleLabel(MS.with))}</div></div></div>
    <div class="tbody" id="tbody">${thread.length?thread.map(m=>bubble(m)).join(""):`<div class="empty" style="text-align:center;margin-top:40px">Noch keine Nachrichten mit ${esc(MS.with)}.<br>Teilen Sie Kunden, Offerten oder Besuche direkt aus dem Firmenfenster.</div>`}</div>
    <div class="compose">${MS.reply?`<div class="replyq">Antwort auf: «${esc((MS.reply.text||"").slice(0,90))}» <button class="linkx" id="rqX" aria-label="Entfernen">×</button></div>`:""}
     ${MS.att?attChip(MS.att,true):""}
     <div class="crow"><button class="btn ghost" id="cAtt" title="Kunde anhängen" aria-label="Kunde anhängen"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6l8.3-8.3"/></svg></button>
      <textarea id="cTxt" rows="1" placeholder="Nachricht an ${esc(MS.with.split(" ")[0])} …"></textarea><button class="btn pri" id="cSend">Senden</button></div>
     <div class="ac" id="cAttW" hidden><input type="text" id="cAttQ" placeholder="Firma suchen und anhängen …" autocomplete="off"><div class="acl" id="cAttL" hidden></div></div>
     ${isGL()&&MS.with!==n?`<label class="chk" style="margin-top:6px"><input type="checkbox" id="cTask" ${MS.task?"checked":""}> Als Auftrag mit Frist <input type="date" id="cDue" value="${MS.due||addD(today(),5)}" style="width:auto;margin-left:6px" ${MS.task?"":"disabled"}></label>`:""}</div>`:'<div class="empty" style="margin:40px auto">Keine Kontakte.</div>'}</section></div>`;
  $("vMsg").querySelectorAll(".conv").forEach(b=>b.onclick=()=>{MS.with=b.dataset.p;MS.reply=null;renderMsgs()});
  if(!MS.with)return;const tb=$("tbody");tb.scrollTop=tb.scrollHeight;
  thread.filter(isUnread).forEach(m=>patchMsg(m,{readBy:{...(m.readBy||{}),[n]:true}}));
  if(thread.some(isUnread))setTimeout(renderNav,50);
  bindBubbles(tb);const ax=$("vMsg").querySelector(".attchip .linkx");if(ax)ax.onclick=()=>{MS.att=null;renderMsgs()};
  const rx=$("rqX");if(rx)rx.onclick=()=>{MS.reply=null;renderMsgs()};
  $("cAtt").onclick=()=>{$("cAttW").hidden=!$("cAttW").hidden;if(!$("cAttW").hidden)$("cAttQ").focus()};
  acBind($("cAttQ"),$("cAttL"),f=>{MS.att={t:"firm",id:f.id};renderMsgs()});
  const tk=$("cTask");if(tk)tk.onchange=()=>{MS.task=tk.checked;$("cDue").disabled=!tk.checked};const du=$("cDue");if(du)du.onchange=()=>MS.due=du.value;
  const txt=$("cTxt");txt.oninput=()=>{txt.style.height="auto";txt.style.height=Math.min(140,txt.scrollHeight)+"px"};
  txt.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("cSend").click()}};
  $("cSend").onclick=async()=>{const t=txt.value;if(!t.trim()&&!MS.att){txt.focus();return}const text=MS.reply?`↪ «${(MS.reply.text||"").slice(0,60)}»\n${t}`:t;
    await sendMsg(MS.with,text,MS.att,MS.task?{due:MS.due||addD(today(),5)}:null);MS.att=null;MS.task=false;MS.reply=null;renderMsgs();renderNav();$("cTxt").focus()}}
function attChip(a,removable){const i=attInfo(a);if(!i)return`<div class="attchip"><span>Anhang nicht mehr verfügbar</span></div>`;return`<div class="attchip" data-att='${esc(JSON.stringify(a))}'><span class="ai">${i.ic}</span><span class="at"><b>${esc(i.l)}</b><small>${esc(i.s)}</small></span>${removable?'<button class="linkx" aria-label="Anhang entfernen">×</button>':""}</div>`}
function bubble(m){const mine=m.from===myName();if(m.deleted)return`<div class="bub ${mine?"me":""} del"><i>Nachricht gelöscht</i><div class="bm">${msgTime(m.createdAt)}</div></div>`;
  const t=m.task;const over=t&&!t.done&&t.due&&t.due<today();
  return`<div class="bub ${mine?"me":""}" data-m="${m.id}">${t?`<div class="task ${t.done?"done":over?"over":""}">${t.done?"✓ Auftrag erledigt":"Auftrag"}${t.due?" · bis "+fD(t.due):""}</div>`:""}
   ${m.text?`<div class="bt">${esc(m.text).replace(/\n/g,"<br>")}</div>`:""}${m.att?attChip(m.att):""}
   <div class="bm">${msgTime(m.createdAt)}${mine?(m.readBy||{})[m.to]?" · gelesen":"":""}</div>
   <div class="bact">${!mine&&t&&!t.done?`<button class="btn sm pri" data-done="${m.id}">Erledigt</button>`:""}${!mine?`<button class="btn sm" data-rep="${m.id}">Antworten</button>`:""}<button class="btn sm ghost" data-del="${m.id}">Löschen</button></div></div>`}
function bindBubbles(root){const byMid=id=>MSGS.find(m=>m.id===id);
  root.querySelectorAll(".attchip[data-att]").forEach(c=>c.onclick=e=>{if(e.target.closest(".linkx"))return;const i=attInfo(JSON.parse(c.dataset.att));if(i)i.open()});
  root.querySelectorAll("[data-done]").forEach(b=>b.onclick=async()=>{const m=byMid(b.dataset.done);await patchMsg(m,{task:{...m.task,done:true,doneAt:Date.now()}});await sendMsg(m.from,"✓ Auftrag erledigt: «"+(m.text||"").slice(0,60)+"»",m.att,null);renderCurrent();toast("Als erledigt gemeldet")});
  root.querySelectorAll("[data-rep]").forEach(b=>b.onclick=()=>{MS.reply=byMid(b.dataset.rep);if(cur!=="nachrichten"){MS.with=MS.reply.from;go("nachrichten")}else{renderMsgs()}setTimeout(()=>$("cTxt")&&$("cTxt").focus(),50)});
  root.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{const m=byMid(b.dataset.del);if(m.from===myName()){if(!confirm("Nachricht für alle löschen?"))return;await patchMsg(m,{deleted:true,text:"",att:null,task:null})}else{if(!confirm("Nachricht bei Ihnen löschen?"))return;await patchMsg(m,{hidden:{...(m.hidden||{}),[myName()]:true}})}renderCurrent()})}
/* Teilen-Dialog */
let SH=null;
function openShare(att,asTask){SH={att};const n=myName();const ps=people().filter(p=>p!==n);const def=asTask?(att&&att.t==="firm"&&byId.get(att.id)?byId.get(att.id).ad:ps.find(p=>TEAM.some(t=>t.name===p))):ps[0];
  $("shTo").innerHTML=`<optgroup label="Geschäftsleitung">${ps.filter(p=>p===glName()).map(p=>opt(p,p,def)).join("")}</optgroup><optgroup label="Aussendienst">${ps.filter(p=>TEAM.some(t=>t.name===p)).map(p=>opt(p,p,def)).join("")}</optgroup><optgroup label="Innendienst">${ps.filter(p=>BUERO.includes(p)).map(p=>opt(p,p,def)).join("")}</optgroup>`;
  $("shAtt").innerHTML=att?attChip(att):"";$("shTxt").value="";$("shTaskW").hidden=!isGL();$("shTask").checked=!!asTask;$("shDue").value=addD(today(),5);$("shDue").disabled=!asTask;
  $("shTitle").textContent=asTask?"Auftrag erteilen":"Teilen";$("shErr").textContent="";$("dlgShare").showModal();setTimeout(()=>$("shTxt").focus(),50)}
$("shTask").onchange=()=>{$("shDue").disabled=!$("shTask").checked;$("shTitle").textContent=$("shTask").checked?"Auftrag erteilen":"Teilen"};
$("fShare").onsubmit=async e=>{e.preventDefault();const to=$("shTo").value;const t=$("shTxt").value;if(!t.trim()){$("shErr").textContent="Bitte eine kurze Nachricht schreiben.";return}
  await sendMsg(to,t,SH.att,$("shTask").checked?{due:$("shDue").value}:null);$("dlgShare").close();renderNav();toast(($("shTask").checked?"Auftrag an ":"Geteilt mit ")+to)};
/* Aufträge im Cockpit */
function tasksTo(n){return MSGS.filter(m=>m.to===n&&m.task&&!m.task.done&&!m.deleted&&!(m.hidden||{})[n]).sort((a,b)=>(a.task.due||"9").localeCompare(b.task.due||"9"))}
function tasksFrom(n){return MSGS.filter(m=>m.from===n&&m.task&&!m.deleted).sort((a,b)=>(a.task.done-b.task.done)||(a.task.due||"9").localeCompare(b.task.due||"9"))}
function taskCard(list,mode){if(!list.length)return`<p class="empty">${mode==="to"?"Keine offenen Aufträge.":"Noch keine Aufträge erteilt. Im Firmenfenster «Auftrag erteilen»."}</p>`;
  return list.slice(0,8).map(m=>{const i=attInfo(m.att);const over=!m.task.done&&m.task.due&&m.task.due<today();return`<div class="ins" data-tm="${m.id}"><span class="ic ${m.task.done?"ok":over?"bad":"warn"}">${m.task.done?"✓":fD(m.task.due).slice(0,5)}</span><div style="flex:1"><div class="tt">${esc(i?i.l:(m.text||"").slice(0,50))}</div><div class="ds">${mode==="to"?"von "+esc(m.from):"an "+esc(m.to)} · ${esc((m.text||"").slice(0,90))}</div></div>${mode==="to"?`<button class="btn sm" data-done="${m.id}">Erledigt</button>`:""}</div>`}).join("")}
function bindTasks(root){root.querySelectorAll(".ins[data-tm]").forEach(el=>el.onclick=e=>{if(e.target.closest("button"))return;const m=MSGS.find(x=>x.id===el.dataset.tm);MS.with=m.from===myName()?m.to:m.from;go("nachrichten")});bindBubbles(root)}
