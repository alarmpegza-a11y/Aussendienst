"use strict";
/* Anmeldung (Firebase Authentication), Registrierung, Freigabe durch die Geschäftsleitung,
   Kundenliste in Firestore. Sicherheit steht in firestore.rules; diese Datei steuert nur die Oberfläche. */
const ADMIN_MAILS=["d.porcella@pe-fabrikation.ch","a.slijepcevic@pe-fabrikation.ch"];
const ADMIN_ROLLE={"d.porcella@pe-fabrikation.ch":"gl","a.slijepcevic@pe-fabrikation.ch":"admin"};
const FB={db:null,auth:null,user:null,staff:null,allStaff:[],started:false,booted:false,unsubStaff:null};

function fbInit(){if(FB.db)return true;if(typeof firebase==="undefined"||typeof FB_CONFIG==="undefined")return false;
  if(!firebase.apps.length)firebase.initializeApp(FB_CONFIG);
  FB.auth=firebase.auth();FB.db=firebase.firestore();
  FB.db.enablePersistence({synchronizeTabs:true}).catch(()=>{});return true}
async function firebaseDb(){return fbInit()?FB.db:null}
const isBoss=()=>!!FB.staff&&(FB.staff.rolle==="gl"||FB.staff.rolle==="admin");

function lgShow(panel,msg){["lgLogin","lgReg","lgInfo"].forEach(id=>{$(id).hidden=id!==panel});$("login").hidden=false;
  if(msg)$("lgInfoText").textContent=msg;$("lgResend").hidden=panel!=="lgInfo"||!FB.user||FB.user.emailVerified;}
function fbMsg(err){const c=err&&err.code||"";
  if(c==="auth/invalid-credential"||c==="auth/wrong-password"||c==="auth/user-not-found")return"E-Mail oder Passwort stimmt nicht.";
  if(c==="auth/email-already-in-use")return"Diese E-Mail ist bereits registriert.";
  if(c==="auth/weak-password")return"Das Passwort ist zu schwach (mindestens 8 Zeichen).";
  if(c==="auth/invalid-email")return"Bitte eine gültige E-Mail-Adresse eingeben.";
  if(c==="auth/too-many-requests")return"Zu viele Versuche. Bitte später erneut probieren.";
  return"Fehler: "+(err&&err.message||c)}

function fbStart(){
  if(!fbInit()){lgShow("lgInfo","Die Anmeldung kann gerade nicht geladen werden. Bitte Internetverbindung prüfen.");return}
  if(FB.started)return;FB.started=true;
  FB.auth.onAuthStateChanged(async u=>{
    FB.user=u;
    if(FB.unsubStaff){FB.unsubStaff();FB.unsubStaff=null}
    if(!u){FB.staff=null;FB.booted=false;lgShow("lgLogin");return}
    const ref=FB.db.collection("staff").doc(u.uid);
    let snap=await ref.get();
    if(!snap.exists&&ADMIN_MAILS.includes(u.email)&&u.emailVerified){
      await ref.set({email:u.email,name:u.email.split("@")[0],status:"aktiv",rolle:ADMIN_ROLLE[u.email],team:""});snap=await ref.get()}
    if(!u.emailVerified){lgShow("lgInfo","Bitte bestätigen Sie zuerst den Link in der E-Mail an "+u.email+". Danach melden Sie sich erneut an.");return}
    if(!snap.exists){lgShow("lgInfo","Ihr Konto wartet auf Freigabe durch die Geschäftsleitung.");return}
    FB.staff={id:u.uid,...snap.data()};
    if(FB.staff.status!=="aktiv"){lgShow("lgInfo","Ihre Anmeldung wurde noch nicht freigegeben. Sie erhalten Bescheid, sobald die Geschäftsleitung sie freigibt.");return}
    if(FB.staff.rolle==="ad"&&!TEAM.some(t=>t.name===FB.staff.team)){lgShow("lgInfo","Ihrem Konto ist noch kein Aussendienst-Team zugeteilt. Bitte die Geschäftsleitung informieren.");return}
    $("login").hidden=true;
    if(!FB.booted){FB.booted=true;await bootApp()}else{applyStaffMe();renderCurrent()}
  });
}

function applyStaffMe(){const s=FB.staff;if(!s)return;
  if(s.rolle==="gl"||s.rolle==="admin"){const saved=LS.get("me","GL");me=(saved==="GL"||TEAM.some(t=>"AD:"+t.name===saved))?saved:"GL"}
  else if(s.rolle==="ad")me="AD:"+s.team;else if(s.rolle==="id")me="ID:"+s.team;
  LS.set("me",me);fillRole();K.ad=isAD()?myName():"";A.ad=isAD()?myName():""}

