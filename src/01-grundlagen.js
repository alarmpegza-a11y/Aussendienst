"use strict";
/* Grundlagen, Speicher, Konfiguration, Rollen, Firmen, Demo-Daten, Indizes, Priorität, Kennzahlen, PDF-Druck, Downloads, Hell/Dunkel */
/* ================= Grundlagen ================= */
const KT=["","ZH","BE","LU","UR","SZ","OW","NW","GL","ZG","FR","SO","BS","BL","SH","AR","AI","SG","GR","AG","TG","TI","VD","VS","NE","GE","JU"];
const KTN={ZH:"Zürich",BE:"Bern",LU:"Luzern",UR:"Uri",SZ:"Schwyz",OW:"Obwalden",NW:"Nidwalden",GL:"Glarus",ZG:"Zug",FR:"Freiburg",SO:"Solothurn",BS:"Basel-Stadt",BL:"Basel-Landschaft",SH:"Schaffhausen",AR:"Appenzell AR",AI:"Appenzell AI",SG:"St. Gallen",GR:"Graubünden",AG:"Aargau",TG:"Thurgau",TI:"Tessin",VD:"Waadt",VS:"Wallis",NE:"Neuenburg",GE:"Genf",JU:"Jura"};
const PLZMAP=new Map(PLZ.map(r=>[r[0],r]));
const ORTMAP=new Map();PLZ.forEach(r=>{const k=r[3].toLowerCase();if(!ORTMAP.has(k))ORTMAP.set(k,r)});
const ST_L={aktiv:"Aktiver Kunde",schlaf:"Eingeschlafen",nicht:"Nicht-Kunde"};
const INT=["Offen","Kein Interesse","Interessiert","Sehr interessiert"];
const THEMEN=["Neues Projekt","Laufende Baustelle","Offerte nachfassen","Reklamation","Preise / Konditionen","Liefertermine","Montage / Beplankung","Produktneuheiten","Kundenportal / App"];
const OST=[{v:"pendent",l:"Pendent"},{v:"bearbeitung",l:"In Bearbeitung"},{v:"versendet",l:"Versendet"},{v:"gewonnen",l:"Gewonnen"},{v:"verloren",l:"Verloren"}];
const NONE="Nicht zugeteilt";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>iso(new Date());
const addD=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)};
const dTo=s=>Math.round((new Date(s+"T12:00:00")-new Date(today()+"T12:00:00"))/864e5);
const fD=s=>s?new Date(s+"T12:00:00").toLocaleDateString("de-CH"):"–";
const fDL=s=>new Date(s+"T12:00:00").toLocaleDateString("de-CH",{weekday:"short",day:"numeric",month:"short"});
const chf=n=>n?"CHF "+Math.round(n).toLocaleString("de-CH"):"–";
const num=n=>Math.round(n||0).toLocaleString("de-CH");
const pct=(a,b)=>b?Math.round(a/b*100):0;
const ini=n=>String(n||"?").split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase();
const mondayOf=s=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)};
function toast(t){const el=$("toast");el.textContent=t;el.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>el.style.display="none",2600)}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function km(a,b,c,d){const R=6371,t=Math.PI/180,x=(c-a)*t,y=(d-b)*t;const h=Math.sin(x/2)**2+Math.cos(a*t)*Math.cos(c*t)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function opt(v,l,sel){return`<option value="${esc(v)}" ${String(v)===String(sel)?"selected":""}>${esc(l)}</option>`}
const tm=m=>pad(Math.floor(m/60))+":"+pad(m%60);
const tmin=s=>{const[h,m]=String(s||"8:00").split(":");return(+h)*60+(+m||0)};

/* ================= Speicher ================= */
const DEF={
  team:[{name:"Nicolas Favre",color:"#2F7FD0",ziel:8},{name:"Stefan Meier",color:"#E0861A",ziel:8},{name:"Reto Odermatt",color:"#1E9E74",ziel:8},{name:"Luca Bernasconi",color:"#C2478F",ziel:6},{name:"Daniel Huber",color:"#7A5CD6",ziel:10},{name:"Patrick Graf",color:"#C8553D",ziel:8}],
  buero:["Sandra Keller","Marco Steiner"],
  werke:[{name:"PE Lachen",plz:8853,prod:"GIS-Elemente, PE-Rohrleitungen, Montage"},{name:"PE Oberentfelden",plz:5036,prod:"GIS-Elemente, PE-Rohrleitungen"},{name:"PE Manno",plz:6928,prod:"GIS-Elemente, PE-Rohrleitungen"},{name:"Schwesterfirma Ost (Demo)",plz:9500,prod:"Vorfabrikation"},{name:"Schwesterfirma West (Demo)",plz:1020,prod:"Vorfabrikation"}],
  regAD:{GE:"Nicolas Favre",VD:"Nicolas Favre",NE:"Nicolas Favre",JU:"Nicolas Favre",FR:"Nicolas Favre",VS:"Nicolas Favre",BE:"Stefan Meier",SO:"Stefan Meier",BS:"Stefan Meier",BL:"Stefan Meier",
    LU:"Reto Odermatt",UR:"Reto Odermatt",SZ:"Reto Odermatt",OW:"Reto Odermatt",NW:"Reto Odermatt",ZG:"Reto Odermatt",AG:"Reto Odermatt",TI:"Luca Bernasconi",ZH:"Daniel Huber",SH:"Daniel Huber",
    SG:"Patrick Graf",TG:"Patrick Graf",AR:"Patrick Graf",AI:"Patrick Graf",GL:"Patrick Graf",GR:"Patrick Graf"},
  regWerk:{ZH:"PE Lachen",SZ:"PE Lachen",ZG:"PE Lachen",GL:"PE Lachen",UR:"PE Lachen",OW:"PE Lachen",NW:"PE Lachen",LU:"PE Lachen",SH:"PE Lachen",AG:"PE Oberentfelden",SO:"PE Oberentfelden",BE:"PE Oberentfelden",BS:"PE Oberentfelden",BL:"PE Oberentfelden",
    TI:"PE Manno",SG:"Schwesterfirma Ost (Demo)",TG:"Schwesterfirma Ost (Demo)",AR:"Schwesterfirma Ost (Demo)",AI:"Schwesterfirma Ost (Demo)",GR:"Schwesterfirma Ost (Demo)",
    GE:"Schwesterfirma West (Demo)",VD:"Schwesterfirma West (Demo)",NE:"Schwesterfirma West (Demo)",JU:"Schwesterfirma West (Demo)",FR:"Schwesterfirma West (Demo)",VS:"Schwesterfirma West (Demo)"},
  months:12,demoAct:true,glName:"Daniele Porcella"};
/* Live-Betrieb: Team und Standorte aus der echten Liste (data/live.js), keine Demo-Daten mehr */
Object.assign(DEF,{team:TEAMDEF.map(t=>({...t})),buero:[],werke:[{name:"PE Lachen",plz:8853,prod:"GIS-Elemente, PE-Rohrleitungen, Montage"},{name:"PE Oberentfelden",plz:5036,prod:"GIS-Elemente, PE-Rohrleitungen"},{name:"PE Manno",plz:6928,prod:"GIS-Elemente, PE-Rohrleitungen"}],regAD:{},regWerk:{},demoAct:false,pins:{},live:true});
/* Alte Browser-Daten (Demo-Stand) auf den Live-Stand bringen */
function migrateCfg(sv){if(sv&&sv.live)return{...JSON.parse(JSON.stringify(DEF)),...sv};
  const c={...JSON.parse(JSON.stringify(DEF)),...(sv||{})};for(const k of["team","buero","werke","regAD","regWerk","demoAct"])c[k]=JSON.parse(JSON.stringify(DEF[k]));c.glName=(sv&&sv.glName)||DEF.glName;c.live=true;
  try{localStorage.removeItem("pe5_firms");localStorage.removeItem("pe5_assign")}catch(e){}return c}
const S={config:JSON.parse(JSON.stringify(DEF)),assign:{},crm:{},offers:{},visits:{},msgs:{},db:null};
const LS={get(k,d){try{const v=localStorage.getItem("pe5_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("pe5_"+k,JSON.stringify(v));return true}catch(e){return false}}};
const COLLS=["crm","offers","visits","msgs"];
const Store={
  async init(){let db=null;try{db=await firebaseDb()}catch(e){db=null;toast("Firebase nicht erreichbar – Daten nur auf diesem Gerät.")}
    if(!db){try{db=window.claude&&window.claude.use?await window.claude.use("db"):null}catch(e){db=null}}
    if(db){S.db=db;db.collection("cfg").onSnapshot(s=>{s.docs.forEach(d=>{if(d.id==="config")S.config={...JSON.parse(JSON.stringify(DEF)),...d.data()};if(d.id==="assign")S.assign={...(d.data().map||{})}});onData(true)},()=>{});
      COLLS.forEach(c=>db.collection(c).onSnapshot(s=>{S[c]={};s.docs.forEach(d=>S[c][d.id]=d.data());onData(false)},()=>{}))}
    else{S.config=migrateCfg(LS.get("config",{}));S.assign=LS.get("assign",{});COLLS.forEach(c=>S[c]=LS.get(c,{}))}},
  async put(c,id,data){S[c][id]=data;
    if(S.db){try{await S.db.collection(c).doc(id).set(JSON.parse(JSON.stringify(data)))}catch(e){toast("Konnte nicht gespeichert werden.")}}
    else if(!LS.set(c,S[c]))toast("Browser-Speicher voll – bitte Sicherung exportieren.");reindex()},
  async putConfig(){if(S.db){try{await S.db.doc("cfg/config").set(JSON.parse(JSON.stringify(S.config)))}catch(e){toast("Einstellungen nicht gespeichert.")}}else LS.set("config",S.config)},
  async putAssign(){if(S.db){try{await S.db.doc("cfg/assign").set({map:S.assign})}catch(e){toast("Zuteilung nicht gespeichert.")}}else LS.set("assign",S.assign)}};
let dataTimer=0;function onData(cfgChanged){clearTimeout(dataTimer);dataTimer=setTimeout(()=>{if(cfgChanged)applyConfig();else reindex();renderCurrent()},60)}

/* ================= Konfiguration ================= */
let TEAM=[],WERKE=[],BUERO=[];
function applyConfig(){const c=S.config;TEAM=(c.team||[]).filter(t=>t.name);BUERO=(c.buero||[]).filter(Boolean);
  WERKE=(c.werke||[]).map(w=>{const r=PLZMAP.get(+w.plz);return r?{...w,ort:r[3],lat:r[1],lng:r[2]}:null}).filter(Boolean);
  firms.forEach(enrich);genDemo();reindex();genDemoMsgs();reindexMsgs()}
const adColor=n=>{const t=TEAM.find(x=>x.name===n);return t?t.color:"#8A949E"};
const werkColor=n=>{const i=WERKE.findIndex(w=>w.name===n);return["#2F7FD0","#1E9E74","#C2478F","#E0861A","#7A5CD6","#C8553D"][i<0?0:i%6]};

/* ================= Rolle ================= */
let me=LS.get("me","GL");
function role(){if(me==="GL")return{t:"gl",name:glName()};if(me.startsWith("AD:")){const n=me.slice(3);if(TEAM.some(x=>x.name===n))return{t:"ad",name:n}}if(me.startsWith("ID:")){const n=me.slice(3);if(BUERO.includes(n))return{t:"id",name:n}}return{t:"gl",name:glName()}}
const isGL=()=>role().t==="gl",isAD=()=>role().t==="ad",isID=()=>role().t==="id";
const myName=()=>role().name;

/* ================= Firmen ================= */
let firms=[],byId=new Map(),isDemoFirms=true;
function jitter(f){const r=rng(hash(f.name+f.plz));const a=r()*6.283,d=Math.sqrt(r())*0.012;f.lat+=Math.sin(a)*d;f.lng+=Math.cos(a)*d*1.45}
const SN_DE=["Müller","Meier","Schmid","Keller","Weber","Huber","Schneider","Steiner","Fischer","Gerber","Brunner","Baumann","Frei","Zimmermann","Moser","Widmer","Wyss","Graf","Roth","Bühler","Bachmann","Kälin","Suter","Hofmann","Lüthi","Kunz","Arnold","Ammann","Egli","Marti","Bucher","Odermatt","Wehrli","Hug","Imhof","Zürcher","Gisler","Betschart","Hasler","Ruckstuhl"];
const SN_FR=["Dubois","Favre","Rochat","Perret","Mottier","Bonvin","Cuennet","Rey","Monnier","Chappuis","Jaquier","Pittet","Bovet","Clerc","Gilliéron","Python"];
const SN_IT=["Bernasconi","Rossi","Ferrari","Pedrazzini","Lurati","Galli","Fumagalli","Gianella","Rusconi","Cattaneo"];
const SUF_DE=["Sanitär AG","Haustechnik GmbH","Sanitär + Heizung AG","Sanitär GmbH","Gebäudetechnik AG","Installationen AG"];
const SUF_FR=[["Sanitaire ","Sàrl"],["Installations sanitaires ","SA"],["","Sanitaire SA"],["Chauffage-Sanitaire ","Sàrl"]];
const SUF_IT=[["Idraulica ","SA"],["","Impianti Sagl"],["Sanitari ","SA"]];
function makeDemoFirms(){const r=rng(2802),out=[];let id=0;
  PLZ.forEach(p=>{const z=p[0];if(z<1000||z>9699)return;let n=0;const x=r();if(x<.5)n=1;else if(x<.68)n=2;
    if((z>=8000&&z<8100)||(z>=1200&&z<1300)||(z>=4000&&z<4100)||(z>=3000&&z<3030)||(z>=1000&&z<1020)||(z>=6000&&z<6010)||(z>=9000&&z<9020))n+=1+(r()<.5?1:0);
    for(let i=0;i<n;i++){const kt=p[4];let name;
      if(["VD","GE","NE","JU"].includes(kt)||(kt==="FR"&&z<1700)||(kt==="VS"&&z<3900)||(z>=2000&&z<2800&&kt!=="BE")){const s=pick(r,SN_FR),f=pick(r,SUF_FR);name=f[0]+s+" "+f[1]}
      else if(kt==="TI"||(kt==="GR"&&z>=6500)){const s=pick(r,SN_IT),f=pick(r,SUF_IT);name=f[0]+s+" "+f[1]}
      else name=pick(r,SN_DE)+" "+pick(r,SUF_DE);
      const f={id:"d"+(id++),name,str:"",plz:z,ort:p[3],kt,lat:p[1],lng:p[2],demo:true};jitter(f);
      const s=r();if(s<.29){f.kdnr=String(2000+id);f.last=Date.now()-r()*330*864e5;f.umsatz=Math.round(8+r()*r()*240)*1000}
      else if(s<.41){f.kdnr=String(2000+id);f.last=Date.now()-(380+r()*700)*864e5;f.umsatz=Math.round(4+r()*60)*1000}
      out.push(f)}});
  return out}
function loadFirms(){firms=[];isDemoFirms=false;byId=new Map()}
function nearestWerk(f){let b=null,bd=1e9;WERKE.forEach(w=>{const d=km(f.lat,f.lng,w.lat,w.lng);if(d<bd){bd=d;b=w}});return b}
function statusAuto(f){if(f.last){const m=(Date.now()-f.last)/2629800000;return m<=(+S.config.months||12)?"aktiv":"schlaf"}return f.kdnr?"aktiv":"nicht"}
function enrich(f){const a=S.assign[f.id]||{};const ra=(S.config.regAD||{})[f.kt];const rw=(S.config.regWerk||{})[f.kt];
  f.adAuto=ra&&TEAM.some(t=>t.name===ra)?ra:NONE;f.adMan=!!(a.ad&&TEAM.some(t=>t.name===a.ad));f.ad=f.adMan?a.ad:(f.vertreter&&TEAM.some(t=>t.name===f.vertreter)?f.vertreter:f.adAuto);
  const nw=nearestWerk(f);f.werkAuto=rw&&WERKE.some(w=>w.name===rw)?rw:(nw?nw.name:"–");f.werkMan=!!(a.werk&&WERKE.some(w=>w.name===a.werk));f.werk=f.werkMan?a.werk:f.werkAuto;
  const w=WERKE.find(x=>x.name===f.werk);f.werkKm=w?km(f.lat,f.lng,w.lat,w.lng):0;
  f.stAuto=statusAuto(f);const ov=(S.crm[f.id]||{}).stOv;f.status=ov||f.stAuto;f.aKunde=f.status==="aktiv"&&(f.umsatz||0)>=50000}
const crmOf=f=>S.crm[f.id]||{};
const infoOf=f=>{const i=crmOf(f).info||{};return{str:i.str||f.str||"",tel:i.tel||f.tel||"",email:i.email||f.email||"",web:i.web||f.web||"",kontakt:i.kontakt||""}};

/* ================= Demo-Aktivitäten (Besuche, Offerten) ================= */
let DV={},DO={};
const NEG=["Lieferung auf Baustelle Bahnhofstrasse kam einen Tag zu spät.","Bei einem Element stimmte die Höhe nicht – musste vor Ort angepasst werden.","Montageteam war nicht pünktlich, Bauleiter hat reklamiert.","GZA-Freigabe hat zu lange gedauert.","Lieferschein unvollständig, Elemente schwer zuzuordnen.","Beplankung: Fugen nicht sauber, Nacharbeit nötig."];
const WISH=["Schnellere Offerten (innert 3 Tagen).","Lieferung mit Kran direkt aufs Geschoss.","Musterelement für den Showroom.","Termine online selbst buchen.","Mehr Planungsunterstützung bei Sanierungen.","Etiketten mit QR-Code für die Pläne."];
const ANM=["Arbeitet zurzeit viel mit der Konkurrenz.","Expandiert, sucht neuen Partner für Vorfabrikation.","Preisvergleich mit Mitbewerber läuft.","Sehr zufrieden mit Montagequalität.","Neuer Projektleiter seit diesem Jahr.","Viele Sanierungen in Mehrfamilienhäusern geplant."];
const VERL={aktiv:["Laufende Projekte besprochen, Zufriedenheit mit Lieferungen gut.","Neues Projekt vorgestellt, Pläne folgen.","Jahresgespräch: Volumen und Konditionen besprochen."],schlaf:["Nachgefragt, warum keine Bestellungen mehr – Projekte wieder geplant.","Kunde hat aktuell weniger Aufträge, bleibt interessiert.","Reaktivierung: neue Leistungen und Kundenportal gezeigt."],nicht:["Erstbesuch: PE und Vorfabrikation vorgestellt.","Kennenlernen, Interesse an GIS-Vorwandelementen.","Musterelement gezeigt, Offerte für Testprojekt angeboten."]};
const PARTNER=["Inhaber","Projektleiter","Bauleiter","Einkauf","Geschäftsführer"];
const OBJ=["Neubau MFH","Sanierung MFH","Überbauung","Schulhaus","Alterszentrum","Neubau EFH","Gewerbebau","Hotel"];
const STR=["Seestrasse","Bahnhofstrasse","Dorfstrasse","Industriestrasse","Lindenweg","Gartenstrasse","Hauptstrasse","Rosenweg"];
function isHol(s){const y=+s.slice(0,4);return typeof lkHoliday==="function"?!!lkHoliday(s):false}
function genDemo(){DV={};DO={};if(!S.config.demoAct||!isDemoFirms)return;const T=today();const start="2026-01-05";
  TEAM.forEach((a,ai)=>{const r=rng(hash("v5|"+a.name));const pool=firms.filter(f=>f.ad===a.name);if(!pool.length)return;
    const vac=new Set();for(let k=0;k<2;k++){const w=Math.floor(r()*44);for(let d=0;d<7;d++)vac.add(addD(addD(start,w*7),d))}
    const wpool=f=>f.status==="aktiv"?5:f.status==="schlaf"?2.2:1.4;const tot=pool.reduce((s,f)=>s+wpool(f),0);
    const choose=()=>{let x=r()*tot;for(const f of pool){x-=wpool(f);if(x<=0)return f}return pool[0]};
    const ziel=(a.ziel||8)/5;let d=start;const end=addD(T,14);
    while(d<=end){const g=new Date(d+"T12:00:00").getDay();if(g>0&&g<6&&!vac.has(d)&&!isHol(d)){
      const x=r();let n=x<ziel*0.12?0:x<.45?1:x<.85?2:3;if(d>T&&r()<.35)n=Math.max(0,n-1);
      const anchor=choose();const near=pool.filter(f=>f!==anchor&&km(f.lat,f.lng,anchor.lat,anchor.lng)<22);let mins=7*60+30+Math.floor(r()*4)*15;
      for(let i=0;i<n;i++){const f=i===0?anchor:(near.length&&r()<.8?pick(r,near):choose());const dur=[45,60,60,90][Math.floor(r()*4)];
        const id="dv_"+ai+"_"+d+"_"+i;const past=d<T||(d===T&&mins<9*60);const miss=past&&dTo(d)>=-8&&r()<.22;
        const art=r()<.18?"Baustellenbesuch":r()<.08?"Telefon / Video":"Kundenbesuch";
        const v={id,firmId:f.id,ad:a.name,date:d,from:tm(mins),to:tm(mins+dur),art,ziel:f.status==="nicht"?"Erstbesuch, PE vorstellen":f.status==="schlaf"?"Reaktivierung":"Projekte und Termine besprechen",status:"geplant",demo:true,createdBy:a.name,createdAt:+new Date(addD(d,-5)+"T09:00:00")};
        if(past&&!miss){const offP=f.status==="aktiv"?.42:f.status==="schlaf"?.3:.18;const y=r();const off=y<offP?"ja":y<offP+.25?"spaeter":"nein";
          const it=off==="ja"?(r()<.6?3:2):off==="spaeter"?2:(r()<.4?1:r()<.5?0:2);
          const th=[];const nth=1+Math.floor(r()*3);for(let k=0;k<nth;k++){const t=pick(r,THEMEN);if(!th.includes(t))th.push(t)}
          v.status="erledigt";v.protocol={partner:pick(r,PARTNER),themen:th,verlauf:pick(r,VERL[f.status]),neg:r()<.22?pick(r,NEG):"",anm:r()<.35?pick(r,ANM):"",wunsch:r()<.25?pick(r,WISH):"",int:it,offerte:off,
            grund:off==="nein"?pick(r,["Kein aktuelles Projekt","Arbeitet mit Konkurrenz","Preis zu hoch","Macht Elemente selbst"]):"",next:off==="spaeter"?"In 2 Monaten nachfassen":off==="ja"?"Offerte nachfassen":"",due:(off==="spaeter"||off==="ja")&&-dTo(d)<60&&r()<.6?addD(d,7+Math.floor(r()*35)):"",savedAt:+new Date(d+"T17:00:00")};
          if(off==="ja"){const oid="do_"+id;const age=-dTo(d);const z=r();let st="pendent";
            if(age>45)st=z<.42?"gewonnen":z<.8?"verloren":"versendet";else if(age>14)st=z<.15?"gewonnen":z<.25?"verloren":z<.85?"versendet":"bearbeitung";else st=z<.5?"pendent":"bearbeitung";
            const betrag=Math.round((6+r()*r()*140))*1000;v.protocol.objekt=pick(r,OBJ)+" "+pick(r,STR);v.protocol.wert=betrag;v.offerId=oid;
            DO[oid]={id:oid,nr:"OF-"+d.slice(2,4)+d.slice(5,7)+d.slice(8,10)+"-"+(hash(oid)%9000+1000),firmId:f.id,firmName:f.name,ort:f.ort,ad:a.name,visitId:id,objekt:v.protocol.objekt,text:v.protocol.verlauf,werk:f.werk,
              frist:addD(d,10),betrag,prio:r()<.15?"hoch":"normal",status:st,bearbeiter:BUERO.length?pick(r,BUERO):"",termin:"",lost:st==="verloren"?pick(r,["Preis","Preis","Konkurrenz","Liefertermin","Projekt gestoppt"]):"",
              createdAt:+new Date(d+"T17:00:00"),closedAt:["gewonnen","verloren"].includes(st)?+new Date(addD(d,Math.min(age-1,20+Math.floor(r()*20)))+"T12:00:00"):0,demo:true,log:[{t:+new Date(d+"T17:00:00"),by:a.name,txt:"Offerte aus Besuch angefragt"}]}}}
        DV[id]=v;mins+=dur+30+Math.floor(r()*3)*15}}
      d=addD(d,1)}})}

/* ================= Indizes ================= */
let VIS=[],OFF=[],vByFirm=new Map(),oByFirm=new Map();
function reindex(){const vm={...DV,...S.visits},om={...DO,...S.offers};VIS=Object.values(vm);OFF=Object.values(om);
  vByFirm=new Map();VIS.forEach(v=>{if(!vByFirm.has(v.firmId))vByFirm.set(v.firmId,[]);vByFirm.get(v.firmId).push(v)});
  vByFirm.forEach(a=>a.sort((x,y)=>(y.date+y.from).localeCompare(x.date+x.from)));
  oByFirm=new Map();OFF.forEach(o=>{if(!oByFirm.has(o.firmId))oByFirm.set(o.firmId,[]);oByFirm.get(o.firmId).push(o)});
  prioCache=new Map();if(typeof reindexMsgs==="function")reindexMsgs()}
const allV=()=>VIS,allO=()=>OFF;
const vById=id=>S.visits[id]||DV[id],oById=id=>S.offers[id]||DO[id];
const isDone=v=>v.status==="erledigt";
const isMiss=v=>v.status==="geplant"&&(v.date<today()||(v.date===today()&&tmin(v.to)<new Date().getHours()*60+new Date().getMinutes()-60));
function lastVisit(f){const a=vByFirm.get(f.id)||[];const x=a.find(isDone);return x?x.date:null}
function nextPlan(f){const a=(vByFirm.get(f.id)||[]).filter(v=>v.status==="geplant"&&v.date>=today()).sort((x,y)=>x.date.localeCompare(y.date));return a[0]||null}
function lastProt(f){const a=vByFirm.get(f.id)||[];return a.find(v=>isDone(v)&&v.protocol)||null}
function dueOf(f){const p=lastProt(f);return p&&p.protocol.due?p.protocol.due:null}
function intOf(f){const c=crmOf(f);if(c.int!=null&&c.intAt&&(!lastProt(f)||c.intAt>(lastProt(f).protocol.savedAt||0)))return c.int;const p=lastProt(f);return p?p.protocol.int||0:(c.int||0)}
const openO=o=>o.status==="pendent"||o.status==="bearbeitung"||o.status==="versendet";

/* ================= Priorität ================= */
let prioCache=new Map();
function prio(f){if(prioCache.has(f.id))return prioCache.get(f.id);const it=intOf(f),lv=lastVisit(f),due=dueOf(f),np=nextPlan(f);const offs=oByFirm.get(f.id)||[];const op=offs.filter(openO);
  let s=0;const why=[];const ago=lv?-dTo(lv):null;
  if(due&&dTo(due)<=0){s+=50;why.push(dTo(due)<0?`Wiedervorlage seit ${-dTo(due)} Tagen fällig`:"Wiedervorlage heute")}
  if(it===3&&!op.length){s+=40;why.push("Sehr interessiert, aber keine offene Offerte")}else if(it===2&&!op.length){s+=22;why.push("Interessiert, aber keine offene Offerte")}
  const vs=op.filter(o=>o.status==="versendet"&&-dTo(iso(new Date(o.createdAt)))>14);if(vs.length){s+=25;why.push(`Offerte «${vs[0].objekt}» seit über 2 Wochen versendet – nachfassen`)}
  if(f.status==="schlaf"){const u=f.umsatz||0;s+=20+Math.min(20,Math.round(u/5000));why.push(u?`Eingeschlafen, früher ${chf(u)} Umsatz`:"Eingeschlafener Kunde")}
  if(f.aKunde&&(ago===null||ago>120)){s+=25;why.push(ago===null?"A-Kunde, noch nie besucht":`A-Kunde, seit ${ago} Tagen nicht besucht`)}
  else if(f.status==="aktiv"&&(ago===null||ago>180)){s+=12;why.push(ago===null?"Aktiver Kunde, noch nie besucht":`Aktiver Kunde, seit ${ago} Tagen nicht besucht`)}
  if(f.status==="nicht"&&!lv&&it!==1){s+=5;why.push("Potenzial: noch nie besucht")}
  if(it===1){s-=40;why.push("Kein Interesse gemeldet")}
  if(ago!==null&&ago<=30){s-=30;why.push(ago===0?"Heute besucht":`Vor ${ago} Tagen besucht`)}
  if(np){s-=40;why.push(`Termin geplant am ${fD(np.date)}`)}
  s=Math.max(0,s);const r={s,level:s>=50?3:s>=25?2:s>0?1:0,why};prioCache.set(f.id,r);return r}
const PL=["keine","tief","mittel","hoch"];

/* ================= Zeitraum & Kennzahlen ================= */
const PER={m:"Dieser Monat",lm:"Letzter Monat",q:"Dieses Quartal",y:"Dieses Jahr",r12:"Letzte 12 Monate"};
function perRange(k){const d=new Date(),y=d.getFullYear(),m=d.getMonth();const T=today();
  if(k==="m")return{from:iso(new Date(y,m,1)),to:T};if(k==="lm")return{from:iso(new Date(y,m-1,1)),to:iso(new Date(y,m,0))};
  if(k==="q")return{from:iso(new Date(y,Math.floor(m/3)*3,1)),to:T};if(k==="r12")return{from:addD(T,-365),to:T};return{from:y+"-01-01",to:T}}
function prevRange(r){const days=Math.round((new Date(r.to)-new Date(r.from))/864e5)+1;return{from:addD(r.from,-days),to:addD(r.from,-1)}}
const inR=(d,r)=>d>=r.from&&d<=r.to;
const tsIso=t=>iso(new Date(t));
function adStats(ad,r){const vs=VIS.filter(v=>(!ad||v.ad===ad)&&inR(v.date,r));const done=vs.filter(isDone);const miss=vs.filter(isMiss);
  const firmsV=new Set(done.map(v=>v.firmId));const offs=OFF.filter(o=>(!ad||o.ad===ad)&&inR(tsIso(o.createdAt),r));
  const closed=OFF.filter(o=>(!ad||o.ad===ad)&&o.closedAt&&inR(tsIso(o.closedAt),r));const won=closed.filter(o=>o.status==="gewonnen"),lost=closed.filter(o=>o.status==="verloren");
  const neu=[...firmsV].filter(id=>{const f=byId.get(id);return f&&f.status==="nicht"}).length;
  const aK=firms.filter(f=>f.aKunde&&(!ad||f.ad===ad));const aV=aK.filter(f=>done.some(v=>v.firmId===f.id)).length;
  const weeks=Math.max(1,(Math.min(new Date(r.to),new Date())-new Date(r.from))/6048e5);
  return{visits:done.length,firms:firmsV.size,neu,offJa:done.filter(v=>v.protocol&&v.protocol.offerte==="ja").length,offers:offs.length,won:won.length,lost:lost.length,quote:pct(won.length,won.length+lost.length),
    vol:won.reduce((s,o)=>s+(o.betrag||0),0),miss:miss.length,protQ:pct(done.length,done.length+miss.length),aTot:aK.length,aCov:pct(aV,aK.length),perWeek:done.length/weeks,neg:done.filter(v=>v.protocol&&v.protocol.neg).length}}

/* ================= Druck (PDF) ================= */
function protHTML(v){const f=byId.get(v.firmId)||{name:"?",plz:"",ort:""};const p=v.protocol||{};const i=infoOf(f);const o=v.offerId?oById(v.offerId):null;
  const sec=(t,x)=>x?`<h3>${t}</h3><p>${esc(x).replace(/\n/g,"<br>")}</p>`:"";
  return`<section class="pg"><header><div class="lg">PE</div><div><b>PE Fabrikation AG</b><br><span>Besuchsprotokoll</span></div><div class="nr">${fD(v.date)}</div></header>
  <h1>${esc(f.name)}</h1><p class="ad">${esc(i.str?i.str+", ":"")}${f.plz} ${esc(f.ort)}${f.kdnr?" · Kundennr. "+esc(f.kdnr):""}</p>
  <table><tr><th>Datum / Zeit</th><td>${fD(v.date)}, ${esc(v.from)}–${esc(v.to)}</td><th>Art</th><td>${esc(v.art)}</td></tr>
  <tr><th>Aussendienst</th><td>${esc(v.ad)}</td><th>Gesprächspartner</th><td>${esc(p.partner||"–")}</td></tr>
  <tr><th>Themen</th><td colspan="3">${esc((p.themen||[]).join(", ")||"–")}</td></tr><tr><th>Ziel</th><td colspan="3">${esc(v.ziel||"–")}</td></tr></table>
  ${sec("Gesprächsverlauf",p.verlauf)}${sec("Was lief nicht gut",p.neg)}${sec("Anmerkungen",p.anm)}${sec("Wünsche des Kunden",p.wunsch)}
  <h3>Ergebnis</h3><table><tr><th>Interesse</th><td>${INT[p.int||0]}</td><th>Offerte</th><td>${p.offerte==="ja"?"Ja"+(o?" – "+esc(o.nr):""):p.offerte==="spaeter"?"Später möglich":p.offerte==="nein"?"Nein ("+esc(p.grund||"")+")":"–"}</td></tr>
  ${p.offerte==="ja"?`<tr><th>Objekt</th><td>${esc(p.objekt||"")}</td><th>Geschätzter Wert</th><td>${chf(p.wert)}</td></tr>`:""}
  <tr><th>Nächster Schritt</th><td>${esc(p.next||"–")}</td><th>Wiedervorlage</th><td>${fD(p.due)}</td></tr></table>
  <div class="sig"><div>Ort, Datum</div><div>Unterschrift Aussendienst</div></div><footer>Erstellt mit dem PE Aussendienst-Tool · ${new Date().toLocaleDateString("de-CH")}</footer></section>`}
function printProtocols(list,title){if(!list.length){toast("Keine Protokolle zum Drucken.");return}
  const css=`@page{size:A4;margin:16mm}body{font:11pt/1.45 Arial,Helvetica,sans-serif;color:#17212B;margin:0}.pg{page-break-after:always}.pg:last-child{page-break-after:auto}
  header{display:flex;align-items:center;gap:12px;border-bottom:3px solid #045AA0;padding-bottom:10px;margin-bottom:16px}.lg{width:40px;height:40px;background:#045AA0;color:#fff;font-weight:700;font-size:17px;line-height:40px;text-align:center;border-radius:4px}
  header span{color:#5F6B76}.nr{margin-left:auto;font-weight:700;color:#045AA0}h1{font-size:20pt;margin:0}.ad{color:#5F6B76;margin:2px 0 12px}h3{font-size:11.5pt;color:#045AA0;margin:16px 0 4px;text-transform:uppercase;letter-spacing:.04em}
  p{margin:0}table{width:100%;border-collapse:collapse;margin-top:6px}th{width:20%;text-align:left;color:#5F6B76;font-weight:600;padding:5px 8px;border:1px solid #DDE2E6;background:#F5F7F9;vertical-align:top}td{padding:5px 8px;border:1px solid #DDE2E6;vertical-align:top}
  .sig{display:flex;gap:40px;margin-top:46px}.sig div{flex:1;border-top:1px solid #17212B;padding-top:4px;font-size:9.5pt;color:#5F6B76}footer{margin-top:24px;font-size:8.5pt;color:#8A949E}`;
  const html=`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${esc(title||"Besuchsprotokoll")}</title><style>${css}</style></head><body>${list.map(protHTML).join("")}</body></html>`;
  const fr=$("printFrame");fr.onload=()=>{setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){const w=window.open("","_blank");if(w){w.document.write(html);w.document.close();w.print()}else toast("Drucken ist hier nicht möglich.")}},150)};fr.srcdoc=html}

/* ================= Downloads ================= */
let downloads=null;
async function saveFile(name,blob){if(!downloads){toast("Download ist hier nicht möglich.");return}try{await downloads.save({filename:name,data:blob})}catch(e){if(!e||e.code!=="declined")toast("Download nicht möglich.")}}
function saveXlsx(name,wb){saveFile(name,new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})]))}
function icsFor(v){const f=byId.get(v.firmId)||{};const dt=(d,t)=>d.replace(/-/g,"")+"T"+t.replace(":","")+"00";
  return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PE Fabrikation//Aussendienst//DE","BEGIN:VEVENT","UID:"+v.id+"@pe-fabrikation","DTSTAMP:"+dt(today(),"08:00"),"DTSTART:"+dt(v.date,v.from),"DTEND:"+dt(v.date,v.to),
    "SUMMARY:"+(v.art+": "+(f.name||"")).replace(/[,;]/g," "),"LOCATION:"+([infoOf(f).str,(f.plz||"")+" "+(f.ort||"")].filter(Boolean).join(", ")).replace(/[,;]/g," "),"DESCRIPTION:"+(v.ziel||"").replace(/[,;\n]/g," "),"END:VEVENT","END:VCALENDAR"].join("\r\n")}

/* ================= Darstellung hell / dunkel ================= */
let THEME=LS.get("theme","auto");
function applyTheme(t){THEME=t;LS.set("theme",t);const r=document.documentElement;if(t==="auto")delete r.dataset.theme;else r.dataset.theme=t;
  r.dataset.mode=t==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;
  document.querySelectorAll("#themeSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===t));if(typeof restyleMap==="function"&&map){restyleMap();if(cur==="karte")renderKarte()}}
