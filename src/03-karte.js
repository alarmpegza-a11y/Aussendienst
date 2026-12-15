"use strict";
/* Karte (Leaflet): Firmen, Besuche, Gebiete, Gruppen-Marker */
/* ================= Karte ================= */
const K={mode:"firmen",ad:"",werk:"",kt:"",show:{aktiv:true,schlaf:true,nicht:true},quick:"",colorBy:"status",per:"y",reg:"ad",regSel:null,bg:"ad",adView:"meine"};
let map=null,ptLayer,ktLayer,ktShadow,lakeLayer,werkLayer,labelLayer;
const CITIES=[["Zürich",47.3769,8.5417],["Bern",46.948,7.4474],["Basel",47.5596,7.5886],["Genève",46.2044,6.1432],["Lausanne",46.5197,6.6323],["Luzern",47.0502,8.3093],["St. Gallen",47.4245,9.3767],["Lugano",46.0037,8.9511],["Chur",46.8508,9.532],["Sion",46.2331,7.3606],["Winterthur",47.4988,8.7237],["Biel",47.1368,7.2468],["Fribourg",46.8065,7.162],["Neuchâtel",46.99,6.9293],["Schaffhausen",47.6973,8.6349],["Aarau",47.3925,8.0444],["Zug",47.1662,8.5155],["Thun",46.758,7.628]];
const NEIGH=[["DEUTSCHLAND",47.86,8.3],["FRANKREICH",46.75,5.95],["ITALIEN",45.72,8.4],["ÖSTERREICH",47.25,10.35]];
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const STC=()=>({aktiv:cssv("--aktiv"),schlaf:cssv("--schlaf"),nicht:cssv("--nicht")});
function initMap(){if(map)return;map=L.map("map",{zoomControl:true,attributionControl:false,minZoom:7.5,maxZoom:15,zoomSnap:.5,maxBounds:[[45.4,5.4],[48.2,11]],maxBoundsViscosity:.8});
  map.zoomControl.setPosition("bottomright");
  ktShadow=L.geoJSON(GEO.cantons,{style:()=>({color:cssv("--mapEdge"),weight:9,opacity:.55,fill:false}),interactive:false}).addTo(map);
  ktLayer=L.geoJSON(GEO.cantons,{style:ktStyle,onEachFeature:(ft,l)=>{l.on("click",()=>{if(K.mode==="gebiete"){K.regSel=KT[ft.id];renderRegPanel();ktLayer.setStyle(ktStyle)}});
    l.on("mouseover",()=>{if(K.mode==="gebiete")l.setStyle({weight:2.5})});l.on("mouseout",()=>ktLayer.resetStyle(l))}}).addTo(map);
  lakeLayer=L.geoJSON(GEO.lakes,{style:()=>({color:cssv("--mapLakeEdge"),weight:.8,fillColor:cssv("--mapLake"),fillOpacity:1}),interactive:false}).addTo(map);
  labelLayer=L.layerGroup().addTo(map);werkLayer=L.layerGroup().addTo(map);ptLayer=L.layerGroup().addTo(map);
  map.fitBounds(ktLayer.getBounds(),{padding:[16,16]});
  map.on("zoomend",()=>{drawLabels();drawPoints()});map.on("moveend",debounce(()=>{if(map.getZoom()>=10)drawPoints()},120))}
function restyleMap(){if(!map)return;ktShadow.setStyle({color:cssv("--mapEdge")});ktLayer.setStyle(ktStyle);lakeLayer.setStyle({color:cssv("--mapLakeEdge"),fillColor:cssv("--mapLake")})}
function tint(c,a){return`color-mix(in srgb,${c} ${Math.round(a*100)}%,${cssv("--mapLand")})`}
function ktStyle(ft){const k=KT[ft.id];const land=cssv("--mapLand");const base={color:cssv("--mapLine"),weight:1,fillOpacity:1,fillColor:land};
  if(K.mode==="gebiete"){const n=K.reg==="ad"?S.config.regAD[k]:S.config.regWerk[k];const c=n?(K.reg==="ad"?adColor(n):werkColor(n)):"#888";const sel=K.regSel===k;
    return{...base,fillColor:c,fillOpacity:sel?.85:.5,weight:sel?3:1.2,color:sel?cssv("--ink"):land}}
  if(K.bg==="none")return base;const n=K.bg==="ad"?S.config.regAD[k]:S.config.regWerk[k];if(!n)return base;const c=K.bg==="ad"?adColor(n):werkColor(n);
  return{...base,fillColor:c,fillOpacity:document.documentElement.dataset.mode==="dark"?.16:.11}}
