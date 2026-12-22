const S={products:['nama','brand','kategori','ukuran','kondisi','harga','modal','status','baru','best','deskripsi','foto','harga_coret'],categories:['nama'],brands:['nama','logo'],settings:['wa','email','instagram','promo'],sizes:['nama'],banners:['judul','teks','aktif','foto'],orders:['status','nama','hp','alamat','items','total','modal','tanggal']};
const L={dash:'Statistik',products:'Produk',categories:'Kategori',brands:'Brand',sizes:'Ukuran',banners:'Banner',orders:'Pesanan',settings:'Pengaturan'};
const O={status:['Ready','Reserved','Sold'],kondisi:['Like New','Very Good','Good','Fair'],baru:['ya','tidak'],best:['tidak','ya'],aktif:['ya','tidak']};
let Q='',from='',to='',pw=sessionStorage.pw||'',D,tab='dash',cur;
const call=(a,d={})=>api(a,{pw,...d});
async function load(){D=await call('admin');sessionStorage.pw=pw;show()}
function login(){
 $('#app').innerHTML=CONFIG.API_URL?`<form style="max-width:320px" onsubmit="event.preventDefault();pw=this.p.value;load().catch(x=>alert(x.message))"><input name="p" type="password" class="form-control mb-2" placeholder="Password admin" required><label class="d-block mb-2"><input type="checkbox" onchange="this.form.p.type=this.checked?'text':'password'"> Tampilkan password</label><button class="btn btn-dark">Masuk</button></form>`:'<p>Isi API_URL di config.js terlebih dahulu (lihat README).</p>';
}
const table=(head,rows)=>`<div class="table-responsive"><table class="table align-middle"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.join('')}</table></div>`;
function show(t=tab){
 tab=t;if(t=='settings'&&!show.busy){show.busy=1;nav();edit(D.settings[0]?.id);show.busy=0;return}
 let h=Object.keys(L).map(k=>`<button class="btn btn-sm ${k==t?'btn-dark':'btn-outline-dark'} me-1 mb-1" onclick="show('${k}')">${L[k]}</button>`).join('')+'<hr>';
 if(t=='dash'){
  const done=D.orders.filter(o=>{const d=String(o.tanggal).slice(0,10);return o.status=='Selesai'&&(!from||d>=from)&&(!to||d<=to)}),sum=(a,k)=>a.reduce((s,x)=>s+ +x[k],0),m={};
  done.forEach(o=>(m[String(o.tanggal).slice(0,7)]??=[]).push(o));
  const stat=(n,v)=>`<div class="col-6 col-md-3"><div class="border p-3">${n}<h4>${v}</h4></div></div>`;
  h+=`<div class="d-flex gap-2 mb-3 flex-wrap">${[['from',from],['to',to]].map(([k,v])=>`<label>${k=='from'?'Dari':'Sampai'} <input type="date" class="form-control" value="${v}" onchange="${k}=this.value;show()"></label>`).join('')}</div>`;
  const by={};done.forEach(o=>String(o.ids).split(',').forEach(i=>{const p=D.products.find(p=>p.id==i);if(p)by[p.brand]=(by[p.brand]||0)+1}));
  h+=`<div class="row g-2 mb-3">${stat('Omzet',rp(sum(done,'total')))}${stat('Keuntungan kotor',rp(sum(done,'total')-sum(done,'modal')))}${stat('Order selesai',done.length)}${stat('Stok ready',D.products.filter(p=>p.status=='Ready').length)}</div><h5>Laporan bulanan</h5>`+table(['Bulan','Order','Omzet','Modal','Untung'],Object.entries(m).sort().reverse().map(([k,a])=>`<tr><td>${esc(k)}</td><td>${a.length}</td><td>${rp(sum(a,'total'))}</td><td>${rp(sum(a,'modal'))}</td><td>${rp(sum(a,'total')-sum(a,'modal'))}</td></tr>`))+'<button class="btn btn-outline-dark" onclick="csv()">Unduh CSV penjualan</button><h5 class="mt-4">Brand terlaris</h5>'+Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div>${esc(k)}: ${n}<div style="height:8px;background:#111;width:${n/Math.max(...Object.values(by))*100}%"></div></div>`).join('')+`<p class="mt-3">Pesanan baru: <b>${D.orders.filter(o=>o.status=='Baru').length}</b>. Nilai modal stok belum terjual: <b>${rp(D.products.filter(p=>p.status!='Sold').reduce((s,p)=>s+ +p.modal,0))}</b></p>`;
 }else{
  const cols=S[t].filter(c=>!['foto','deskripsi','alamat'].includes(c)).slice(0,7);
  h+=(t=='orders'?'':`<button class="btn btn-dark mb-3" onclick="edit()">Tambah ${L[t].toLowerCase()}</button>`)+`<input class="form-control mb-2" placeholder="Cari di tabel ini" oninput="const q=this.value.toLowerCase();document.querySelectorAll('tr+tr').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))">`+table([...cols,''],[...D[t]].reverse().map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}<td class="text-nowrap"><button class="btn btn-sm btn-outline-dark" onclick="edit('${esc(r.id)}')">Ubah</button> <button class="btn btn-sm btn-link text-danger" onclick="del('${esc(r.id)}')">Hapus</button>${t=='products'?` <button class="btn btn-sm btn-link text-dark" onclick="dup('${esc(r.id)}')">Duplikat</button>${r.status=='Ready'?`<button class="btn btn-sm btn-dark" onclick="offline('${esc(r.id)}')">Jual offline</button>`:''}`:''}${t=='orders'?` <button class="btn btn-sm btn-link text-dark" onclick="nota('${esc(r.id)}')">Nota</button>${r.hp?`<a class="btn btn-sm btn-success" target="_blank" href="https://wa.me/${esc(String(r.hp).replace(/\D/g,'').replace(/^0/,'62'))}">Chat</a>`:''}`:''}</td></tr>`));
 }
 $('#app').innerHTML=h;
}
function nav(){$('#app').innerHTML=''}
async function dup(id){const {id:_,...p}=D.products.find(r=>r.id==id);try{await call('save',{table:'products',row:{...p,nama:p.nama+' (salinan)',status:'Ready'}});await load()}catch(x){alert(x.message)}}
async function offline(id){const nama=prompt('Nama pembeli');if(nama)try{await call('offline',{id,nama});await load()}catch(x){alert(x.message)}}
function nota(id){const o=D.orders.find(r=>r.id==id),w=open('');w.document.write(`<body style="font-family:sans-serif"><h2>VARIMSTUFF STORE</h2><p>Nota ${esc(o.id)}<br>${esc(String(o.tanggal).slice(0,10))}<br>${esc(o.nama)}<br>${esc(o.alamat)}</p><p>${esc(o.items)}</p><h3>Total ${rp(o.total)}</h3><p>Status: ${esc(o.status)}</p>`);w.document.close();w.print()}
function field(k,v){
 const ref={brand:'brands',kategori:'categories',ukuran:'sizes'}[k];
 let opts=ref?D[ref].map(x=>x.nama):O[k];
 if(tab=='orders'&&k=='status')opts=['Baru','Selesai','Batal'];
 if(opts)return `<select name="${k}" class="form-select">${opts.map(o=>`<option ${o==v?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
 if(['deskripsi','alamat','foto'].includes(k))return `<textarea name="${k}" class="form-control" rows="3">${esc(v)}</textarea>`+(k=='foto'?'<input type="file" accept="image/*" multiple class="form-control mt-1" onchange="upload(this)">':'');
 return `<input name="${k}" class="form-control" value="${esc(v)}" ${['harga','modal','harga_coret'].includes(k)?'type="number" min="0"':''} ${['harga','modal','nama'].includes(k)&&tab!='settings'?'required':''}>`+(k=='logo'?'<input type="file" accept="image/*" class="form-control mt-1" onchange="upload(this)">':'');
}
function edit(id){
 cur=D[tab].find(r=>r.id==id)||{};
 const keys=tab=='orders'?['status']:S[tab];
 $('#app').innerHTML=`<form onsubmit="save(event)" style="max-width:600px">${keys.map(k=>`<label class="d-block mb-2">${k}${field(k,cur[k])}</label>`).join('')}<button class="btn btn-dark">Simpan</button> <button type="button" class="btn btn-link text-dark" onclick="show()">Batal</button></form>`;
 if(tab=='settings')$('#app').insertAdjacentHTML('afterbegin','<h5>Pengaturan toko</h5>'),$('#app').querySelector('[type=button]').onclick=()=>{show('dash')};
}
async function upload(el){
 const btn=el.form.querySelector('button'),box=el.form.foto||el.form.logo;btn.disabled=true;
 try{for(const f of el.files){
  const b=await createImageBitmap(f),s=Math.min(1,1200/Math.max(b.width,b.height)),c=document.createElement('canvas');
  c.width=b.width*s;c.height=b.height*s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);
  const r=await call('upload',{data:c.toDataURL('image/jpeg',.82).split(',')[1]});box.value=box.name=='logo'?r.url:(box.value+'\n'+r.url).trim();
 }}catch(x){alert('Upload gagal: '+x.message)}
 btn.disabled=false;
}
async function save(e){
 e.preventDefault();
 try{await call('save',{table:tab,row:{...cur,...Object.fromEntries([...new FormData(e.target)])}});await load()}catch(x){alert(x.message)}
}
async function del(id){if(confirm('Hapus data ini?'))try{await call('delete',{table:tab,id});await load()}catch(x){alert(x.message)}}
function csv(){
 const k=['id',...S.orders],a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([[k,...D.orders.map(o=>k.map(c=>o[c]))].map(r=>r.map(v=>`"${String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`).join()).join('\n')]));a.download='penjualan.csv';a.click();
}
pw?load().catch(login):login();
