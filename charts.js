function hideTip() { el('tip').hidden=true; }
function mark(node,d,chart) {
  const text = d.label+'\n'+number(d.count)+' catatan · '+percent(d.share,chart.decimals ?? 2);
  node.setAttribute('aria-label',text);
  node.onclick = () => selectGroup(chart.field,d.label);
  node.onpointermove = e => {
    const tip = el('tip');
    tip.textContent=text;
    tip.hidden=false;
    tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+12)+'px';
    tip.style.top=(e.clientY+tip.offsetHeight+18>innerHeight ? e.clientY-tip.offsetHeight-8 : e.clientY+12)+'px';
  };
  node.onpointerleave=hideTip;
  node.onpointercancel=hideTip;
  return node;
}

function tone(t) {
  const index = Math.max(0,Math.min(1,t))*(palette.length-1);
  const start = Math.floor(index);
  const part = index-start;
  const channels = [1,3,5].map(i => {
    const a = parseInt(palette[start].slice(i,i+2),16);
    const b = parseInt(palette[Math.ceil(index)].slice(i,i+2),16);
    return Math.round(a+(b-a)*part);
  });
  return 'rgb('+channels.join(',')+')';
}

function bars(plot, data, chart, scale) {
  plot.className='plot bars';
  for (const [index,d] of data.entries()) {
    const row=mark(document.createElement('button'),d,chart);
    const rank=document.createElement('small');
    rank.textContent=index+1;
    const label=document.createElement('span');
    label.textContent=titleCase(d.label);
    const track=document.createElement('span');
    const fill=document.createElement('i');
    fill.style.width=d.count/data[0].count*100+'%';
    fill.style.background=tone(scale(d));
    const count=document.createElement('b');
    count.textContent=number(d.count);
    track.append(fill);
    row.append(rank,label,track,count);
    plot.append(row);
  }
}

function treemap(plot,data,chart,scale) {
  plot.className='plot tree';
  const columns=chart.field==='status' ? 1 : Math.max(1,Math.round(Math.sqrt(data.length)));
  for (let i=0;i<columns;i++) {
    const items=data.slice(Math.ceil(i*data.length/columns),Math.ceil((i+1)*data.length/columns));
    const col=document.createElement('div');
    col.style.flex=total(items);
    for (const d of items) {
      const tile=mark(document.createElement('button'),d,chart);
      tile.style.flex=d.count;
      tile.style.background=tone(scale(d));
      tile.style.color=scale(d)>.58?'white':'#402015';
      const name=document.createElement('span');
      name.textContent=chart.field==='status'?titleCase(d.label):d.label.replace(' - ',' · ');
      const count=document.createElement('b');
      count.textContent=number(d.count);
      tile.append(name,count);
      col.append(tile);
    }
    plot.append(col);
  }
}

function pieChart(plot,data,chart) {
  plot.className='plot pie';
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','-102 -102 204 204');
  svg.setAttribute('aria-hidden','true');
  const legend=document.createElement('div');
  legend.className='legend';
  const field = {status:'status_sekolah',period:'periode',district:'kode_kecamatan_bps',village:'kode_kelurahan_bps'}[chart.field];
  const colors=sumber.colors[field];
  const labels=[];
  const point = angle => [100*Math.sin(angle),-100*Math.cos(angle)].join(' ');
  let angle=0;
  data.forEach((d,i) => {
    const color=colors[d.key] || palette[i%palette.length];
    const shape=mark(document.createElementNS(ns,data.length===1?'circle':'path'),d,chart);
    const end=angle+d.share*2*Math.PI;
    if (data.length===1) shape.setAttribute('r',100);
    else shape.setAttribute('d','M0 0 L'+point(angle)+' A100 100 0 '+(d.share>.5?1:0)+' 1 '+point(end)+'Z');
    shape.setAttribute('fill',color);
    const middle=(angle+end)/2;
    angle=end;
    svg.append(shape);
    const item=mark(document.createElement('button'),d,chart);
    const swatch=document.createElement('i');
    swatch.style.background=color;
    const value=document.createElement('b');
    value.textContent=percent(d.share,chart.decimals);
    item.append(swatch,chart.field==='period'?d.label:titleCase(d.label),value);
    item.onmouseenter=()=>shape.classList.add('highlight');
    item.onmouseleave=()=>shape.classList.remove('highlight');
    legend.append(item);
    labels.push({item,x:Math.sin(middle),y:-Math.cos(middle)});
  });
  plot.append(svg,legend);
  // Tata label di sisi irisannya. Untuk kategori banyak, gunakan legenda bergulir.
  if (data.length>10) return;
  const lines=document.createElementNS(ns,'svg');
  lines.setAttribute('viewBox','0 0 540 310');
  lines.setAttribute('aria-hidden','true');
  lines.classList.add('leaders');
  for (const side of [-1,1]) {
    const list=labels.filter(l=>(l.x>=0?1:-1)===side).sort((a,b)=>a.y-b.y);
    if(list.length>6) return;
    let last=-24;
    list.forEach(({item,x,y},i)=>{
      const target=Math.min(286-(list.length-1-i)*47, Math.max(last+47,155+y*130));
      last=target;
      const line=document.createElementNS(ns,'polyline');
      line.setAttribute('points',[[270+x*95,155+y*95],[270+x*106,155+y*106],[270+side*119,target],[270+side*127,target]].join(' '));
      lines.append(line);
      item.style.top=target/310*100+'%';
      item.classList.add(side<0?'left':'right');
    });
  }
  plot.classList.add('direct');
  plot.append(lines);
}