function drawLabels(){labelLayer.clearLayers();const z=map.getZoom();
  NEIGH.forEach(([n,la,lo])=>L.marker([la,lo],{icon:L.divIcon({className:"neigh",html:n,iconSize:[140,16],iconAnchor:[70,8]}),interactive:false,keyboard:false}).addTo(labelLayer));
  if(K.mode==="gebiete"){GEO.cantons.features.forEach(ft=>{const c=L.geoJSON(ft).getBounds().getCenter();const k=KT[ft.id];const n=(K.reg==="ad"?S.config.regAD:S.config.regWerk)[k];
    L.marker(c,{icon:L.divIcon({className:"ktl",html:`<b>${k}</b>${z>=8.5&&n?`<small>${esc(n.split(" ")[0])}</small>`:""}`,iconSize:[70,30],iconAnchor:[35,15]}),interactive:false,keyboard:false}).addTo(labelLayer)});return}
  CITIES.forEach(([n,la,lo],i)=>{if(z<8.5&&i>9)return;L.marker([la,lo],{icon:L.divIcon({className:"city",html:n,iconSize:[100,16],iconAnchor:[4,8]}),interactive:false,keyboard:false}).addTo(labelLayer)})}
function drawWerke(){werkLayer.clearLayers();if(K.mode==="gebiete"&&K.reg==="ad")return;WERKE.forEach(w=>L.marker([w.lat,w.lng],{icon:L.divIcon({className:"",html:`<div class="werkic"><i></i><span>${esc(w.name)}</span></div>`,iconSize:[180,22],iconAnchor:[11,11]}),zIndexOffset:900,keyboard:false}).bindTooltip(`<b>${esc(w.name)}</b><br>${w.plz} ${esc(w.ort)}<br>${esc(w.prod||"")}`).addTo(werkLayer))}
function colorKey(f){switch(K.colorBy){case"ad":return isAD()&&!f.vertreter&&!f.adMan?NONE:f.ad;case"werk":return f.werk;case"prio":return"p"+prio(f).level;case"int":return"i"+intOf(f);default:return f.status}}
function keyColor(k){const s=STC();if(s[k])return s[k];if(k[0]==="p"&&k.length===2)return["#9AA5AF","#7FA7CF","#E5A21A","#D2412F"][+k[1]];if(k[0]==="i"&&k.length===2)return["#9AA5AF","#D2412F","#8CC152","#1E9E74"][+k[1]];
  if(TEAM.some(t=>t.name===k))return adColor(k);if(WERKE.some(w=>w.name===k))return werkColor(k);return"#9AA5AF"}
const QK={top:["Top-Priorität",f=>prio(f).level===3],re:["Reaktivieren",f=>f.status==="schlaf"&&(f.umsatz||0)>=15000],never:["Nie besucht",f=>!lastVisit(f)],due:["Wiedervorlage fällig",f=>{const d=dueOf(f);return d&&dTo(d)<=0}],
  oo:["Offerte offen",f=>(oByFirm.get(f.id)||[]).some(openO)],aold:["A-Kunden > 6 Mt. ohne Besuch",f=>f.aKunde&&(!lastVisit(f)||dTo(lastVisit(f))<-180)]};
/* Aussendienst-Ansicht Karte: «meine» = eigene Kunden plus alle Firmen ohne aktive Kundenbeziehung.
   Aktive Kunden anderer Mitarbeitender bleiben ausgeblendet. «alle» = alle sichtbaren Firmen. */
