let D={products:[],banners:[]},F={};
const get=k=>JSON.parse(localStorage.getItem(k)||'[]');
const P=id=>D.products.find(p=>p.id==id);
const pics=p=>String(p.foto||'').split('\n').filter(Boolean);
const img=(u,c='')=>`<img src="${esc(u||'assets/mark.png')}" class="${u?c:'none'}" alt="">`;
const yes=v=>String(v).toLowerCase()=='ya';
const tag=p=>p.status!='Ready'?`<span class="tag sold">${p.status=='Sold'?'Sold Out':'Reserved'}</span>`:yes(p.best)?'<span class="tag best">Best Seller</span>':yes(p.baru)?'<span class="tag">New Arrival</span>':'';
const card=p=>`<div class="col-6 col-lg-3"><a class="card-p" href="#/p/${esc(p.id)}"><div class="ph">${img(pics(p)[0])}${tag(p)}</div><div class="muted mt-2">${esc(p.brand)}, size ${esc(p.ukuran)}</div><div>${esc(p.nama)}</div><b>${rp(p.harga)}</b>${+p.harga_coret>+p.harga?` <s class="muted">${rp(p.harga_coret)}</s>`:''}</a></div>`;
const grid=(l,e='Belum ada produk. Coba ubah filter atau cek lagi nanti.')=>`<div class="row g-3">${l.map(card).join('')||`<p>${e}</p>`}</div>`;
function toggle(k,id,only){let a=get(k);a.includes(id)?(only||(a=a.filter(x=>x!=id))):a.push(id);localStorage.setItem(k,JSON.stringify(a));count()}
function count(){$('#nw').textContent=get('wish').length||'';$('#nc').textContent=get('cart').length||''}
const sel=(k,label)=>`<select class="form-select" onchange="F.${k}=this.value;list()"><option value="">${label}</option>${[...new Set(D.products.map(p=>String(p[k])))].sort().map(v=>`<option ${F[k]==v?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
function list(){
 $('#list').innerHTML=grid(D.products.filter(p=>['brand','kategori','ukuran','kondisi'].every(k=>!F[k]||p[k]==F[k])&&(!F.max||+p.harga<=F.max)&&(p.nama+' '+p.brand).toLowerCase().includes(F.q||'')&&(!F.sale||+p.harga_coret>+p.harga)&&(!F.baru||yes(p.baru))));
}
const page=h=>`<div class="container py-5 view">${h}</div>`;
const go=(k,v)=>{F=k?{[k]:v}:{};location.hash=='#/shop'?render():location.hash='#/shop'};
const link=(t,k,v)=>`<a href="#/shop" data-k="${k}" data-v="${esc(v)}" onclick="event.preventDefault();go(this.dataset.k,this.dataset.v)">${esc(t)}</a>`;
const uniq=k=>[...new Set(D.products.map(p=>p[k]))];
function home(){
 let b=D.banners.filter(b=>yes(b.aktif));
 if(!b.length)b=[{judul:'Curated Style. Timeless Wear.',teks:'Preloved branded pilihan, satu barang untuk satu pemilik.'},{judul:'Drop terbaru sudah masuk',teks:'Polo, jaket, dan sweater yang dicek satu per satu.'}];
 const sec=(t,l)=>l.length?`<h2 class="mt-5 mb-3">${t}</h2>${grid(l.slice(0,8))}`:'';
 const rev=[...D.products].reverse();
 return `<div id="slide" class="carousel slide" data-bs-ride="carousel"><div class="carousel-inner">${b.map((x,i)=>`<div class="carousel-item ${i?'':'active'}"><div class="hero h${i%3}" ${x.foto?`style="background-image:linear-gradient(90deg,#000b,#0002),url('${esc(pics(x)[0])}')"`:''}><div><h1>${esc(x.judul)}</h1><p>${esc(x.teks)}</p><a class="btn btn-light" href="#/shop">Belanja sekarang</a></div></div></div>`).join('')}</div>${['prev','next'].map(d=>`<button class="carousel-control-${d}" data-bs-target="#slide" data-bs-slide="${d}" aria-label="${d}"><span class="carousel-control-${d}-icon"></span></button>`).join('')}</div>
 <div class="brands">${(D.brands||[]).map(x=>`<a href="#/shop" data-v="${esc(x.nama)}" onclick="event.preventDefault();go('brand',this.dataset.v)">${x.logo?`<img src="${esc(x.logo)}" alt="${esc(x.nama)}">`:esc(x.nama)}</a>`).join('')}</div>`
 +page(`<div class="row g-3">${uniq('kategori').slice(0,4).map(k=>`<div class="col-6 col-md-3 tile">${link(k,'kategori',k)}</div>`).join('')}</div>${sec('New arrival',rev.filter(p=>yes(p.baru)))}
 <div class="promo my-5"><h2>Satu barang, satu kesempatan</h2><p>Setiap item preloved hanya tersedia satu. Simpan di wishlist atau langsung checkout.</p><a class="btn btn-light" href="#/shop">Lihat katalog</a></div>${sec('Best seller',rev.filter(p=>yes(p.best)))}${sec('Harga spesial',rev.filter(p=>+p.harga_coret>+p.harga))}
 <div class="row g-3 mt-5 text-center">${['Kondisi dijelaskan apa adanya','Foto asli setiap barang','Order mudah lewat WhatsApp'].map(t=>`<div class="col-md-4"><div class="border p-4 fw-bold">${t}</div></div>`).join('')}</div>`);
}
function chrome(){
 const s=D.settings||{};for(const [k,c] of [['wa','WA'],['email','EMAIL'],['instagram','INSTAGRAM']])if(s[k])CONFIG[c]=String(s[k]);
 $('#promo').textContent=s.promo||'Curated Style. Timeless Wear.';
 $('#menu').innerHTML='<a href="#/">Home</a>'+link('Semua produk','','')+link('New arrival','baru','ya')+uniq('kategori').map(k=>link(k,'kategori',k)).join('')+link('Sale','sale','1');
 $('#fb').innerHTML=(D.brands||[]).map(b=>link(b.nama,'brand',b.nama)).join('');
}
function render(){
 const [,r='',id]=location.hash.split('/');let h='';
 if(!r)h=home();
 else if(r=='shop')h=page(`<h2>Katalog</h2><div class="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-2 my-3"><div><input class="form-control" placeholder="Cari" oninput="F.q=this.value.toLowerCase();list()"></div><div>${sel('brand','Semua brand')}</div><div>${sel('kategori','Semua kategori')}</div><div>${sel('ukuran','Semua ukuran')}</div><div>${sel('kondisi','Semua kondisi')}</div><div><input type="number" class="form-control" placeholder="Harga maks." oninput="F.max=+this.value;list()"></div></div><div id="list"></div>`);
 else if(r=='p'&&P(id)){const p=P(id),f=pics(p);
  h=page(`<div class="row g-5"><div class="col-md-6"><div class="ph">${img(f[0]).replace('<img','<img id="main"')}${tag(p)}</div><div class="thumbs d-flex gap-2 mt-2 overflow-auto">${f.map(u=>`<img src="${esc(u)}" alt="Foto produk" onclick="$('#main').src=this.src">`).join('')}</div></div><div class="col-md-6"><p class="muted">${esc(p.brand)}, ${esc(p.kategori)}</p><h2>${esc(p.nama)}</h2><h3>${rp(p.harga)}</h3><p>Ukuran: <b>${esc(p.ukuran)}</b><br>Kondisi: <b>${esc(p.kondisi)}</b></p><p style="white-space:pre-line">${esc(p.deskripsi)}</p><button class="btn btn-dark me-2" ${p.status!='Ready'?'disabled':''} onclick="toggle('cart',P('${esc(p.id)}').id,1);location.hash='#/cart'">${p.status=='Ready'?'Masukkan keranjang':'Tidak tersedia'}</button><button class="btn btn-outline-dark" onclick="toggle('wish',P('${esc(p.id)}').id);this.textContent=get('wish').includes(P('${esc(p.id)}').id)?'Tersimpan':'Simpan ke wishlist'">${get('wish').includes(p.id)?'Tersimpan':'Simpan ke wishlist'}</button></div></div>`)}
 else if(r=='wishlist')h=page(`<h2 class="mb-4">Wishlist</h2>${grid(get('wish').map(P).filter(Boolean),'Wishlist masih kosong. Simpan produk dari halaman detailnya.')}`);
 else if(r=='cart'){const c=get('cart').map(P).filter(p=>p&&p.status=='Ready');
  h=page(`<h2>Keranjang</h2>${c.map(p=>`<div class="d-flex justify-content-between border-bottom py-3"><span>${esc(p.brand)} ${esc(p.nama)} (${esc(p.ukuran)})<br><button class="btn btn-link text-dark p-0" onclick="toggle('cart',P('${esc(p.id)}').id);render()">Hapus</button></span><b>${rp(p.harga)}</b></div>`).join('')}${c.length?`<h3 class="my-3">Total ${rp(c.reduce((s,p)=>s+ +p.harga,0))}</h3><form onsubmit="order(event)" style="max-width:480px"><input name="nama" class="form-control mb-2" placeholder="Nama" required><input name="hp" class="form-control mb-2" placeholder="Nomor WhatsApp" required><textarea name="alamat" class="form-control mb-2" placeholder="Alamat lengkap" required></textarea><button class="btn btn-dark">Checkout via WhatsApp</button></form>`:'<p>Keranjang masih kosong. <a href="#/shop"><u>Lihat katalog</u></a></p>'}`)}
 else if(r=='about')h=page(`<img src="assets/logo.png" alt="varimstuff.co" style="max-width:320px;width:100%"><h2>Curated Style. Timeless Wear.</h2><p class="col-lg-7">VARIMSTUFF mengkurasi pakaian branded secondhand dan preloved. Setiap item dicek, diberi keterangan kondisi apa adanya, dan dijual satuan, sehingga pakaian bagus bisa dipakai lebih lama.</p>`);
 else if(r=='contact')h=page(`<h2>Contact</h2><p>WhatsApp: <a href="https://wa.me/${CONFIG.WA}">+${CONFIG.WA}</a><br>Instagram: <a href="https://instagram.com/${CONFIG.INSTAGRAM}">@${CONFIG.INSTAGRAM}</a><br>Email: <a href="mailto:${CONFIG.EMAIL}">${CONFIG.EMAIL}</a></p>`);
 else h=page('<p>Halaman tidak ditemukan. <a href="#/">Kembali ke beranda</a></p>');
 $('#app').innerHTML=h;if(r=='shop')list();count();scrollTo(0,0);
}
async function order(e){
 e.preventDefault();const c=Object.fromEntries(new FormData(e.target)),ids=get('cart').filter(i=>P(i)?.status=='Ready'),btn=e.target.querySelector('button');
 btn.disabled=true;
 try{
  const o=CONFIG.API_URL?await api('order',{...c,ids}):{id:'DEMO',items:ids.map(i=>P(i).nama).join(', '),total:ids.reduce((s,i)=>s+ +P(i).harga,0)};
  localStorage.setItem('cart','[]');
  location.href=`https://wa.me/${CONFIG.WA}?text=${encodeURIComponent(`Halo VARIMSTUFF, saya mau order ${o.id}\n${o.items}\nTotal: ${rp(o.total)}\nNama: ${c.nama}\nHP: ${c.hp}\nAlamat: ${c.alamat}`)}`;
 }catch(x){alert(x.message);btn.disabled=false}
}
(async()=>{
 try{
  if(CONFIG.API_URL)D=await api('public');
  else D.brands=['Tommy Hilfiger','Fred Perry','Ellesse','Adidas','Lyle & Scott'].map(nama=>({nama}));
  if(!CONFIG.API_URL)D.products=[['Tommy Hilfiger','Polo Navy','Polo','M',225000],['Fred Perry','Twin Tipped Polo','Polo','L',285000],['Ellesse','Track Jacket','Jaket','M',260000],['Lyle & Scott','Crewneck','Sweater','XL',240000]].map((a,i)=>({id:'demo'+i,brand:a[0],nama:a[1],kategori:a[2],ukuran:a[3],harga:a[4],kondisi:'Very Good',status:i==3?'Sold':'Ready',baru:'ya',best:i==1?'ya':'',deskripsi:'Produk contoh.'}));
  chrome();onhashchange=render;render();
 }catch(x){$('#app').innerHTML=page('<p>Katalog gagal dimuat. Periksa koneksi lalu muat ulang halaman.</p>')}
})();