function mountChart(chart) {
  const groups=group(filtered,chart.field);
  const max=groups.length;
  const card=document.createElement('article');
  card.id=chart.id;
  card.className=chart.type;
  card.innerHTML='<div class="heading"><div><h2></h2><p></p></div><div class="choice"><select></select><input type="number" min="1" step="1" required hidden><button type="button" class="expand" title="Perbesar grafik" aria-label="Perbesar grafik"><svg viewBox="0 0 24 24"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/></svg></button></div></div><div class="plot"></div>';
  card.querySelector('.expand').onclick=()=>enlarge(card);
  el('charts').append(card);
  const menu=card.querySelector('select'), input=card.querySelector('input');
  const plot=card.querySelector('.plot');
  const title=card.querySelector('h2');
  const caption=card.querySelector('p');
  menu.setAttribute('aria-label','Jumlah kategori · '+chart.title);
  input.setAttribute('aria-label','Jumlah kustom · '+chart.title);
  input.max=max;
  input.title='Masukkan bilangan bulat 1–'+max;
  input.inputMode='numeric';
  const state=limits[chart.id] ??= {mode:String(chart.limit || 'all'),n:chart.limit || max};
  for (const n of [5,10,15,20,25,30,50]) {
    if(n<=max) menu.add(new Option('Top '+n,n));
  }
  menu.add(new Option('Semua','all'));
  menu.add(new Option('Kustom','custom'));
  menu.value=Number(state.mode)>max?'all':state.mode;
  input.hidden=state.mode!=='custom';
  input.value=Math.min(state.n,max);

  function draw() {
    hideTip();
    const data=series(groups,chart,state.mode==='all'?max:state.n);
    const n=data.length;
    title.textContent=chart.title;
    const periods=unique(filtered,'period').length;
    caption.textContent=({
      kecamatan:'Jumlah catatan SD dalam '+periods+' semester',
      kelurahan:'Jumlah catatan SD dalam '+periods+' semester',
      status:'Akumulasi data menurut status',
      waktu:'Jumlah data tiap semester',
      peta:number(n)+' sekolah di '+unique(data.flatMap(d=>d.records),'district').length+' kecamatan',
      pStatus:'Porsi data menurut status sekolah',
      pWaktu:'Porsi data tiap semester',
      pKecamatan:'Porsi di antara '+n+' kecamatan teratas',
      pKelurahan:'Porsi di antara '+n+' kelurahan teratas'
    })[chart.id];
    if(chart.type==='map') {
      mapView?.destroy();
      mapView=createMap(plot,data);
      return;
    }
    plot.replaceChildren();
    plot.scrollTop=0;
    const range=chart.id==='waktu'?group(rows,'period'):data;
    const min=Math.min(...range.map(d=>d.count)), upper=Math.max(...range.map(d=>d.count));
    const scale=d=>upper===min?1:(d.count-min)/(upper-min);
    ({bar:bars,tree:treemap,pie:pieChart})[chart.type](plot,data,chart,scale);
  }
  menu.onchange=()=>{
    state.mode=menu.value;
    input.hidden=menu.value!=='custom';
    if(input.hidden) state.n=Number(menu.value)||max;
    else {
      input.value=state.n=Math.min(state.n,max);
      input.focus();
      input.select();
    }
    draw();
  };
  input.oninput=()=>{
    input.setCustomValidity('');
    if(!input.validity.valid) {
      input.setCustomValidity(input.title);
      input.reportValidity();
      return;
    }
    state.n=input.valueAsNumber;
    draw();
  };
  input.onblur=()=>{
    if(!input.validity.valid) input.value=Math.min(state.n,max);
    input.setCustomValidity('');
  };
  draw();
}