function adOwn(f){return f.vertreter===myName()||(!!f.adMan&&f.ad===myName())||(!!isDemoFirms&&f.ad===myName())}
function adMapOK(f){if(!isAD()||K.adView==="alle")return true;return adOwn(f)||(!f.vertreter&&!f.adMan&&f.status!=="aktiv")}
function kFilter(f){if(isAD()&&K.mode==="firmen"&&!adMapOK(f))return false;if(K.tour)return !!f.lat&&km(K.tour.lat,K.tour.lng,f.lat,f.lng)<=K.tour.km;if(!K.show[f.status])return false;if(K.ad&&!(isAD()&&K.mode==="firmen")&&f.ad!==K.ad&&!(isAD()&&K.ad===myName()&&!f.vertreter))return false;if(K.werk&&f.werk!==K.werk)return false;if(K.kt&&f.kt!==K.kt)return false;if(K.quick&&!QK[K.quick][1](f))return false;return true}
function renderKarte(){initMap();setTimeout(()=>map.invalidateSize(),20);if(!isGL()&&K.mode==="gebiete")K.mode="firmen";if(isAD()&&!K._adInit){K.ad=myName();K.colorBy="ad";K._adInit=true}
  const side=$("mapside");const modes=[["firmen","Firmen"],["besuche","Besuche"]].concat(isGL()?[["gebiete","Gebiete"]]:[]);
  let h=`<div class="seg" id="kMode" style="display:flex;margin-bottom:12px">${modes.map(([k,l])=>`<button data-v="${k}" style="flex:1" aria-pressed="${K.mode===k}">${l}</button>`).join("")}</div>`;
  if(K.mode==="gebiete"){h+=`<div class="box" style="margin-bottom:10px"><b>So teilen Sie Gebiete zu</b><ol style="margin:6px 0 0 18px;padding:0;font-size:13.5px"><li>Oben wählen: Aussendienst oder Standorte</li><li>Kanton auf der Karte anklicken</li><li>Mitarbeiter bzw. Standort wählen und «Zuteilen»</li></ol><p class="hint" style="margin:6px 0 0">Alle Firmen des Kantons wechseln sofort. Einzelne Firmen weichen Sie im Firmenfenster ab. Als Tabelle: Einstellungen › Gebiete.</p></div>
    <div class="seg" id="kReg" style="display:flex"><button data-v="ad" style="flex:1" aria-pressed="${K.reg==="ad"}">Aussendienst</button><button data-v="werk" style="flex:1" aria-pressed="${K.reg==="werk"}">Standorte</button></div>
    <h3>${K.reg==="ad"?"Gebiete pro Mitarbeiter":"Regionen pro Standort"}</h3>${(K.reg==="ad"?TEAM.map(t=>t.name):WERKE.map(w=>w.name)).map(n=>{const ks=Object.entries(K.reg==="ad"?S.config.regAD:S.config.regWerk).filter(([k,v])=>v===n).map(([k])=>k);const nf=firms.filter(f=>(K.reg==="ad"?f.ad:f.werk)===n).length;
      return`<div style="display:flex;gap:8px;align-items:flex-start;padding:7px 0;border-top:1px solid var(--line2)"><i class="dot" style="background:${K.reg==="ad"?adColor(n):werkColor(n)};margin-top:5px"></i><div><b>${esc(n)}</b><div class="hint">${ks.join(", ")||"keine Kantone"} · ${num(nf)} Firmen</div></div></div>`}).join("")}`}
  else{const adSel=isAD()?`<select id="kAD">${opt(myName(),"Mein Gebiet",K.ad)}${opt("","Ganze Schweiz",K.ad)}</select>`:`<select id="kAD">${opt("","Alle Mitarbeiter",K.ad)}${TEAM.map(t=>opt(t.name,t.name,K.ad)).join("")}${K.mode==="firmen"?opt(NONE,NONE,K.ad):""}</select>`;
    if(K.mode==="firmen")h+=tourHTML();
    if(K.mode==="besuche")h+=`<h3>Zeitraum</h3><select id="kPer">${Object.entries(PER).map(([k,l])=>opt(k,l,K.per)).join("")}</select><h3>Aussendienst</h3>${adSel}`;
    else h+=`<h3>Kundenstatus</h3><div class="qchips">${Object.keys(ST_L).map(k=>`<button class="qchip st" data-st="${k}" aria-pressed="${K.show[k]}"><i class="dot" style="background:var(--${k})"></i>${ST_L[k]}</button>`).join("")}</div>
      ${isAD()?`<h3>Anzeigen</h3><select id="kAdView">${opt("meine","Meine Kunden + noch nicht aktive",K.adView)}${opt("alle","Alle sichtbaren Firmen",K.adView)}</select><p class="hint" style="margin:6px 0 0">Aktive Kunden anderer Mitarbeitender werden ausgeblendet.</p>`:`<h3>Betreut von</h3>${adSel}`}<h3>Standort</h3><select id="kW">${opt("","Alle Standorte",K.werk)}${WERKE.map(w=>opt(w.name,w.name,K.werk)).join("")}</select>
      <h3>Kanton</h3><select id="kKt">${opt("","Alle Kantone",K.kt)}${Object.keys(KTN).sort().map(k=>opt(k,k+" – "+KTN[k],K.kt)).join("")}</select>
      <h3>Schnellfilter</h3><div class="qchips">${Object.entries(QK).map(([k,v])=>`<button class="qchip" data-q="${k}" aria-pressed="${K.quick===k}">${v[0]}</button>`).join("")}</div>
      <h3>Punkte färben nach</h3><select id="kCol">${[["status","Kundenstatus"],["ad","Aussendienst"],["werk","Standort"],["prio","Priorität"],["int","Interesse"]].map(([k,l])=>opt(k,l,K.colorBy)).join("")}</select>`;
    h+=`<h3>Kantone einfärben</h3><select id="kBg">${[["ad","Nach Aussendienst-Gebiet"],["werk","Nach Standort-Region"],["none","Neutral"]].map(([k,l])=>opt(k,l,K.bg)).join("")}</select><h3 id="kListH"></h3><ul class="mlist" id="kList"></ul>`}
  side.innerHTML=h;tourBind();
  side.querySelectorAll("#kMode button").forEach(b=>b.onclick=()=>{K.mode=b.dataset.v;K.regSel=null;renderKarte()});
  const rg=$("kReg");if(rg)rg.querySelectorAll("button").forEach(b=>b.onclick=()=>{K.reg=b.dataset.v;K.regSel=null;renderKarte()});
  [["kAD","ad"],["kW","werk"],["kKt","kt"],["kCol","colorBy"],["kPer","per"],["kBg","bg"]].forEach(([id,k])=>{const el=$(id);if(el)el.onchange=()=>{K[k]=el.value;renderKarte();if((k==="ad"||k==="kt")&&K.mode==="firmen"){const v=firms.filter(kFilter);if(v.length&&(K.ad||K.kt))map.fitBounds(L.latLngBounds(v.map(f=>[f.lat,f.lng])),{padding:[40,40],maxZoom:11})}}});
  side.querySelectorAll("[data-st]").forEach(c=>c.onclick=()=>{K.show[c.dataset.st]=!K.show[c.dataset.st];if(!Object.values(K.show).some(Boolean))K.show[c.dataset.st]=true;renderKarte()});
  side.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{K.quick=K.quick===b.dataset.q?"":b.dataset.q;renderKarte()});
  const av=$("kAdView");if(av)av.onchange=()=>{K.adView=av.value;renderKarte()};
  ktLayer.setStyle(ktStyle);drawLabels();drawWerke();tourDraw();drawPoints();renderRegPanel()}
