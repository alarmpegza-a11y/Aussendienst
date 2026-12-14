/* ===== PE-Link: gemeinsame Daten zwischen Aussendienst-Tool und Kundenportal =====
   Demo: beide HTML-Dateien teilen sich den Browser-Speicher (gleicher Browser, gleicher Ordner).
   Produktiv: dieselben Objekte liegen in einer gemeinsamen Datenbank (z. B. Firebase). */
const LK={get(k,d){try{const v=localStorage.getItem("pelink_"+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("pelink_"+k,JSON.stringify(v));return true}catch(e){return false}}};
const LINKDEF={leadDays:21,cap:{lieferung:3,montage:2,beplankung:2,ausflockung:1},blocked:{}};
function linkCfg(){const c=LK.get("config",{});return{...LINKDEF,...c,cap:{...LINKDEF.cap,...(c.cap||{})},blocked:{...(c.blocked||{})}}}
const linkCust=()=>LK.get("customers",{});
const linkReq=()=>LK.get("requests",{});
function linkSeed(){const cs=linkCust();if(!cs["0001"]){cs["0001"]={kdnr:"0001",firma:"Hans Ziegler",name:"Hans Ziegler",str:"Sagenriet 9",plz:"8853",ort:"Lachen",email:"",tel:"",firmId:"pe0001",active:true,createdAt:Date.now(),
  objects:[{id:"obj-0001-1",name:"Zürcherstrasse",str:"Zürcherstrasse",plz:"8852",ort:"Altendorf",by:"PE"}]};LK.set("customers",cs)}}
const RT={gis_offerte:{g:"GIS",l:"Offerte",k:"offerte"},gis_lieferung:{g:"GIS",l:"Lieferung",k:"lieferung"},gis_montage:{g:"GIS",l:"Montage",k:"montage"},gis_beplankung:{g:"GIS",l:"Beplankung",k:"beplankung"},
  gis_ausflockung:{g:"GIS",l:"Ausflockung / SilentPanels",k:"ausflockung"},rohr_offerte:{g:"Rohrleitung",l:"Offerte",k:"offerte"},rohr_lieferung:{g:"Rohrleitung",l:"Lieferung",k:"lieferung"}};
const CAPL={lieferung:"Lieferungen",montage:"Montage",beplankung:"Beplankung",ausflockung:"Ausflockung"};
const RSTAT={reserviert:{l:"Liefertermin reserviert",c:"ok"},angefragt:{l:"Anfrage – wartet auf Bestätigung",c:"warn"},bestaetigt:{l:"Bestätigt",c:"ok"},
  vorschlag:{l:"Neuer Terminvorschlag von PE",c:"info"},abgelehnt:{l:"Abgelehnt",c:"bad"},storniert:{l:"Storniert",c:"muted"},
  eingegangen:{l:"Offertanfrage eingegangen",c:"warn"},in_bearbeitung:{l:"Offerte in Bearbeitung",c:"info"},offeriert:{l:"Offerte versendet",c:"ok"},auftrag:{l:"Auftrag erteilt",c:"ok"},abgeschlossen:{l:"Abgeschlossen",c:"muted"}};
function lkHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const lkPad=n=>String(n).padStart(2,"0");
const lkIso=d=>d.getFullYear()+"-"+lkPad(d.getMonth()+1)+"-"+lkPad(d.getDate());
const lkToday=()=>lkIso(new Date());
function lkAdd(iso,n){const d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return lkIso(d)}
function lkWorkday(iso){const g=new Date(iso+"T12:00:00").getDay();return g!==0&&g!==6}
function lkNextWorkday(iso){let d=iso;while(!lkWorkday(d))d=lkAdd(d,1);return d}
/* Schweizer Feiertage (national bzw. weit verbreitet) */
function lkEaster(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return lkIso(new Date(y,mo-1,da))}
const _hol={};function lkHolidays(y){if(_hol[y])return _hol[y];const e=lkEaster(y);const H={};H[y+"-01-01"]="Neujahr";H[y+"-01-02"]="Berchtoldstag";H[lkAdd(e,-2)]="Karfreitag";H[lkAdd(e,1)]="Ostermontag";H[lkAdd(e,39)]="Auffahrt";H[lkAdd(e,50)]="Pfingstmontag";H[y+"-08-01"]="Bundesfeier";H[y+"-12-25"]="Weihnachten";H[y+"-12-26"]="Stephanstag";return _hol[y]=H}
const lkHoliday=iso=>lkHolidays(+iso.slice(0,4))[iso]||"";
/* Grundauslastung durch andere Kunden (Demo): für beide Tools identisch */
function baseLoad(k,iso){const c=linkCfg().cap[k]||1;const h=lkHash(k+"|"+iso)%100;if(iso<=lkToday())return 0;return Math.min(c,h<14?c:h<34?Math.max(0,c-1):h<55?1:0)}
const effDate=r=>r.status==="vorschlag"&&r.reply&&r.reply.newDate?r.reply.newDate:r.date;
const counts=r=>!["abgelehnt","storniert"].includes(r.status)&&RT[r.type]&&RT[r.type].k!=="offerte";
function usedOn(k,iso,reqs){let n=baseLoad(k,iso);Object.values(reqs||linkReq()).forEach(r=>{if(counts(r)&&RT[r.type].k===k&&effDate(r)===iso)n++});return n}
function dayState(k,iso,minIso,reqs){const cfg=linkCfg();if(!lkWorkday(iso))return{s:"we"};if(iso<lkToday())return{s:"past"};if(minIso&&iso<minIso)return{s:"early"};if(lkHoliday(iso))return{s:"blocked",hol:lkHoliday(iso)};if(cfg.blocked[iso])return{s:"blocked"};
  const cap=cfg.cap[k]||1,u=usedOn(k,iso,reqs),free=Math.max(0,cap-u);return{s:free<=0?"full":free===1&&cap>1?"few":"free",free,cap}}