// Zugriffsfelder je Firma: vuid = Konto des Aussendienst-Mitarbeitenden, pool = unzugeteilt.
// Die Regeln prüfen nur diese Felder, weil Firestore Abfragen über «Team im Profil» nicht prüfen kann.
function vuidFor(team){if(!team)return "";const s=(FB.allStaff||[]).find(x=>x.team===team&&x.rolle==="ad"&&x.status==="aktiv");return s?s.id:""}
async function firmenRechteSync(){
  if(!isBoss()||!FB.allStaff)return 0;
  const snap=await FB.db.collection("firms").get();
  let batch=FB.db.batch(),pend=0,total=0;
  for(const d of snap.docs){
    const f=d.data();const pool=!f.vertreter;const vuid=pool?"":vuidFor(f.vertreter);
    if(f.pool===pool&&(f.vuid||"")===vuid)continue;
    batch.update(d.ref,{pool,vuid});pend++;total++;
    if(pend===400){await batch.commit();batch=FB.db.batch();pend=0}
  }
  if(pend)await batch.commit();
  return total;
}

async function bootApp(){
  applyStaffMe();
  await Store.init();
  // Aussendienst: nur eigene Firmen plus unzugeteilte (passt zu den Regeln). GL/Admin: alle.
  const firmsMap=new Map();const firmParts={};
  const pushFirms=()=>{firms=[...firmsMap.values()];byId=new Map(firms.map(f=>[f.id,f]));applyConfig();renderCurrent()};
  const listen=(q,key)=>q.onSnapshot(s=>{s.docChanges().forEach(c=>{if(c.type==="removed")firmsMap.delete(c.doc.id);else firmsMap.set(c.doc.id,{...c.doc.data(),id:c.doc.id})});firmParts[key]=true;pushFirms()},e=>{console.error("Kundenliste:",e);toast("Kundenliste ("+key+") konnte nicht geladen werden: "+(e.code||"")+" | Konto: "+(FB.user&&FB.user.email)+" | Team: "+(FB.staff&&FB.staff.team))});
  const fc=FB.db.collection("firms");
  if(isBoss())listen(fc,"all");
  else{listen(fc.where("vuid","==",FB.user.uid),"mine");listen(fc.where("pool","==",true),"free")}
  if(isBoss())FB.unsubStaff=FB.db.collection("staff").onSnapshot(s=>{FB.allStaff=s.docs.map(d=>({id:d.id,...d.data()}));firmenRechteSync().catch(e=>console.error("Rechte-Sync:",e));if(cur==="einstellungen")renderCurrent()});
  applyConfig();fillRole();await syncPortalOffers();
  if(!location.hash)history.replaceState(null,"","#cockpit");route();
}

/* ---------- Anmelden, Registrieren, Abmelden ---------- */
$("fLogin").onsubmit=async e=>{e.preventDefault();if(!fbInit())return;$("loginErr").textContent="";
  try{await FB.auth.signInWithEmailAndPassword($("lgMail").value.trim(),$("lgPw").value);$("lgPw").value=""}catch(err){$("loginErr").textContent=fbMsg(err)}};
$("fReg").onsubmit=async e=>{e.preventDefault();if(!fbInit())return;$("rgErr").textContent="";
  const name=$("rgName").value.trim(),mail=$("rgMail").value.trim(),pw=$("rgPw").value;
  if(!name){$("rgErr").textContent="Bitte Vor- und Nachnamen eingeben.";return}
  if(pw.length<8){$("rgErr").textContent="Das Passwort braucht mindestens 8 Zeichen.";return}
  const adm=ADMIN_MAILS.includes(mail.toLowerCase());
  try{const c=await FB.auth.createUserWithEmailAndPassword(mail,pw);
    await FB.db.collection("staff").doc(c.user.uid).set({email:mail,name,status:adm?"aktiv":"ausstehend",rolle:adm?ADMIN_ROLLE[mail.toLowerCase()]:"ad",team:""});
    await c.user.sendEmailVerification();
    lgShow("lgInfo","Wir haben eine Bestätigungsmail an "+mail+" geschickt. Klicken Sie den Link, danach wartet Ihre Anmeldung auf Freigabe.");
  }catch(err){$("rgErr").textContent=fbMsg(err)}};