/* Tour im Umkreis: Standort + Radius, Liste zum Abhaken, Excel-Export */
let tourLayer=null;
function tourFirms(){if(!K.tour)return[];return firms.filter(f=>adMapOK(f)&&f.lat&&km(K.tour.lat,K.tour.lng,f.lat,f.lng)<=K.tour.km).map(f=>({f,d:km(K.tour.lat,K.tour.lng,f.lat,f.lng)})).sort((a,b)=>a.d-b.d)}
function tourDoneToday(f){return(vByFirm.get(f.id)||[]).some(v=>isDone(v)&&v.date===today())}
function tourHTML(){const t=K.tour;let h=`<div class="box" style="margin-bottom:12px"><b>Tour im Umkreis</b>
  <div style="display:flex;gap:6px;margin-top:8px"><input id="tPlz" placeholder="PLZ oder Ort, z. B. 9400" value="${t?esc(t.label):""}" style="flex:2"><input id="tKm" type="number" min="1" max="200" value="${t?t.km:50}" style="flex:1" title="Radius in km"></div>
  <div style="display:flex;gap:6px;margin-top:6px"><button class="btn" id="tGo" style="flex:1">Umkreis anzeigen</button><button class="btn" id="tClear" style="flex:1">Zurücksetzen</button></div>`;
  if(t){const list=tourFirms();const done=list.filter(x=>tourDoneToday(x.f)).length;
    h+=`<p class="hint" style="margin:8px 0 6px">${num(list.length)} Firmen im Umkreis von ${t.km} km um ${esc(t.label)} · ${done} heute besucht</p><button class="btn" id="tXls" style="width:100%;margin-bottom:8px">Excel exportieren</button><ul class="mlist" style="max-height:340px;overflow:auto">`;
    h+=list.slice(0,300).map(({f,d})=>{const i=infoOf(f);const ok=tourDoneToday(f);return`<li style="display:flex;gap:6px;align-items:center"><div style="flex:1;min-width:0"><b>${esc(f.name)}</b><div class="hint">${esc(i.str)}, ${esc(String(f.plz))} ${esc(f.ort)} · ${d.toFixed(1)} km${i.tel?" · "+esc(i.tel):""}</div></div><button class="btn" data-tv="${esc(f.id)}" ${ok?"disabled":""}>${ok?"✓ besucht":"besucht"}</button></li>`}).join("");
    h+=`</ul>${list.length>300?'<p class="hint">Angezeigt werden die nächsten 300. Im Excel sind alle.</p>':""}`}
  return h+`</div>`}
