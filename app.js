'use strict';
const $ = id => document.getElementById(id);
const icons = {
 school:'M2 21h20M4 21V9l8-5 8 5v12M12 4V1h5v2h-5M10 21v-6h4v6M8 10v1m4-1v1m4-1v1',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6 3V6',
 log:'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 8h8m-8 4h8m-8 4h5',
 reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const fmt=n=>n.toLocaleString('id-ID');
const pct=(n,total,d=1)=>(100*n/total).toFixed(d).replace('.',',')+'%';
const title=s=>s.toLowerCase().replace(/(^| )\w/g,m=>m.toUpperCase());
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const unique=arr=>[...new Set(arr)].sort();
const year=$('year'), district=$('district'), query=$('query');
unique(records.map(r=>r[0].split(' - ')[0])).forEach(v=>year.add(new Option(v,v)));
unique(records.map(r=>r[1])).forEach(v=>district.add(new Option(title(v),v)));
const colors=['#fa651c','#ffbf35'];
let rows,schools,percent=false;
function group(index){
 const counts=new Map();
 for(const r of rows) counts.set(r[index],(counts.get(r[index])||0)+1);
 return [...counts];
}
function render(){
 rows=records.filter(r=>r[0].startsWith(year.value)&&(!district.value||r[1]===district.value));
 // Data diurutkan per semester. Ambil lokasi terbaru tiap NPSN dalam filter.
 schools=[...new Map(rows.map(r=>[r[3],r])).values()].sort((a,b)=>a[4].localeCompare(b[4]));
 $('cards').innerHTML=['Sekolah unik','Catatan semester','Kecamatan','Kelurahan'].map((name,i)=>
 `<div class="metric"><i>${icon(['school','log','map','pin'][i])}</i><div>${name}<b>${fmt([schools.length,rows.length,group(1).length,group(2).length][i])}</b></div></div>`).join('');
 trend();
 drawTableau();
 $('wilayah').innerHTML=[1,2].map(rank).join('');
 plot();
}
function trend(){
 const points=group(0), max=Math.max(...points.map(p=>p[1]));
 const unit=Math.max(1,10**(Math.floor(Math.log10(max))-1));
 const step=Math.ceil(max/(4*unit))*unit;
 const x=i=>62+558*i/Math.max(1,points.length-1), y=n=>196-160*n/(4*step);
 const label=n=>percent?pct(n,rows.length,2):fmt(n);
 $('caption').textContent=percent?'Porsi tiap semester dari seluruh catatan dalam filter':'Jumlah sekolah tercatat per semester';
 const path=points.map(([,n],i)=>[x(i),y(n)].join(',')).join(' L');
 $('chart').innerHTML=`<svg viewBox="0 0 672 258" role="img" aria-label="Pendataan per semester">
 <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#ff8328" stop-opacity=".28"/><stop offset="1" stop-color="#ffb347" stop-opacity=".02"/></linearGradient></defs>
 ${[0,1,2,3,4].map(i=>`<path d="M52 ${y(i*step)}H650" stroke="#e6e8ec" stroke-dasharray="4 4"/><text x="45" y="${y(i*step)+4}" text-anchor="end">${percent?pct(i*step,rows.length,0):i*step}</text>`).join('')}
 <path d="M${path}V196H62Z" fill="url(#shade)"/><path d="M${path}" stroke="#ff771a" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
 ${points.map(([period,n],i)=>`<g ${detail(period,n,rows.length)} transform="translate(${x(i)} 0)" text-anchor="middle"><rect width="56" height="235" x="-28" y="8" fill="transparent"/><circle cy="${y(n)}" r="5" fill="white" stroke="#ff7219" stroke-width="3"></circle>
 <text class="num" y="${y(n)-15}">${label(n)}</text><text y="220">${safe(period.split(' ')[0])}</text><text y="239">Smt ${safe(period.slice(-1))}</text></g>`).join('')}</svg>`;
}
function rank(index){
 const name=index===1?'kecamatan':'kelurahan';
 return `<article><div class="row"><h2>${index===1?'Peta Persaingan 30 Kecamatan':'20 Kelurahan Paling Padat SD'}</h2><select aria-label="Tampilan ${name}"><option>Jumlah</option><option>Top 10 (%)</option></select></div><p></p><div tabindex="0" class="bars"></div></article>`;
}
function updateRank(el,index){
 const top=el.querySelector('select').selectedIndex===1;
 const arr=sortedAreas(index,top).slice(0,top?10:index===1?30:20);
 const total=top?arr.reduce((s,p)=>s+p[1],0):rows.length;
 el.querySelector('p').textContent=top?'Porsi dalam '+arr.length+' wilayah teratas • '+fmt(total)+' catatan':arr.length+' wilayah • Persentase dari semua catatan dalam filter';
 el.querySelector('.bars').innerHTML=arr.map(([name,n])=>`<div class="bar" ${detail(title(name),n,total)}><span>${safe(title(name))}</span><div><i style="width:${100*n/arr[0][1]}%"></i></div><b>${top?pct(n,total):n+' <small>('+pct(n,total)+')</small>'}</b></div>`).join('');
}
function refresh(){
 render();
 [...$('wilayah').children].forEach((el,i)=>{
 el.querySelector('select').onchange=()=>updateRank(el,i+1);
 updateRank(el,i+1);
 });
}
year.onchange=district.onchange=refresh;
const toggles=document.querySelectorAll('.toggle button');
toggles.forEach((button,i)=>button.onclick=()=>{
 percent=!!i;toggles.forEach(b=>b.setAttribute('aria-pressed',b===button));trend();
});
$('reset').onclick=()=>{year.value=district.value=query.value='';percent=false;refresh();toggles[0].click()};
$('download').onclick=()=>{
 const csv=[['Periode','Kecamatan','Kelurahan','NPSN','Sekolah','Status','Longitude','Latitude'],...rows].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='sd-bandung.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
const links=[...document.querySelectorAll('nav a')];
function highlight(){
 const current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=140).pop()||links[0];
 links.forEach(a=>a.classList.toggle('active',a===current));
}
window.addEventListener('scroll',highlight);

// Pembagian persegi panjang secara rekursif, berbobot jumlah catatan.
const palette=['#ac3919','#ffbc35','#ef701d','#8c2918','#ff9830','#df5120','#ef956d','#d57815','#ffc970','#be542e'];
function tree(items,vertical=false){
 const sum=arr=>arr.reduce((n,v)=>n+v[1],0);
 if(items.length===1){
  const [label,value,i]=items[0];
  return `<div class="leaf" ${detail(label,value,rows.length)} style="flex:1;background:${palette[i]};color:${[0,3,5,9].includes(i)?'white':'#42230a'}"><span>${safe(label)}</span><strong>${fmt(value)}</strong></div>`;
 }
 const split=Math.ceil(items.length/2);
 return [items.slice(0,split),items.slice(split)].map(arr=>
 `<div class="branch" style="flex:${sum(arr)};flex-direction:${vertical?'row':'column'}">${tree(arr,!vertical)}</div>`).join('');
}
function sortedAreas(index,top=true){
 // Cocokkan pilihan Tableau saat jumlah kelurahan di batas Top 10 sama.
 const priority=top&&index===2&&!district.value&&!year.value?['SUKAHAJI','JAMIKA','CIUMBULEUIT']:[];
 const weight=k=>priority.includes(k)?priority.indexOf(k):99;
 return group(index).sort((a,b)=>b[1]-a[1]||weight(a[0])-weight(b[0])||a[0].localeCompare(b[0]));
}
function pie(titleText,subtitle,data,digits=1){
 const total=data.reduce((s,p)=>s+p[1],0);
 let end=0;
 const segments=data.map(([label,n],i)=>{
  if(!n)return '';
  const start=end;end+=n/total*2*Math.PI;
  const edge=a=>[110+106*Math.sin(a),110-106*Math.cos(a)].join(' ');
  const shape=n===total?'circle cx="110" cy="110" r="106"':`path d="M110 110 L${edge(start)} A106 106 0 ${n>total/2?1:0} 1 ${edge(end)} Z"`;
  return `<${shape} fill="${palette[i]}" stroke="white" stroke-width="1" ${detail(label,n,total)}/>`;
 });
 return `<article><h2>${titleText}</h2><p>${subtitle} • ${fmt(total)} catatan</p><div class="piebox"><svg class="pie" viewBox="0 0 220 220">${segments.join('')}</svg><div class="keys">${data.map(([k,n],i)=>`<div class="key" ${detail(k,n,total)}><i class="dot" style="background:${palette[i]}"></i><span>${safe(k)}</span><b>${pct(n,total,digits)}</b></div>`).join('')}</div></div></article>`;
}
function drawTableau(){
 const status=['NEGERI','SWASTA'].map((v,i)=>[title(v),rows.filter(r=>r[5]===v).length,i]);
 const periods=group(0).map(([k,v],i)=>[k,v,i]);
 const areas=sortedAreas(1), villages=sortedAreas(2);
 $('status').innerHTML=tree(status.filter(d=>d[1]));
 $('waktu').innerHTML=tree(periods);
 $('summary').innerHTML=[...status,[title(areas[0][0]),areas[0][1]]].map(([k,v],i)=>`<div><b>${pct(v,rows.length)}</b>${i===2?'Kecamatan teratas · ': 'SD '}${safe(k)}</div>`).join('');
 const top=arr=>arr.slice(0,10).map(([k,v])=>[title(k),v]);
 $('pies').innerHTML=pie('Negeri vs Swasta: Siapa Unggul?','Porsi menurut status sekolah',status,2)
 +pie('Jejak Data dari Semester ke Semester','Porsi per semester',periods,3)
 +pie('10 Besar Kecamatan: Siapa Paling Dominan?','Porsi di antara kecamatan teratas',top(areas))
 +pie('Panggung 10 Kelurahan Teratas','Porsi di antara kelurahan teratas',top(villages));
}

// Leaflet dan koordinat sekolah disertakan secara lokal.
const map=L.map('map',{minZoom:2,maxBounds:[[-30,74],[26,165]],maxZoom:19,zoomSnap:0.25,zoomControl:false,preferCanvas:true}).setView([-6.91,107.62],12);
L.control.zoom({zoomInTitle:'Perbesar',zoomOutTitle:'Perkecil'}).addTo(map);
L.control.scale({imperial:false}).addTo(map);
const streets=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
 maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});