$("lgToReg").onclick=e=>{e.preventDefault();lgShow("lgReg")};
$("lgToLogin").onclick=e=>{e.preventDefault();lgShow("lgLogin")};
$("lgResend").onclick=async()=>{try{await FB.auth.currentUser.sendEmailVerification();$("lgInfoText").textContent="Bestätigungsmail erneut gesendet."}catch(err){$("lgInfoText").textContent=fbMsg(err)}};
$("lgOut").onclick=()=>{if(FB.auth)FB.auth.signOut()};
$("logout").onclick=()=>{if(FB.auth)FB.auth.signOut()};

/* ---------- Einstellungen: Freigabe und Kundenupload (nur Geschäftsleitung) ---------- */
function bossCardsHTML(){if(!isBoss())return"";
  const wait=FB.allStaff.filter(s=>s.status==="ausstehend");
  const teamOpts=TEAM.map(t=>`<option value="${esc(t.name)}">${esc(t.name)}</option>`).join("");
  return `<div class="card"><h2>Anmeldungen freigeben</h2>${wait.length?wait.map(s=>`<div class="staffrow" data-uid="${esc(s.id)}" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px"><b>${esc(s.name||"–")}</b><span class="hint">${esc(s.email||"")}</span><select data-st="team"><option value="">– Aussendienst wählen –</option>${teamOpts}</select><button class="btn sm pri" data-approve="${esc(s.id)}">Freigeben</button></div>`).join(""):'<p class="hint">Keine offenen Anmeldungen.</p>'}</div>
  <div class="card"><h2>Kundenliste hochladen</h2><p class="hint">Excel-Datei mit den Spalten Vertreter, Kunde, Firma, Strasse, PLZ, Ort, Telefon. Firmen mit gleicher Kundennummer werden überschrieben.</p><input type="file" id="fbUp" accept=".xlsx,.xls"><div class="hint" id="fbUpMsg"></div></div>`}
function bossCardsBind(){
  document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=async()=>{const row=b.closest(".staffrow");const team=row.querySelector("select").value;
    if(!team){toast("Bitte zuerst den Aussendienst wählen.");return}
    await FB.db.collection("staff").doc(b.dataset.approve).update({status:"aktiv",rolle:"ad",team});toast("Freigegeben")});
  const up=document.getElementById("fbUp");if(up)up.onchange=e=>kundenUpload(e.target.files[0]);
}
const KU_ALIAS={"LOG4":"Alex Lo Giudice"};
async function kundenUpload(file){if(!file||!isBoss())return;const msg=$("fbUpMsg");
  try{msg.textContent="Lese Datei …";const wb=XLSX.read(await file.arrayBuffer(),{type:"array"});
    const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:""});
    const hi=rows.findIndex(r=>r.some(c=>["firma","firma 1"].includes(String(c).trim().toLowerCase())));
    if(hi<0)throw new Error("Spalte «Firma» nicht gefunden");
    const H=rows[hi].map(c=>String(c).trim().toLowerCase());const col=re=>H.findIndex(h=>re.test(h));
    const cV=col(/^vertreter/),cK=col(/^kunde$/),cF=col(/^firma/),cS=col(/^stra/),cP=col(/^plz$/),cO=col(/^ort$/),cT=col(/^telefon/);
    if(cK<0||cP<0)throw new Error("Spalten Kunde oder PLZ fehlen");
    const names=new Set(TEAM.map(t=>t.name));
    let n=0,skip=0,batch=FB.db.batch(),pending=0;
    for(const r of rows.slice(hi+1)){
      const firma=String(r[cF]||"").trim(),kd=String(r[cK]||"").trim();if(!firma||!kd)continue;
      const plz=parseInt(String(r[cP]).replace(/\D/g,"").slice(0,4),10);const g=PLZMAP.get(plz);
      if(!g){skip++;continue}
      let v=String(cV>=0?r[cV]:"").trim();if(KU_ALIAS[v])v=KU_ALIAS[v];if(!names.has(v))v="";
      const kdn=String(parseInt(kd,10)||kd);
      batch.set(FB.db.collection("firms").doc("k"+kdn),{name:firma,str:String(r[cS]||"").trim(),plz:g[0],ort:String(r[cO]||g[3]).trim(),kt:g[4],lat:g[1],lng:g[2],kdnr:kdn,tel:String(cT>=0?r[cT]:"").trim(),vertreter:v,vuid:vuidFor(v),pool:!v});
      n++;pending++;
      if(pending===400){await batch.commit();batch=FB.db.batch();pending=0;msg.textContent=n+" Firmen gespeichert …"}
    }
    if(pending)await batch.commit();
    msg.textContent=`${n} Firmen gespeichert, ${skip} ohne gültige PLZ übersprungen.`;toast("Kundenliste gespeichert");
  }catch(err){msg.textContent="Fehler: "+err.message}}