function tourBind(){const side=$("mapside");
  const go=$("tGo");if(!go)return;
  go.onclick=()=>{const q=$("tPlz").value.trim();let r=null;if(/^\d{4}$/.test(q))r=PLZMAP.get(+q);if(!r)r=ORTMAP.get(q.toLowerCase());
    if(!r){toast("Ort oder PLZ nicht gefunden.");return}
    K.tour={lat:r[1],lng:r[2],km:Math.max(1,Math.min(200,+$("tKm").value||50)),label:r[0]+" "+r[3]};renderKarte();
    if(tourLayer&&map)map.fitBounds(tourLayer.getBounds(),{padding:[30,30]})};
  $("tClear").onclick=()=>{K.tour=null;renderKarte()};
  const xls=$("tXls");if(xls)xls.onclick=()=>{const rows=tourFirms().map(({f,d})=>{const i=infoOf(f);return{Firma:f.name,Strasse:i.str,PLZ:f.plz,Ort:f.ort,Telefon:i.tel,"Entfernung (km)":Math.round(d*10)/10,Kundenstatus:ST_L[f.status],"Betreut von":f.ad,"Letzter Besuch":lastVisit(f)?fD(lastVisit(f)):"","Heute besucht":tourDoneToday(f)?"ja":"nein"}});
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),"Tour");saveXlsx("Tour_"+K.tour.label.replace(/\W+/g,"_")+"_"+today()+".xlsx",wb)};
  side.querySelectorAll("[data-tv]").forEach(b=>b.onclick=async()=>{const f=byId.get(b.dataset.tv);if(!f)return;
    const n=new Date();const hm=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");
    const id="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    await Store.put("visits",id,{id,firmId:f.id,ad:isAD()?myName():(f.ad&&f.ad!==NONE?f.ad:myName()),date:today(),from:hm,to:hm,art:"Kundenbesuch",ziel:"Tour im Umkreis",status:"erledigt",createdBy:myName(),createdAt:Date.now()});
    toast("Besucht: "+f.name);renderKarte()})}
function tourDraw(){if(tourLayer){tourLayer.remove();tourLayer=null}
  if(K.tour&&map)tourLayer=L.circle([K.tour.lat,K.tour.lng],{radius:K.tour.km*1000,color:"#045AA0",weight:2,fillOpacity:.06,interactive:false}).addTo(map)}
/* Punkte: scharfe HTML-Marker, bei Übersicht zu Gruppen zusammengefasst */
function pointItems(){if(K.mode==="besuche"){const rg=perRange(K.per);const vs=VIS.filter(v=>isDone(v)&&inR(v.date,rg)&&(!K.ad||v.ad===K.ad));const by=new Map();
    vs.forEach(v=>{const o=by.get(v.firmId)||{n:0,ads:{}};o.n++;o.ads[v.ad]=(o.ads[v.ad]||0)+1;by.set(v.firmId,o)});
    return{vs,items:[...by.entries()].map(([id,o])=>({f:byId.get(id),w:o.n,ads:o.ads,key:Object.entries(o.ads).sort((a,b)=>b[1]-a[1])[0][0]})).filter(x=>x.f)}}
  return{items:firms.filter(kFilter).map(f=>({f,w:1,key:colorKey(f)}))}}
