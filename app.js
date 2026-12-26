const el = id => document.getElementById(id);
const controls = {year:el('year'),district:el('district'),village:el('village'),status:el('statusFilter'),period:el('period')};
const labels = {year:'tahun ajaran',district:'kecamatan',village:'kelurahan',status:'status',period:'semester'};
const limits = {};
let pie = false, filtered = [], mapView;
const rows = typeof sumber === 'undefined' ? [] : sumber.rows;

function options(field, data) {
  const select = controls[field];
  const previous = select.value;
  select.replaceChildren(new Option('Semua '+labels[field], ''));
  for (const value of unique(data, field)) {
    select.add(new Option(titleCase(value), value));
  }
  if ([...select.options].some(o=>o.value === previous)) select.value = previous;
}

function selectGroup(field, value) {
  controls[field].value = controls[field].value === value ? '' : value;
  refresh();
}

const detail=el('detail');
function enlarge(card) {
  if(detail.open) { detail.close(); return; }
  const placeholder=document.createElement('div');
  placeholder.id='space';
  placeholder.style.height=card.offsetHeight+'px';
  placeholder.style.gridArea=getComputedStyle(card).gridArea;
  card.replaceWith(placeholder);
  detail.append(card,el('tip'));
  const button=card.querySelector('.expand');
  button.title='Kembali ke dashboard';
  button.setAttribute('aria-label',button.title);
  detail.onclose=()=>{
    hideTip();
    document.body.append(el('tip'));
    if(placeholder.isConnected) {
      placeholder.replaceWith(card);
      button.title='Perbesar grafik';
      button.setAttribute('aria-label',button.title);
      button.focus({preventScroll:true});
    } else card.remove();
  };
  detail.showModal();
  button.focus();
}

function refresh() {
  if(detail.open) detail.close();
  hideTip();
  options('village', rows.filter(r => !controls.district.value || r.district===controls.district.value));
  options('period', rows.filter(r => !controls.year.value || r.year===controls.year.value));
  const filters = Object.fromEntries(Object.entries(controls).map(([key,s]) => [key,s.value]));
  filtered = filterRows(rows,filters,el('search').value);
  el('chips').replaceChildren();
  if (el('search').value.trim()) {
    const chip=document.createElement('button');
    chip.textContent='Pencarian · '+el('search').value.trim()+' ×';
    chip.onclick=()=>{el('search').value='';refresh();};
    el('chips').append(chip);
  }
  for (const [key,value] of Object.entries(filters)) {
    if (!value || key === 'year') continue;
    const chip = document.createElement('button');
    chip.textContent = titleCase(labels[key])+' · '+titleCase(value)+' ×';
    chip.onclick = () => selectGroup(key,value);
    el('chips').append(chip);
  }
  const badge=el('badge');
  const count=[controls.district,controls.village,controls.status,controls.period].filter(s=>s.value).length;
  badge.hidden=!count;
  badge.textContent=count;
  const periods = unique(filtered,'period');
  const years = unique(filtered,'year');
  el('range').textContent = periods.length===1 ? periods[0] : years.length ?
    'Tahun ajaran '+(years.length===1 ? years[0] : years[0]+' – '+years.at(-1))+'   ·   '+periods.length+' semester' : 'Tidak ada catatan';
  const symbols=pie ? ['school','village','district'] : ['school','notes','district','village'];
  document.querySelector('.kpis').replaceChildren(...indicators(filtered,pie).map(([value,label],i) => {
    const card = document.createElement('div');
    card.innerHTML='<svg aria-hidden="true" viewBox="0 0 116 84"><use href="#art-'+symbols[i]+'"/></svg>';
    const strong = document.createElement('strong');
    strong.textContent = value;
    const caption=document.createElement('span');
    caption.textContent=label;
    card.append(caption,strong);
    return card;
  }));

  el('jumlah').setAttribute('aria-pressed',!pie);
  el('persentase').setAttribute('aria-pressed',pie);
  el('message').hidden = !!filtered.length;
  el('message').textContent = 'Tidak ada data yang cocok. Ubah pencarian atau pilih Reset.';
  mapView?.destroy();
  mapView = null;
  el('charts').replaceChildren();
  el('charts').className = pie ? 'pies' : 'counts';
  if (filtered.length) {
    for (const chart of charts.filter(c => (c.type==='pie') === pie)) mountChart(chart);
  }
}

function init() {
  if (!rows.length) throw Error('Data belum tersedia');
  for (const [field,s] of Object.entries(controls)) {
    options(field,rows);
    s.onchange = refresh;
  }
  const years = unique(rows,'year');
  el('source').textContent += ' · '+years[0]+' – '+years.at(-1);
  el('toggle').onclick = () => {
    el('filters').hidden = !el('filters').hidden;
    el('toggle').setAttribute('aria-expanded', !el('filters').hidden);
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !e.target.matches('input,select')) {
      e.preventDefault();
      el('search').focus();
      el('search').select();
    }
  });
  el('help').onclick = () => el('guide').showModal();
  el('search').oninput = refresh;
  el('reset').onclick = () => {
    Object.values(controls).forEach(select => select.value='');
    el('search').value = '';
    selectedLayer='local';
    for (const key in limits) delete limits[key];
    refresh();
  };
  el('jumlah').onclick = el('home').onclick = () => { pie=false; refresh(); };
  const links=document.querySelectorAll('.nav a');
  function highlight(active) {
    for(const link of links) {
      if(link===active) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll',()=>{if(scrollY<100) highlight(el('home'));},{passive:true});
  el('persentase').onclick = () => { pie=true; refresh(); };
  for(const link of document.querySelectorAll('[data-target]')) {
    link.onclick = event => {
      event.preventDefault();
      let target=link.dataset.target;
      if(pie && target==='peta') {pie=false;refresh();}
      else if(pie) target=target==='kecamatan'?'pKecamatan':'pStatus';
      highlight(link);
      const card=el(target)||el('message');
      card.scrollIntoView({block:'start'});
      (card.querySelector('.surface')||card.querySelector('select'))?.focus({preventScroll:true});
    };
  }
  refresh();
}
try { init(); }
catch (e) {
  el('message').hidden = false;
  el('message').textContent = 'Dashboard gagal dimuat. Pastikan seluruh berkas EduBandung berada di folder yang sama.';
  console.error(e);
}