const points=L.layerGroup().addTo(map), labels=L.layerGroup();
const coord=r=>[+r[7],+r[6]];
let found=[],markers=[],active=null;
map.createPane('land').style.zIndex=150;
map.getPane('land').style.pointerEvents='none';
const ground=L.canvas({pane:'land',padding:0.25});
L.polygon(coasts,{renderer:ground,interactive:false,color:'#799f83',weight:1,fillColor:'#edf0d7',fillOpacity:1}).addTo(map);
map.attributionControl.addAttribution('Natural Earth · world-atlas');
$('inset').innerHTML=`<svg viewBox="0 0 305 110" aria-hidden="true"><path d="${javaOutline}" fill="#e9f1cf" stroke="#62917b" stroke-width="1.2"/><circle cx="84.6" cy="45.3" r="5" fill="#ec520f" stroke="white" stroke-width="2"/><path d="M85 40V20" stroke="#734220"/><text x="85" y="16" text-anchor="middle">Bandung</text><text x="147" y="67">JAWA</text></svg>`;
const broad=L.layerGroup();
const overview=L.marker([-6.91,107.61],{icon:L.divIcon({className:'bandung',iconSize:[94,28],html:'Bandung'})}).addTo(broad);
overview.on('click',()=>found.length?fit():map.setView([-6.91,107.61],12));
function layers(){
 const wide=map.getZoom()<10;
 if(wide){points.remove();labels.remove();broad.addTo(map)}
 else{
  broad.remove();points.addTo(map);
  if(!map.hasLayer(streets))labels.addTo(map);
  else labels.remove();
 }
}
map.on('zoomend',layers);
function region(bounds){
 map.closePopup();map.fitBounds(bounds,{padding:[16,16],animate:false});layers();
}
$('java').onclick=$('inset').onclick=()=>region([[-8.95,104.7],[-5.4,115]]);
$('indo').onclick=()=>region([[-11.3,94.5],[6.4,141.5]]);
function basemap(){
 if($('street').checked&&navigator.onLine){
  labels.remove(); streets.addTo(map); $('notice').textContent='Geser peta atau gunakan + dan − untuk zoom.';
 }else{
  streets.remove();$('notice').textContent='Mode lokal • Nama kecamatan mengikuti pusat kumpulan titik sekolah.';
 }
 layers();
}
streets.on('tileerror',()=>{
 if(map.hasLayer(streets)){
  $('street').checked=false;basemap();
  $('notice').textContent='Peta jalan gagal dimuat. Titik sekolah tetap dapat diperbesar.';
 }
});
$('street').onchange=basemap;
window.addEventListener('offline',basemap);
window.addEventListener('online',basemap);
function fit(){
 map.closePopup();
 if(found.length)map.fitBounds(found.map(coord),{padding:[27,27],maxZoom:16,animate:false});
 layers();
}
$('fit').onclick=fit;
function focusPoint(i,fromList){
 const m=markers[i],entry=$('list').children[i];
 if(active){
  active.marker.setStyle({color:'white',weight:1}).setRadius(5);
  active.entry.classList.remove('selected');
 }
 active={marker:m,entry};
 m.bringToFront().setStyle({color:'#352315',weight:3}).setRadius(8);
 entry.classList.add('selected');
 if(fromList)map.setView(m.getLatLng(),Math.max(map.getZoom(),16),{animate:false});
 else $('list').scrollTop+=entry.getBoundingClientRect().top-$('list').getBoundingClientRect().top;
 m.openPopup();
}
function plot(){
 const q=query.value.trim().toUpperCase();
 found=schools.filter(r=>(r[4]+' '+r[3]).toUpperCase().includes(q));
 $('count').textContent=found.length+' sekolah unik • Lokasi terakhir dalam filter • Oranye untuk negeri, kuning untuk swasta';
 active=null;map.closePopup();points.clearLayers();labels.clearLayers();
 const centers=new Map();
 for(const r of schools){
  if(!centers.has(r[1]))centers.set(r[1],[]);
  centers.get(r[1]).push(coord(r));
 }
 for(const [name,coords] of centers){
  const center=[0,1].map(k=>coords.reduce((s,p)=>s+p[k],0)/coords.length);
  L.marker(center,{interactive:false,keyboard:false,icon:L.divIcon({className:'place',iconSize:[120,18],html:safe(title(name))})}).addTo(labels);
 }
 markers=found.map((r,i)=>L.circleMarker(coord(r),{radius:5,weight:1,color:'white',fillOpacity:.92,fillColor:colors[+(r[5]==='SWASTA')]})
 .bindTooltip(`<b>${safe(r[4])}</b><br>NPSN ${safe(r[3])} · ${safe(title(r[5]))}<br>${safe(title(r[2]+', '+r[1]))}<br>${safe(r[0])}`,{direction:'auto',sticky:true})
 .bindPopup(`<b>${safe(r[4])}</b>NPSN ${safe(r[3])} · ${safe(title(r[5]))}<br>${safe(title(r[2]+', '+r[1]))}<br>${safe(r[0])}`,{maxWidth:220})
 .on('click',()=>focusPoint(i,false)).addTo(points));
 $('list').innerHTML=found.map((r,i)=>`<button data-id="${i}">${safe(r[4])}<small>${safe(r[3])} · ${safe(title(r[5]))} · ${safe(title(r[2]+', '+r[1]))}</small></button>`).join('')||'Sekolah tidak ditemukan. Coba kata kunci lain.';
 $('list').scrollTop=0;
 fit();
}
$('list').onclick=e=>{const el=e.target.closest('button');if(el)focusPoint(+el.dataset.id,true)};
query.oninput=plot;
new ResizeObserver(()=>map.invalidateSize()).observe($('map'));