function drawPoints(){if(!map)return;ptLayer.clearLayers();
  if(K.mode==="gebiete"){const list=K.reg==="ad"?TEAM.map(t=>[t.name,t.color]):WERKE.map(w=>[w.name,werkColor(w.name)]);$("mlegend").innerHTML=list.map(([n,c])=>`<div><i class="dot" style="background:${c}"></i>${esc(n)}</div>`).join("");$("maptop").innerHTML=`<span class="mapchip">Kanton anklicken, um ihn zuzuteilen</span>`;return}
  const {items,vs}=pointItems();const z=map.getZoom();const single=z>=11;const bnd=map.getBounds().pad(.3);const cell=z<8.5?72:z<9.5?60:48;
  const groups=new Map();items.forEach(it=>{if(single){if(!bnd.contains([it.f.lat,it.f.lng]))return;groups.set(it.f.id,[it]);return}const p=map.project([it.f.lat,it.f.lng],z);const k=Math.floor(p.x/cell)+"|"+Math.floor(p.y/cell);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(it)});
  const besuche=K.mode==="besuche";
  groups.forEach(g=>{if(g.length===1){const it=g[0],f=it.f;const lv=lastVisit(f);const rec=!besuche&&lv&&dTo(lv)>=-90;const sz=besuche?Math.min(30,14+Math.log2(it.w)*5):14;
      const m=L.marker([f.lat,f.lng],{icon:L.divIcon({className:"",html:`<div class="pt ${rec?"rec":""} ${DR.f&&DR.f.id===f.id?"sel":""}" style="--c:${keyColor(it.key)};width:${sz}px;height:${sz}px">${besuche&&it.w>1?it.w:""}</div>`,iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]}),riseOnHover:true,keyboard:false});
      m.bindTooltip(besuche?`<b>${esc(f.name)}</b><br>${it.w} Besuch${it.w>1?"e":""} · ${Object.entries(it.ads).map(([a,n])=>esc(a)+" "+n).join(", ")}`:`<b>${esc(f.name)}</b><br>${f.plz} ${esc(f.ort)} · ${esc(f.ad)}`,{direction:"top",offset:[0,-6]});
      m.on("click",()=>openFirm(f));m.addTo(ptLayer);return}
    let lat=0,lng=0,tot=0;const cnt={};g.forEach(it=>{lat+=it.f.lat;lng+=it.f.lng;tot+=it.w;cnt[it.key]=(cnt[it.key]||0)+it.w});lat/=g.length;lng/=g.length;
    const parts=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);let acc=0;const grad=parts.map(([k,n])=>{const a=acc;acc+=n/tot*360;return`${keyColor(k)} ${a}deg ${acc}deg`}).join(",");
    const sz=Math.round(Math.min(58,26+Math.sqrt(tot)*3.2));
    const m=L.marker([lat,lng],{icon:L.divIcon({className:"",html:`<div class="clu" style="width:${sz}px;height:${sz}px;background:conic-gradient(${grad})"><span>${tot>999?(tot/1000).toFixed(1)+"k":tot}</span></div>`,iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]}),keyboard:false});
    m.bindTooltip(`<b>${tot} ${besuche?"Besuche":"Firmen"}</b><br>${parts.slice(0,5).map(([k,n])=>`${esc(ST_L[k]||(k[0]==="p"&&k.length===2?"Priorität "+PL[+k[1]]:k[0]==="i"&&k.length===2?INT[+k[1]]:k))}: ${n}`).join("<br>")}`,{direction:"top"});
    m.on("click",()=>map.fitBounds(L.latLngBounds(g.map(it=>[it.f.lat,it.f.lng])),{padding:[50,50],maxZoom:12}));m.addTo(ptLayer)});
  // Kopfzeile, Legende, Liste
  if(besuche){$("maptop").innerHTML=`<span class="mapchip"><b>${num(vs.length)}</b> Besuche bei <b>${num(items.length)}</b> Firmen · ${PER[K.per]}${K.ad?" · "+esc(K.ad):""}</span>`;
    $("mlegend").innerHTML=(K.ad?TEAM.filter(t=>t.name===K.ad):TEAM).map(t=>`<div><i class="dot" style="background:${t.color}"></i>${esc(t.name)} (${vs.filter(v=>v.ad===t.name).length})</div>`).join("")+`<div class="hint">Zahl = Anzahl Besuche</div>`;
    const top=items.slice().sort((a,b)=>b.w-a.w).slice(0,60);$("kListH").textContent="Meistbesucht";$("kList").innerHTML=top.map((x,i)=>`<li data-i="${i}"><i class="dot" style="background:${adColor(x.key)};margin-top:6px"></i><div style="flex:1">${esc(x.f.name)}<small>${esc(x.f.ort)} · ${ST_L[x.f.status]}</small></div><b>${x.w}</b></li>`).join("")||'<li class="empty">Keine Besuche.</li>';
    $("kList").querySelectorAll("li[data-i]").forEach(li=>li.onclick=()=>{const f=top[+li.dataset.i].f;map.flyTo([f.lat,f.lng],12.5);openFirm(f)});return}
  const vis=items.map(i=>i.f);const by=s=>vis.filter(f=>f.status===s).length;const off=Object.keys(ST_L).filter(k=>!K.show[k]);
  $("maptop").innerHTML=`<span class="mapchip"><b>${num(vis.length)}</b> Firmen · ${num(by("aktiv"))} aktiv · ${num(by("schlaf"))} eingeschlafen · ${num(by("nicht"))} Nicht-Kunden</span>${off.length?`<button class="mapchip warnchip" id="kShowAll">Ausgeblendet: ${off.map(k=>ST_L[k]).join(", ")} · alle zeigen</button>`:""}${!single?'<span class="mapchip hint">Zahlen = zusammengefasste Firmen, anklicken zum Hineinzoomen</span>':""}`;
  const sa=$("kShowAll");if(sa)sa.onclick=()=>{K.show={aktiv:true,schlaf:true,nicht:true};renderKarte()};
  const keys=K.colorBy==="status"?Object.keys(ST_L).map(k=>[k,ST_L[k]]):K.colorBy==="ad"?TEAM.map(t=>[t.name,t.name]):K.colorBy==="werk"?WERKE.map(w=>[w.name,w.name]):K.colorBy==="prio"?[3,2,1,0].map(i=>["p"+i,"Priorität "+PL[i]]):INT.map((l,i)=>["i"+i,l]);
  $("mlegend").innerHTML=keys.map(([k,l])=>`<div><i class="dot" style="background:${keyColor(k)}"></i>${esc(l)}</div>`).join("")+`<div><i class="dot ring"></i>In 90 Tagen besucht</div><div><i class="dia"></i>Standort</div>`;
  const top=vis.map(f=>({f,p:prio(f)})).filter(o=>o.p.s>0).sort((a,b)=>b.p.s-a.p.s).slice(0,40);
  $("kListH").textContent="Wichtigste zuerst";$("kList").innerHTML=top.map((o,i)=>`<li data-i="${i}"><span class="prio p${o.p.level}">${o.p.s}</span><div style="flex:1">${esc(o.f.name)}<small>${esc(o.f.ort)} · ${esc(o.p.why[0]||"")}</small></div></li>`).join("")||'<li class="empty">Keine Firmen mit Priorität.</li>';
  $("kList").querySelectorAll("li[data-i]").forEach(li=>li.onclick=()=>{const f=top[+li.dataset.i].f;map.flyTo([f.lat,f.lng],12.5);openFirm(f)})}
