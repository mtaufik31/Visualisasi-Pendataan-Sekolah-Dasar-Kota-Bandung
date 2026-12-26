const charts = [
  {id:'peta', type:'map', field:'name', title:'Sebaran sekolah'},
  {id:'kecamatan', type:'bar', field:'district', title:'Peringkat kecamatan', limit:30},
  {id:'kelurahan', type:'bar', field:'village', title:'Peringkat kelurahan', limit:20},
  {id:'status', type:'tree', field:'status', title:'Status sekolah'},
  {id:'waktu', type:'tree', field:'period', title:'Catatan per semester'},
  {id:'pStatus', type:'pie', field:'status', title:'Negeri dan swasta', decimals:2},
  {id:'pWaktu', type:'pie', field:'period', title:'Komposisi per semester', decimals:3},
  {id:'pKecamatan', type:'pie', field:'district', title:'Komposisi kecamatan', decimals:1, limit:10},
  {id:'pKelurahan', type:'pie', field:'village', title:'Komposisi kelurahan', decimals:1, limit:10}
];
const palette = ['#f4d166','#f8bb5a','#f7a648','#f49135','#f17b23','#e7681d','#da5821','#c84b22','#b34223','#9e3a26'];
const unique = (rows, field) => [...new Set(rows.map(row => row[field]))].sort();
const number = n => n.toLocaleString('id-ID');
const percent = (fraction, digits=1) => fraction.toLocaleString('id-ID', {
  style:'percent', minimumFractionDigits:digits, maximumFractionDigits:digits
});
const total = (rows, key='count') => rows.reduce((sum,r) => sum+r[key], 0);

function filterRows(rows, filters, query) {
  const entries = Object.entries(filters).filter(([,v]) => v);
  const term = query.trim().toUpperCase();
  return rows.filter(r => entries.every(([key,v]) => r[key] === v) &&
    (!term || r.name.toUpperCase().includes(term) || r.id.includes(term)));
}

function group(rows, field) {
  const groups = new Map();
  for (const r of rows) {
    const label = r[field];
    const key = field === 'village' ? r.vk : field === 'district' ? r.dk : label;
    if (!groups.has(label)) groups.set(label, {label,key,count:0,weight:0,records:[]});
    const g = groups.get(label);
    g.count += r.count;
    g.weight += r.weight;
    g.records.push(r);
  }
  return [...groups.values()];
}

function series(groups, chart, limit) {
  const pie = chart.type === 'pie';
  const measure = pie ? 'weight' : 'count';
  // Tableau memilih Top kelurahan menurut nama, kemudian mengurutkan baris seri menurut kode BPS.
  const tie = chart.id === 'kelurahan' ? 'label' : 'key';
  const data = [...groups].sort((a,b) => b[measure]-a[measure] || a[tie].localeCompare(b[tie]))
    .slice(0, limit || groups.length);
  if (chart.type === 'bar') data.sort((a,b) => b.count-a.count || b.key.localeCompare(a.key));
  if (pie) data.sort((a,b) => a.key.localeCompare(b.key));
  const sum = total(data, measure);
  return data.map(d => ({...d, share:d[measure]/sum}));
}

function locations(data) {
  const points = new Map();
  // nama_kelurahan juga ada di Marks Tableau. Dua sekolah memiliki dua kelurahan.
  const marks=data.flatMap(d=>group(d.records,'village').map(g=>({...g,label:d.label})));
  for (const d of marks) {
    const rows = d.records.filter(r => Number.isFinite(r.lat) && Math.abs(r.lat)<=90 &&
      Number.isFinite(r.lon) && Math.abs(r.lon)<=180);
    if (!rows.length) continue;
    const lat = total(rows,'lat')/rows.length;
    const lon = total(rows,'lon')/rows.length;
    const key = lat.toFixed(8)+','+lon.toFixed(8);
    if (!points.has(key)) points.set(key,{lat,lon,schools:[]});
    points.get(key).schools.push(d);
  }
  return [...points.values()];
}

function indicators(rows, pie) {
  const districts = group(rows,'district').sort((a,b) => b.count-a.count || a.key.localeCompare(b.key));
  if (!pie) return [
    [number(unique(rows,'id').length),'Sekolah unik'],
    [number(total(rows)),'Total catatan'],
    [number(districts.length),'Kecamatan'],
    [number(unique(rows,'vk').length),'Kelurahan']
  ];
  const sum = total(rows);
  const byStatus = group(rows,'status');
  const leaders = districts.filter(d => d.count === districts[0].count);
  return [
    ...['NEGERI','SWASTA'].map(key => [sum ? percent((byStatus.find(g=>g.label===key)?.count||0)/sum) : '—',
      'Data SD '+(key==='NEGERI'?'negeri':'swasta')]),
    [sum ? percent(leaders[0].count/sum) : '—', !sum ? 'Kecamatan tertinggi' :
      (leaders.length>1 ? leaders.length+' kecamatan tertinggi' : 'Kec. '+titleCase(leaders[0].label)+' (tertinggi)')]
  ];
}
function titleCase(s) {
  return s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
}