// Satu tooltip untuk semua kategori, baik lewat penunjuk, sentuhan, maupun fokus.
const tip=$('tip');
function detail(name,n,total){
 const text=name+'\n'+fmt(n)+' dari '+fmt(total)+' catatan · '+pct(n,total,3);
 return 'tabindex="0" aria-label="'+safe(text).replaceAll('"','&quot;')+'" data-tip=""';
}
function showTip(event){
 const el=event.target.closest('[data-tip]');
 if(!el){tip.hidden=true;return}
 const box=el.getBoundingClientRect();
 const x=event.type==='focusin'?box.left+box.width/2:event.clientX;
 const y=event.type==='focusin'?box.top:event.clientY;
 tip.textContent=el.getAttribute('aria-label')+'\n'+(year.value||'Semua tahun')+' · '+(title(district.value)||'Semua kecamatan');
 tip.hidden=false;
 tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,x+14))+'px';
 tip.style.top=(y+tip.offsetHeight+22>innerHeight?Math.max(5,y-tip.offsetHeight-12):y+16)+'px';
}
for(const ev of ['pointermove','pointerdown','focusin'])document.addEventListener(ev,showTip);
for(const ev of ['scroll','focusout','pointerleave'])document.addEventListener(ev,()=>tip.hidden=true,ev==='scroll');
document.addEventListener('keydown',e=>{if(e.key==='Escape')tip.hidden=true});
refresh();basemap();highlight();