function renderRegPanel(){const p=$("regpanel");if(K.mode!=="gebiete"||!K.regSel){p.hidden=true;return}const k=K.regSel;const isA=K.reg==="ad";const curV=(isA?S.config.regAD:S.config.regWerk)[k]||"";const nf=firms.filter(f=>f.kt===k);const man=nf.filter(f=>isA?f.adMan:f.werkMan).length;
  p.hidden=false;p.innerHTML=`<h2 style="font-size:19px">${k} – ${KTN[k]}</h2><p class="hint">${num(nf.length)} Firmen${man?`, ${man} davon einzeln abweichend zugeteilt`:""}</p>
   <label class="f" for="rgSel">${isA?"Aussendienst":"Standort"}</label><select id="rgSel">${opt("","– niemand –",curV)}${(isA?TEAM.map(t=>t.name):WERKE.map(w=>w.name)).map(n=>opt(n,n,curV)).join("")}</select>
   <div class="foot" style="margin-top:12px"><button class="btn" id="rgX">Schliessen</button><button class="btn pri" id="rgOk">Zuteilen</button></div>`;
  $("rgX").onclick=()=>{K.regSel=null;ktLayer.setStyle(ktStyle);renderRegPanel()};
  $("rgOk").onclick=async()=>{const v=$("rgSel").value;await setRegion(isA?"regAD":"regWerk",k,v);K.regSel=null;renderKarte()}}
async function setRegion(kind,k,v){const m=S.config[kind];if(v)m[k]=v;else delete m[k];await Store.putConfig();firms.forEach(enrich);genDemo();reindex();toast(`${k} → ${v||"niemand"}`)}
