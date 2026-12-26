let selectedLayer='local';

function createMap(plot, data) {
  plot.className='plot map-layout';
  plot.innerHTML=`
    <div class="mapbox">
    <div class="surface" tabindex="0" role="region" aria-label="Peta sekolah. Tombol panah untuk menggeser, plus atau minus untuk memperbesar atau memperkecil.">
      <div class="tiles"></div><canvas></canvas><div class="points"></div>
    </div>
    <div class="zoom">
      <button aria-label="Perbesar">+</button><button aria-label="Perkecil">−</button>
      <button aria-label="Pusatkan kembali" title="Pusatkan kembali"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m10 7h-3m-7 10v-3M2 12h3"/></svg></button>
    </div>
    <label class="layers"><svg viewBox="0 0 24 24"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg><select aria-label="Lapisan peta"><option value="local">Wilayah</option><option value="road">Jalan</option></select></label>
    <button class="list-toggle" aria-controls="directory"><svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/></svg>Daftar sekolah</button>
    <span class="scale"></span>
    <div class="credit"><span hidden>© OpenStreetMap · © CARTO · </span><a href="https://github.com/tryfatur/geojson-bandung" target="_blank" rel="noopener">Batas Kota Bandung</a></div>
    <div class="popup" hidden><button aria-label="Tutup rincian">×</button><div></div></div>
    </div>
    <section class="directory" id="directory" aria-label="Daftar sekolah pada peta" hidden>
      <div class="directory-head"><strong>Daftar sekolah</strong><select aria-label="Urutkan sekolah"><option value="name">Nama A–Z</option><option value="count">Terbanyak</option></select><button class="list-close" aria-label="Tutup daftar">×</button></div>
      <div class="schools"></div>
    </section>`;
  const find=s=>plot.querySelector(s);
  const surface=find('.surface'), canvas=find('canvas'), ctx=canvas.getContext('2d');
  const tiles=find('.tiles'), layer=find('select'), popup=find('.popup'), markers=find('.points');
  const project=(lon,lat)=>[(lon+180)/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2];
  const border=bandung.map(([lon,lat])=>project(lon,lat));
  const points=locations(data);
  const names=group(rows,'district').map(d=>({
    text:titleCase(d.label),
    pos:project(total(d.records,'lon')/d.records.length,total(d.records,'lat')/d.records.length)
  }));
  let width,height,center,zoom,drag,frame,failed=false;
  const screen=([x,y])=>[(x-center[0])*256*2**zoom+width/2,(y-center[1])*256*2**zoom+height/2];
  const directory=find('.schools');
  function showList(open) {
    find('.directory').hidden=!open;
    find('.mapbox').inert=open;
    (open ? find('.list-close') : find('.list-toggle')).focus({preventScroll:true});
  }
  find('.list-toggle').onclick=()=>showList(true);
  find('.list-close').onclick=()=>showList(false);
  let active;
  const close=()=>{
    popup.hidden=true;
    active?.classList.remove('selected');
    active=null;
  };
  find('.popup button').onclick=close;

  function details(p,school) {
    close();
    active=p.btn;
    active.classList.add('selected');
    const content=find('.popup div');
    content.replaceChildren();
    const nearby=school ? [p] : points.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<9);
    if (nearby.length>1) content.append('Titik berdekatan · Perbesar untuk memisahkan');
    const targets=school ? points.filter(q=>q.schools.some(d=>d.label===school)) : [p,...nearby.filter(q=>q!==p)];
    for (const q of targets) {
      for (const d of q.schools) {
        if(school && d.label!==school) continue;
        const r=d.records[0];
        const name=document.createElement('strong');
        name.textContent=d.label;
        const info=document.createElement('div');
        info.textContent='NPSN '+r.id+' · '+titleCase(r.status)+' · '+d.count+' semester\n'+
          titleCase(r.village)+', '+titleCase(r.district)+'\n'+q.lat.toFixed(6)+', '+q.lon.toFixed(6);
        const focus=document.createElement('button');
        focus.className='school-filter';
        focus.textContent='Filter sekolah ini';
        focus.onclick=()=>{
          el('search').value=r.id;
          refresh();
        };
        content.append(name,info,focus);
      }
    }
    popup.hidden=false;
    popup.scrollTop=0;
    popup.style.left=Math.max(5,Math.min(p.x-110,width-popup.offsetWidth-5))+'px';
    const top=p.y+popup.offsetHeight+15<height ? p.y+10 : p.y-popup.offsetHeight-10;
    popup.style.top=Math.max(5,Math.min(top,height-popup.offsetHeight-5))+'px';
    if(school) find('.popup button').focus({preventScroll:true});
  }
  for (const p of points) {
    p.pos=project(p.lon,p.lat);
    const btn=document.createElement('button');
    btn.className='point';
    btn.tabIndex=-1;
    btn.title=p.schools.map(s=>s.label).join(' · ');
    btn.setAttribute('aria-label',btn.title);
    btn.style.background=sumber.colors.nama_sekolah[p.schools[0].label];
    btn.onclick=()=>details(p);
    markers.append(btn);
    p.btn=btn;
  }

  function listSchools() {
    const items=[...data];
    if(find('.directory select').value==='name') items.sort((a,b)=>a.label.localeCompare(b.label,'id'));
    const fragment=document.createDocumentFragment();
    const byName=new Map(points.flatMap(p=>p.schools.map(s=>[s.label,p])));
    for (const d of items) {
      const p=byName.get(d.label);
      if(!p) continue;
      const button=document.createElement('button');
      const dot=document.createElement('i');
      dot.style.background=sumber.colors.nama_sekolah[d.label];
      const name=document.createElement('strong');
      name.textContent=d.label.replace(/ KOTA BANDUNG$/,'');
      const meta=document.createElement('span');
      meta.textContent=titleCase(d.records[0].district)+' · '+titleCase(d.records[0].status)+' · '+d.count+' semester';
      button.append(dot,name,meta);
      button.onclick=()=>{
        showList(false);
        center=p.pos;
        zoom=Math.max(zoom,15);
        render();
        details(p,d.label);
        if(innerWidth<760 && !detail.open) surface.scrollIntoView({block:'center'});
      };
      fragment.append(button);
    }
    directory.replaceChildren(fragment);
    directory.scrollTop=0;
  }
  listSchools();
  find('.directory select').onchange=listSchools;

  function drawTiles() {
    if (layer.value==='local') {tiles.replaceChildren();return;}
    const z=Math.floor(zoom), n=2**z, side=256*2**(zoom-z);
    const firstX=Math.floor(center[0]*n-width/2/side);
    const firstY=Math.floor(center[1]*n-height/2/side);
    const stale=new Set(tiles.children);
    for(let i=firstX;i<=firstX+Math.ceil(width/side);i++) {
      for(let j=firstY;j<=firstY+Math.ceil(height/side);j++) {
        const key='t'+z+'-'+i+'-'+j;
        let tile=tiles.querySelector('.'+key);
        if(!tile) {
          tile=new Image();
          tile.className=key;
          tile.alt='';
          tile.onerror=()=>{
            if(!tile.isConnected || failed) return;
            failed=true;
            selectedLayer=layer.value='local';
            find('.credit span').textContent='Jalan tidak tersedia · ';
            render();
          };
          tile.src='https://basemaps.cartocdn.com/light_all/'+z+'/'+i+'/'+j+'.png';
          tiles.append(tile);
        }
        stale.delete(tile);
        const [x,y]=screen([i/n,j/n]);
        tile.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(side+.5)+'px;height:'+(side+.5)+'px';
      }
    }
    for(const tile of stale) tile.remove();
  }

  function render() {
    close();
    drawTiles();
    ctx.clearRect(0,0,width,height);
    if(layer.value==='local') {
      const span=width*360/(256*2**zoom);
      const step=[.0001,.0002,.0005,.001,.002,.005,.01,.02,.05,.1,.2,.5,1].find(t=>t>=span*100/width);
      const lon=center[0]*360-180;
      const lat=Math.atan(Math.sinh(Math.PI*(1-2*center[1])))*180/Math.PI;
      ctx.beginPath();
      ctx.fillStyle='#807467';
      ctx.font='10px Segoe UI, sans-serif';
      ctx.textAlign='center';
      for(let i=-10;i<=10;i++) {
        const a=(Math.round(lon/step)+i)*step,b=(Math.round(lat/step)+i)*step;
        const [x,y]=screen(project(a,b));
        ctx.moveTo(x,0);ctx.lineTo(x,height);
        ctx.moveTo(0,y);ctx.lineTo(width,y);
        if(x>70 && x<width-110) ctx.fillText(+a.toFixed(4)+'° BT',x,15);
        if(y>116 && y<height-40) ctx.fillText(+Math.abs(b).toFixed(4)+'° LS',29,y-4);
      }
      ctx.strokeStyle='#e2dbce';
      ctx.lineWidth=.8;
      ctx.stroke();
    }
    ctx.beginPath();
    for(const p of border) ctx.lineTo(...screen(p));
    ctx.closePath();
    ctx.fillStyle=layer.value==='local'?'#fffdf7db':'#ffffff12';
    ctx.fill();
    ctx.strokeStyle='#bfa68f';
    ctx.lineWidth=1.2;
    ctx.stroke();
    for(const p of points) {
      [p.x,p.y]=screen(p.pos);
      p.btn.hidden=p.x<0 || p.x>width || p.y<0 || p.y>height;
      p.btn.style.transform='translate('+p.x+'px,'+p.y+'px)';
    }
    if(layer.value==='local') {
      ctx.fillStyle='#7e6550';
      ctx.textAlign='center';
      ctx.font='600 11px Segoe UI, sans-serif';
      const used=[];
      for(const name of names) {
        const [x,y]=screen(name.pos);
        const radius=ctx.measureText(name.text).width/2+5;
        if(x<radius || x>width-radius || y<12 || y>height-12 ||
          points.some(p=>Math.abs(p.x-x)<radius && Math.abs(p.y-y+4)<11) ||
          used.some(([u,v])=>Math.abs(x-u)<100 && Math.abs(y-v)<28)) continue;
        ctx.fillText(name.text,x,y);
        used.push([x,y]);
      }
    }
    const meters=40075016.686/(256*2**zoom*Math.cosh(Math.PI*(1-2*center[1])));
    const length=[10000,5000,2000,1000,500,200,100,50,20,10,5,2,1].find(n=>n<=meters*80);
    const scale=find('.scale');
    scale.style.width=length/meters+'px';
    scale.textContent=length>=1000?length/1000+' km':length+' m';
  }
  function fit() {
    width=surface.clientWidth;
    height=surface.clientHeight;
    const ratio=window.devicePixelRatio||1;
    canvas.width=width*ratio;
    canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const coords=points.length?points.map(p=>p.pos):border;
    const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    center=[(left+right)/2,(top+bottom)/2];
    zoom=Math.min(16,Math.log2(Math.min((width-64)/(right-left),(height-62)/(bottom-top))/256));
    render();
  }
  function change(step,x=width/2,y=height/2) {
    const next=Math.max(9,Math.min(19,zoom+step));
    const delta=(2**-zoom-2**-next)/256;
    center=[center[0]+(x-width/2)*delta,center[1]+(y-height/2)*delta];
    zoom=next;
    render();
  }
  const [plus,minus,home]=plot.querySelectorAll('.zoom button');
  plus.onclick=()=>change(1);
  minus.onclick=()=>change(-1);
  home.onclick=fit;
  layer.value=selectedLayer;
  layer.onchange=()=>{
    selectedLayer=layer.value;
    failed=false;
    find('.credit span').hidden=layer.value==='local';
    find('.credit span').innerHTML='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://carto.com/attributions" target="_blank" rel="noopener">© CARTO</a> · ';
    render();
  };
  surface.onwheel=e=>{
    if(!surface.matches(':focus-within') && !e.ctrlKey) return;
    e.preventDefault();
    const rect=surface.getBoundingClientRect();
    change(-Math.sign(e.deltaY)*.5,e.clientX-rect.left,e.clientY-rect.top);
  };
  surface.onkeydown=e=>{

    if(e.key==='+' || e.key==='=') change(1);
    if(e.key==='-') change(-1);
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(dir) {
      e.preventDefault();
      center=center.map((v,i)=>v+dir[i]*64/(256*2**zoom));
      render();
    }
  };
  surface.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary) return;
    close();
    drag={x:e.clientX,y:e.clientY,center};
  };
  surface.onpointermove=e=>{
    if(!drag || !e.isPrimary) return;
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    if(!surface.hasPointerCapture(e.pointerId) && Math.hypot(dx,dy)<4) return;
    surface.setPointerCapture(e.pointerId);
    center=[drag.center[0]+dx/(256*2**zoom),drag.center[1]+dy/(256*2**zoom)];
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(render);
  };
  surface.onpointerup=surface.onpointercancel=surface.onpointerleave=()=>drag=null;
  plot.onkeydown=e=>{
    if(e.key!=='Escape' || (popup.hidden && find('.directory').hidden)) return;
    e.preventDefault();
    if(!find('.directory').hidden) showList(false);
    else {close();surface.focus({preventScroll:true});}
  };
  const observer=new ResizeObserver(fit);
  observer.observe(surface);
  fit();
  if (selectedLayer==='road') layer.onchange();
  return {destroy(){observer.disconnect();cancelAnimationFrame(frame);}};
}
