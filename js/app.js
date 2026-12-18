/* BayarKita – logika utama (SPA, vanilla JS, state di localStorage) */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const rp=n=>'Rp'+Number(n).toLocaleString('id-ID');
const wait=(ms=1100)=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Array.from({length:n},()=>Math.floor(Math.random()*10)).join('');
let S=JSON.parse(localStorage.getItem('bayarkita')||'null')||{hist:[],paid:{},dark:false};
const save=()=>localStorage.setItem('bayarkita',JSON.stringify(S));

/* ---------- Util UI ---------- */
function toast(m,t='ok'){const e=document.createElement('div');e.className='toast '+t;e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),3200)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let timer,lastTrx=null;
function openModal(h){$('#sheet').innerHTML=h;$('#modal').hidden=false;$('#sheet').querySelector('button,input')?.focus()}
function closeModal(){clearInterval(timer);$('#modal').hidden=true}
const loading=t=>openModal(`<div class="center"><div class="spin"></div><b>${t}</b></div>`);
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
function setTheme(){document.body.toggleAttribute('data-dark',S.dark);document.documentElement.toggleAttribute('data-dark',S.dark);$('#theme i').className='fa-solid '+(S.dark?'fa-sun':'fa-moon')}
$('#theme').onclick=()=>{S.dark=!S.dark;save();setTheme();if(!$('#v-riwayat').hidden)renderHist()};
$('#faq').onclick=()=>go('faq');$('#prof').onclick=()=>go('profil');

/* ---------- Navigasi ---------- */
const NAV=[['home','Beranda','fa-house'],['tagihan','Tagihan','fa-file-invoice'],['spp','Biaya Kuliah','fa-graduation-cap'],['pulsa','Pulsa & Data','fa-mobile-screen'],['riwayat','Riwayat','fa-clock-rotate-left']];
$('#nav').innerHTML=NAV.map(n=>`<button data-v="${n[0]}"><i class="fa-solid ${n[2]}"></i>${n[1]}</button>`).join('');
function go(v){$$('.view').forEach(e=>e.hidden=e.id!=='v-'+v);$$('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));({home:renderHome,tagihan:renderTagihan,spp:renderSpp,pulsa:renderPulsa,riwayat:renderHist,faq:renderFaq,profil:renderProfil})[v]();scrollTo(0,0)}
document.addEventListener('click',e=>{
  const n=e.target.closest('#nav button');if(n)go(n.dataset.v);
  const q=e.target.closest('[data-go]');if(q){if(q.dataset.cat)cat=q.dataset.cat;go(q.dataset.go)}});

/* ---------- Beranda ---------- */
const QUICK=[['tagihan','pln','Listrik PLN','fa-bolt'],['tagihan','pdam','PDAM','fa-droplet'],['tagihan','internet','Internet','fa-wifi'],['tagihan','seminar','Seminar','fa-ticket'],['spp','','SPP Kuliah','fa-graduation-cap'],['pulsa','','Pulsa & Data','fa-mobile-screen']];
function renderHome(){
  const tot=S.hist.reduce((a,h)=>a+h.total,0);
  $('#v-home').innerHTML=`<section class="hero"><p>${S.user?'Halo, '+esc(S.user.name)+'. Total yang sudah kamu bayar':'Sudah kamu bayar lewat BayarKita'}</p><h2>${rp(tot)}</h2><p>${S.hist.length} transaksi tersimpan</p></section>
  <h3>Mau bayar apa hari ini?</h3><div class="tiles">${QUICK.map(q=>`<button class="tile" data-go="${q[0]}" data-cat="${q[1]}"><i class="fa-solid ${q[3]}"></i>${q[2]}</button>`).join('')}</div>
  <div class="promo"><i class="fa-solid fa-gift"></i> Bayar SPP lewat BayarKita, tanpa antre di loket kampus. Coba NIM 231011402866.</div>`;
  const h=$('#v-home .hero h2');let st=null;const step=ts=>{st=st||ts;const p=Math.min((ts-st)/700,1);h.textContent=rp(Math.round(tot*p));if(p<1)requestAnimationFrame(step)};if(tot)requestAnimationFrame(step);
}

/* ---------- Checkout (dipakai semua fitur) ---------- */
const METHODS=[['va','Virtual Account','fa-building-columns'],['qris','QRIS','fa-qrcode'],['teller','Bayar di Teller / Kasir','fa-store']];
function checkout(o){
  openModal(`<h3 style="margin-top:0">Konfirmasi pembayaran</h3>
  <div class="card" style="margin:0"><b>${o.title}</b><p class="sub" style="margin:0">${o.detail}</p><div class="kv t"><span>Total</span><b>${rp(o.total)}</b></div></div>
  <fieldset><legend>Pilih metode pembayaran</legend>${METHODS.map(m=>`<label class="opt"><input type="radio" name="m" value="${m[0]}"><i class="fa-solid ${m[2]}"></i> ${m[1]}</label>`).join('')}</fieldset>
  <p class="err" id="merr" role="alert"></p>
  <button class="btn full" id="pay">Bayar sekarang</button><button class="btn alt full" onclick="closeModal()">Batal</button>`);
  $('#pay').onclick=async()=>{
    const m=document.querySelector('[name=m]:checked');
    if(!m){$('#merr').textContent='Pilih metode pembayaran dulu.';return}
    loading('Memproses pembayaran...');await wait(1200);instruct(o,m.value)};
}
function instruct(o,m){
  let body='';
  if(m==='va'){const va='8808'+rnd(12);body=`<p>Transfer ke Virtual Account:</p><p class="big center">${va}</p>
    <p class="sub">Bank: BCA, BNI, Mandiri, BRI. Buka m-banking → Transfer → Virtual Account → masukkan nomor di atas lalu konfirmasi ${rp(o.total)}.</p>`;o.ref=va}
  else if(m==='qris'){o.ref='QRIS'+rnd(8);body=`<p class="center">Scan dengan aplikasi e-wallet atau m-banking.</p><div id="qr"></div>
    <p class="center">Berlaku <b id="cd">05:00</b></p>`}
  else{const c='BK-'+rnd(8);body=`<p>Tunjukkan kode ini ke kasir:</p><p class="big center">${c}</p>
    <p class="sub">Lokasi: Kantor Pelayanan Pusat (Jl. Merdeka 1) · Indomaret & Alfamart terdekat · Loket Kampus (Gedung A).</p>`;o.ref=c}
  openModal(`<h3 style="margin-top:0">${METHODS.find(x=>x[0]===m)[1]}</h3>${body}<div class="kv t"><span>Total</span><b>${rp(o.total)}</b></div>
   <button class="btn full" id="done">Simulasikan: saya sudah bayar</button><button class="btn alt full" onclick="closeModal()">Tutup</button>`);
  if(m==='qris'){
    if(window.QRCode)new QRCode($('#qr'),{text:o.ref+'|'+o.total,width:170,height:170});else $('#qr').textContent='[QR '+o.ref+']';
    let s=300;timer=setInterval(()=>{s--;const e=$('#cd');if(e)e.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
      if(s<=0){closeModal();toast('Waktu pembayaran QRIS habis. Coba lagi.','err')}},1000)}
  $('#done').onclick=async()=>{clearInterval(timer);loading('Memverifikasi pembayaran...');await wait(1300);finish(o,m)};
}
function finish(o,m){
  const t={id:'TRX'+Date.now().toString().slice(-9),date:new Date().toLocaleString('id-ID'),kind:o.kind,title:o.title,detail:o.detail,total:o.total,method:METHODS.find(x=>x[0]===m)[1],ref:o.ref};
  S.hist.unshift(t);lastTrx=t;(o.keys||[]).forEach(k=>S.paid[k]=t.id);save();
  openModal(`<div class="center"><div class="okmark"><i class="fa-solid fa-check"></i></div><h3 style="margin:0">Pembayaran berhasil</h3></div>
  <div class="struk" id="struk"><b>BayarKita – Bukti Pembayaran</b>
   <div class="kv"><span>No. Transaksi</span><span>${t.id}</span></div><div class="kv"><span>Waktu</span><span>${t.date}</span></div>
   <div class="kv"><span>Layanan</span><span>${t.title}</span></div><div class="kv"><span>Detail</span><span>${t.detail}</span></div>
   <div class="kv"><span>Metode</span><span>${t.method}</span></div><div class="kv t"><span>Total</span><b>${rp(t.total)}</b></div>
   <p class="sub center" style="margin:6px 0 0">Simulasi, bukan transaksi sungguhan.</p></div>
  <button class="btn full" onclick="printStruk()"><i class="fa-solid fa-print"></i> Cetak struk</button><button class="btn alt full" onclick="pdfStruk(lastTrx)"><i class="fa-solid fa-file-pdf"></i> Unduh PDF</button><button class="btn alt full" onclick="closeModal();go(location.hash.slice(1)||'riwayat')">Selesai</button>`);
  toast('Pembayaran berhasil!');o.after&&o.after();
}

/* ---------- Cetak struk: salin struk ke #print-area lalu print ---------- */
function printStruk(){
  $('#print-area').innerHTML='<div class="struk">'+$('#struk').innerHTML+'</div>';
  print();
}

/* ---------- Tagihan umum ---------- */
let cat='pln';
const CATS={pln:['Listrik PLN','ID Pelanggan (12 digit)',/^\d{8,12}$/,'8–12 digit angka'],pdam:['PDAM','No. Pelanggan (8–12 digit)',/^\d{8,12}$/,'8–12 digit angka'],
 internet:['Internet','No. Pelanggan (8–12 digit)',/^\d{8,12}$/,'8–12 digit angka'],seminar:['Seminar / Event','Kode registrasi',/^[A-Za-z0-9]{8,12}$/,'8–12 huruf/angka']};
function renderTagihan(){
  const c=CATS[cat];
  $('#v-tagihan').innerHTML=`<h2>Bayar Tagihan</h2><p class="sub">Pilih layanan, lalu cek tagihanmu.</p>
  <div class="chips">${Object.entries(CATS).map(([k,v])=>`<button class="chip" data-c="${k}" aria-pressed="${k===cat}">${v[0]}</button>`).join('')}</div>
  <form class="card" id="fT" novalidate><label class="f" for="idp">${c[1]}</label><div class="row"><input id="idp" inputmode="${cat==='seminar'?'text':'numeric'}" maxlength="12" placeholder="${cat==='seminar'?'SEMNAS2026A':'531200100101'}"><button class="btn">Cek tagihan</button></div>
  <p class="err" id="eT" role="alert"></p></form><div id="rT"></div>`;
  $$('#v-tagihan [data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;renderTagihan()});
  const inp=$('#idp');inp.oninput=()=>{const ok=!inp.value||c[2].test(inp.value);inp.classList.toggle('bad',!ok);$('#eT').textContent=ok?'':'Format salah: '+c[3]};
  $('#fT').onsubmit=async e=>{e.preventDefault();const v=inp.value.trim().toUpperCase();
    if(!c[2].test(v)){inp.classList.add('bad');$('#eT').textContent='Format salah: '+c[3];return}
    $('#rT').innerHTML='<div class="card"><div class="spin"></div><p class="center">Mengecek tagihan...</p></div>';await wait();
    const b=billData[cat][v];
    if(!b){$('#rT').innerHTML='';toast('Nomor pelanggan tidak ditemukan.','err');return}
    const key=cat+v,total=b.amount+b.fine,paid=S.paid[key];
    $('#rT').innerHTML=`<div class="card"><b>${b.name}</b> ${paid?'<span class="tag paid">Lunas</span>':'<span class="tag unpaid">Belum bayar</span>'}
     <div class="kv"><span>Alamat / Layanan</span><span>${b.addr}</span></div><div class="kv"><span>Periode</span><span>${b.period}</span></div>
     <div class="kv"><span>Tagihan pokok</span><span>${rp(b.amount)}</span></div><div class="kv"><span>Denda</span><span>${rp(b.fine)}</span></div>
     <div class="kv"><span>Jatuh tempo</span><span>${new Date(b.due).toLocaleDateString('id-ID',{dateStyle:'long'})}</span></div>
     <div class="kv t"><span>Total</span><b>${rp(total)}</b></div>
     ${paid?'<p class="sub">Tagihan ini sudah lunas. Tidak perlu dibayar lagi.</p>':'<button class="btn full" id="bT">Lanjut bayar</button>'}</div>`;
    toast('Tagihan ditemukan','ok');
    if(!paid)$('#bT').onclick=()=>checkout({kind:CATS[cat][0],title:CATS[cat][0]+' – '+b.name,detail:v+' · '+b.period,total,keys:[key],after:renderTagihan});
  };
}

/* ---------- Biaya kuliah / SPP ---------- */
let curNim=null;
const isPaid=(n,it)=>it.status==='paid'||S.paid['spp'+it.kode];
function renderSpp(){
  $('#v-spp').innerHTML=`<h2>Biaya Kuliah / SPP</h2><p class="sub">Masukkan NIM untuk melihat cicilan semester. Contoh: 231011402866</p>
  <form class="card" id="fN" novalidate><label class="f" for="nim">NIM (9–12 digit)</label><div class="row"><input id="nim" inputmode="numeric" maxlength="12" value="${curNim||''}"><button class="btn">Lihat tagihan semester</button></div><p class="err" id="eN" role="alert"></p></form>
  <div id="rN"></div>
  <form class="card" id="fK" novalidate><label class="f" for="kode">Cari dengan No. Tagihan (15 digit)</label><div class="row"><input id="kode" inputmode="numeric" maxlength="15" placeholder="986248962486438"><button class="btn alt">Cari</button></div><p class="err" id="eK" role="alert"></p><div id="rK"></div></form>`;
  $('#fN').onsubmit=async e=>{e.preventDefault();const v=$('#nim').value.trim();
    if(!/^\d{9,12}$/.test(v)){$('#nim').classList.add('bad');$('#eN').textContent='NIM harus 9–12 digit angka.';return}
    $('#nim').classList.remove('bad');$('#eN').textContent='';
    $('#rN').innerHTML='<div class="card"><div class="spin"></div><p class="center">Mengambil data mahasiswa...</p></div>';await wait();
    if(!spp[v]){$('#rN').innerHTML='';$('#eN').textContent='NIM belum terdaftar. Cek lagi atau hubungi bagian keuangan.';toast('NIM tidak terdaftar','err');return}
    curNim=v;drawSpp()};
  if(curNim)drawSpp();
  $('#fK').onsubmit=e=>{e.preventDefault();const k=$('#kode').value.trim();let f=null;
    if(!/^\d{15}$/.test(k)){$('#eK').textContent='No. tagihan harus 15 digit angka.';return}$('#eK').textContent='';
    Object.entries(spp).forEach(([n,s])=>s.items.forEach(i=>{if(i.kode===k)f={n,s,i}}));
    $('#rK').innerHTML=f?`<div class="kv" style="margin-top:12px"><span>${f.i.kode}</span><span>${f.i.desc} | Semester ${f.i.semester} | ${isPaid(f.n,f.i)?'<span class="tag paid">Lunas</span>':'<span class="tag unpaid">Belum Lunas</span>'}</span></div><p class="sub">${f.s.name} · ${rp(f.i.amount)}</p>`:'<p class="err">Nomor tagihan tidak ditemukan.</p>'};
}
function drawSpp(){
  const s=spp[curNim];
  $('#rN').innerHTML=`<div class="card"><b>${s.name}</b> <span class="sub">· ${s.prodi} · Semester Ganjil 2026/2027</span>
  <div class="tablewrap"><table><thead><tr><th><span class="sr">Pilih</span></th><th>No</th><th>Deskripsi</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>
  ${s.items.map(i=>{const p=isPaid(curNim,i);return`<tr><td><input type="checkbox" data-k="${i.id}" aria-label="Pilih ${i.desc}" ${p?'disabled':''}></td><td>${i.id}</td><td>${i.desc}</td><td>${rp(i.amount)}</td><td><span class="tag ${p?'paid':'unpaid'}">${p?'Lunas':'Belum Lunas'}</span></td></tr>`}).join('')}</tbody></table></div>
  <div class="kv t"><span>Total dipilih</span><b id="sT">Rp0</b></div><button class="btn full" id="sB" disabled>Bayar yang dipilih</button></div>`;
  const calc=()=>{const sel=$$('#rN [data-k]:checked').map(c=>s.items.find(i=>i.id==c.dataset.k));const t=sel.reduce((a,i)=>a+i.amount,0);$('#sT').textContent=rp(t);$('#sB').disabled=!sel.length;return{sel,t}};
  $$('#rN [data-k]').forEach(c=>c.onchange=calc);
  $('#sB').onclick=()=>{const{sel,t}=calc();checkout({kind:'SPP',title:'SPP – '+s.name+' ('+curNim+')',detail:sel.length+' cicilan: '+sel.map(i=>i.desc).join(', '),total:t,keys:sel.map(i=>'spp'+i.kode),after:drawSpp})};
  if(!s.items.some(i=>!isPaid(curNim,i)))toast('Semua tagihan semester ini sudah lunas.','ok');
}

/* ---------- Pulsa & Paket data ---------- */
let pv=null,mode='pulsa',nom=25000;
function detect(n){const p=providers.find(x=>x.p.some(f=>n.startsWith(f)));return p&&p.id}
function renderPulsa(){
  $('#v-pulsa').innerHTML=`<h2>Pulsa & Paket Data</h2><p class="sub">Masukkan nomor HP, provider terdeteksi otomatis.</p>
  <form class="card" id="fP" novalidate><label class="f" for="hp">Nomor HP</label><input id="hp" inputmode="tel" maxlength="13" placeholder="081234567890"><p class="err" id="eP" role="alert"></p>
  <h3>Provider</h3><div class="grid">${providers.map(p=>`<button type="button" class="prov" data-p="${p.id}" aria-pressed="${p.id===pv}"><i style="background:${p.c}">${p.id[0]}</i>${p.id}</button>`).join('')}</div>
  <div class="chips" style="margin-top:16px"><button type="button" class="chip" data-m="pulsa" aria-pressed="${mode==='pulsa'}">Pulsa</button><button type="button" class="chip" data-m="data" aria-pressed="${mode==='data'}">Paket data</button></div>
  <div id="opts"></div><div class="card" id="pv" style="background:var(--bg)"></div><button class="btn full">Lihat ringkasan & bayar</button></form>`;
  const hp=$('#hp');
  const upd=()=>{const o=$('#opts');
    if(mode==='pulsa')o.innerHTML=`<div class="chips">${[10000,25000,50000,100000,200000].map(n=>`<button type="button" class="chip" data-n="${n}" aria-pressed="${n===nom}">${rp(n)}</button>`).join('')}</div><label class="f" for="cu">Nominal lain (min Rp5.000)</label><input id="cu" inputmode="numeric" placeholder="mis. 75000">`;
    else o.innerHTML=`<div class="chips" style="display:grid">${paketData.map((p,i)=>`<button type="button" class="chip" data-d="${i}" aria-pressed="${p.price===nom}" style="text-align:left;border-radius:12px">${p.n} – ${rp(p.price)}</button>`).join('')}</div>`;
    $$('#opts [data-n]').forEach(b=>b.onclick=()=>{nom=+b.dataset.n;upd()});
    $$('#opts [data-d]').forEach(b=>b.onclick=()=>{nom=paketData[b.dataset.d].price;upd()});
    $('#cu')&&($('#cu').oninput=e=>{nom=+e.target.value||0;prev()});prev()};
  const prev=()=>{$('#pv').innerHTML=`<div class="kv"><span>Nomor tujuan</span><span>${hp.value||'-'}</span></div><div class="kv"><span>Provider</span><span>${pv||'-'}</span></div><div class="kv"><span>${mode==='pulsa'?'Nominal':'Paket'}</span><span>${rp(nom)}</span></div><div class="kv t"><span>Harga (+admin Rp1.500)</span><b>${rp(nom+1500)}</b></div>`};
  hp.oninput=()=>{const d=detect(hp.value);if(d)pv=d;$$('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===pv));prev()};
  $$('[data-p]').forEach(b=>b.onclick=()=>{pv=b.dataset.p;$$('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b));prev()});
  $$('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;nom=mode==='pulsa'?25000:paketData[0].price;renderPulsa()});
  $('#fP').onsubmit=e=>{e.preventDefault();let er='';
    if(!/^08\d{8,11}$/.test(hp.value))er='Nomor HP harus 10–13 digit dan diawali 08.';
    else if(!pv)er='Pilih provider dulu.';
    else if(detect(hp.value)&&detect(hp.value)!==pv)er='Nomor ini milik '+detect(hp.value)+', bukan '+pv+'.';
    else if(nom<5000)er='Nominal minimal Rp5.000.';
    $('#eP').textContent=er;hp.classList.toggle('bad',!!er);if(er){toast(er,'err');return}
    checkout({kind:mode==='pulsa'?'Pulsa':'Paket Data',title:(mode==='pulsa'?'Pulsa ':'Paket ')+pv,detail:hp.value+' · '+rp(nom),total:nom+1500})};
  upd();
}

/* ---------- Export PDF (jsPDF) ---------- */
const cl=s=>String(s).replace(/[–—]/g,'-');
function pdfStruk(t){
  if(!window.jspdf)return toast('Library PDF belum termuat. Cek koneksi internet.','err');
  const d=new window.jspdf.jsPDF({unit:'mm',format:'a5'});
  d.setFont('helvetica','bold').setFontSize(20);d.text('BayarKita',74,22,{align:'center'});
  d.setFont('helvetica','normal').setFontSize(10);d.text('Bukti Pembayaran (simulasi)',74,29,{align:'center'});
  d.line(15,34,133,34);let y=44;
  [['No. Transaksi',t.id],['Waktu',t.date],['Layanan',t.title],['Detail',t.detail],['Metode',t.method],['Kode bayar',t.ref||'-']].forEach(([k,v])=>{
    d.setTextColor(110);d.text(k,15,y);d.setTextColor(0);const l=d.splitTextToSize(cl(v),80);d.text(l,133,y,{align:'right'});y+=l.length*5+4});
  d.line(15,y,133,y);y+=9;d.setFont('helvetica','bold').setFontSize(13);d.text('Total',15,y);d.text(rp(t.total),133,y,{align:'right'});
  d.setFont('helvetica','normal').setFontSize(8).setTextColor(120);d.text('Dokumen simulasi, bukan transaksi sungguhan.',74,y+16,{align:'center'});
  d.save(t.id+'.pdf');toast('Struk PDF diunduh.');
}
function pdfHist(){
  if(!window.jspdf)return toast('Library PDF belum termuat. Cek koneksi internet.','err');
  const d=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
  d.setFont('helvetica','bold').setFontSize(16);d.text('Riwayat Transaksi BayarKita',15,18);
  d.setFont('helvetica','normal').setFontSize(9);d.text('Dicetak: '+new Date().toLocaleString('id-ID'),15,24);
  let y=34;
  S.hist.forEach(h=>{const l=d.splitTextToSize(cl(h.title),95);
    if(y+l.length*4.5+6>285){d.addPage();y=20}
    d.setTextColor(0);d.text(h.id,15,y);d.text(l,50,y);d.text(h.method,150,y);d.text(rp(h.total),195,y,{align:'right'});
    d.setTextColor(120);d.text(h.date,15,y+4.5);y+=Math.max(l.length*4.5,9)+3;d.setDrawColor(220);d.line(15,y-2,195,y-2)});
  d.setTextColor(0).setFont('helvetica','bold');d.text('Total: '+rp(S.hist.reduce((a,h)=>a+h.total,0)),195,y+6,{align:'right'});
  d.save('riwayat-bayarkita.pdf');toast('Riwayat PDF diunduh.');
}

/* ---------- Statistik (Chart.js) ---------- */
let charts=[];
function drawCharts(list){
  charts.forEach(c=>c.destroy());charts=[];
  if(!window.Chart||!list.length||!$('#cK'))return;
  const css=getComputedStyle(document.body),ink=css.getPropertyValue('--ink').trim(),line=css.getPropertyValue('--line').trim();
  Chart.defaults.color=ink;Chart.defaults.font.family="'Plus Jakarta Sans',sans-serif";
  const by=f=>list.reduce((m,h)=>(m[f(h)]=(m[f(h)]||0)+h.total,m),{});
  const k=by(h=>h.kind),d=by(h=>h.date.split(',')[0]),dl=Object.keys(d).reverse();
  const tip={callbacks:{label:c=>' '+rp(c.parsed.y??c.parsed)}};
  charts.push(new Chart($('#cK'),{type:'doughnut',data:{labels:Object.keys(k),datasets:[{data:Object.values(k),backgroundColor:['#14b8a6','#c8f25a','#0f766e','#f59e0b','#6366f1','#ef4444'],borderWidth:0}]},
    options:{maintainAspectRatio:false,plugins:{title:{display:true,text:'Per layanan'},legend:{position:'bottom'},tooltip:tip}}}));
  charts.push(new Chart($('#cD'),{type:'bar',data:{labels:dl,datasets:[{data:dl.map(x=>d[x]),backgroundColor:'#14b8a6',borderRadius:8}]},
    options:{maintainAspectRatio:false,plugins:{title:{display:true,text:'Per tanggal'},legend:{display:false},tooltip:tip},
      scales:{y:{ticks:{callback:v=>rp(v)},grid:{color:line}},x:{grid:{display:false}}}}}));
}

/* ---------- Riwayat ---------- */
let flt='';
function renderHist(){
  const kinds=[...new Set(S.hist.map(h=>h.kind))],list=S.hist.filter(h=>!flt||h.kind===flt);
  $('#v-riwayat').innerHTML=`<h2>Riwayat Transaksi</h2><p class="sub">Tersimpan di perangkat ini (localStorage).</p>
  ${list.length?`<div class="card"><h3 style="margin-top:0">Statistik pengeluaran</h3>
  <div class="kv"><span>Total pengeluaran</span><b>${rp(list.reduce((a,h)=>a+h.total,0))}</b></div>
  <div class="kv"><span>Jumlah transaksi</span><b>${list.length}</b></div>
  <div class="kv"><span>Rata-rata per transaksi</span><b>${rp(Math.round(list.reduce((a,h)=>a+h.total,0)/list.length))}</b></div>
  <div class="charts"><div class="cbox"><canvas id="cK" aria-label="Pengeluaran per layanan" role="img"></canvas></div><div class="cbox"><canvas id="cD" aria-label="Pengeluaran per tanggal" role="img"></canvas></div></div></div>`:''}
  <div class="row" style="margin-top:14px"><select id="flt" aria-label="Filter layanan"><option value="">Semua layanan</option>${kinds.map(k=>`<option ${k===flt?'selected':''}>${k}</option>`).join('')}</select><button class="btn alt" id="exp"><i class="fa-solid fa-file-pdf"></i> Ekspor PDF</button><button class="btn alt" id="clr">Hapus riwayat</button></div>
  ${S.hist.length?'<div class="charts"><div class="card"><b>Pengeluaran per layanan</b><div class="cbox"><canvas id="c1"></canvas></div></div><div class="card"><b>Total per hari</b><div class="cbox"><canvas id="c2"></canvas></div></div></div>':''}
  <div class="card tablewrap">${list.length?`<table><thead><tr><th>No. Transaksi</th><th>Waktu</th><th>Layanan</th><th>Metode</th><th>Total</th></tr></thead><tbody>${list.map(h=>`<tr><td>${h.id}</td><td>${h.date}</td><td>${h.title}</td><td>${h.method}</td><td><b>${rp(h.total)}</b></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Belum ada transaksi. Mulai dari bayar tagihan listrik atau isi pulsa.</div>'}</div>`;
  drawCharts(list);
  drawCharts();$('#exp').onclick=()=>S.hist.length?pdfHist():toast('Belum ada transaksi untuk diekspor.','err');$('#flt').onchange=e=>{flt=e.target.value;renderHist()};
  $('#clr').onclick=()=>{if(!S.hist.length)return toast('Riwayat sudah kosong.','err');if(confirm('Hapus semua riwayat dan status lunas? Tindakan ini tidak bisa dibatalkan.')){S.hist=[];S.paid={};flt='';save();renderHist();toast('Riwayat dihapus.')}};
}

/* ---------- Statistik (Chart.js) ---------- */
let ch=[];
function drawCharts(){
  ch.forEach(c=>c.destroy());ch=[];
  if(!window.Chart||!$('#c1'))return;
  Chart.defaults.color=getComputedStyle(document.body).getPropertyValue('--mute').trim()||'#5d7673';
  Chart.defaults.font.family="'Plus Jakarta Sans',sans-serif";
  const by={},day={};
  S.hist.forEach(h=>{by[h.kind]=(by[h.kind]||0)+h.total;const d=h.date.split(',')[0];day[d]=(day[d]||0)+h.total});
  const days=Object.keys(day).slice(0,7).reverse(),opt={maintainAspectRatio:false};
  ch.push(new Chart($('#c1'),{type:'doughnut',data:{labels:Object.keys(by),datasets:[{data:Object.values(by),backgroundColor:['#0f766e','#c8f25a','#14b8a6','#f59e0b','#6366f1','#ec4899'],borderWidth:0}]},
    options:{...opt,plugins:{tooltip:{callbacks:{label:c=>c.label+': '+rp(c.parsed)}}}}}));
  ch.push(new Chart($('#c2'),{type:'bar',data:{labels:days,datasets:[{data:days.map(d=>day[d]),backgroundColor:'#14b8a6',borderRadius:6}]},
    options:{...opt,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>rp(c.parsed.y)}}},scales:{y:{ticks:{callback:v=>v/1000+'rb'}}}}}));
}

/* ---------- Bantuan / FAQ ---------- */
const FAQ=[['Apakah pembayaran di sini sungguhan?','Bukan. BayarKita hanya simulasi untuk tugas kuliah, tidak ada uang yang berpindah.'],
 ['Ke mana data transaksi saya disimpan?','Di localStorage browser perangkat ini. Data tidak dikirim ke server dan hilang jika cache browser dibersihkan.'],
 ['Nomor pelanggan atau NIM apa yang bisa dicoba?','PLN 531200100101, PDAM 770011223301, Internet 880099001101, Seminar SEMNAS2026A, NIM 231011402866.'],
 ['Bagaimana cara membayar?','Cek tagihan, tekan Lanjut bayar, pilih Virtual Account, QRIS, atau Teller, lalu tekan tombol simulasi "saya sudah bayar".'],
 ['Kenapa tagihan saya tidak bisa dibayar lagi?','Tagihan yang sudah lunas tidak bisa dibayar dua kali. Hapus riwayat di halaman Riwayat untuk mengulang dari awal.'],
 ['Bagaimana mencetak struk?','Setelah pembayaran berhasil, tekan Cetak struk lalu pilih printer atau Simpan sebagai PDF.']];
function renderFaq(){$('#v-faq').innerHTML='<h2>Bantuan & FAQ</h2><p class="sub">Jawaban untuk pertanyaan yang sering muncul.</p>'+FAQ.map(f=>`<details class="card faq"><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}

/* ---------- Profil (login simulasi) ---------- */
function renderProfil(){
  const u=S.user,v=$('#v-profil');
  if(!u){
    v.innerHTML=`<h2>Masuk ke BayarKita</h2><p class="sub">Login simulasi. Datamu hanya tersimpan di perangkat ini.</p>
    <form class="card" id="fL" novalidate><label class="f" for="ln">Nama lengkap</label><input id="ln" autocomplete="name">
    <label class="f" for="le" style="margin-top:12px">Email</label><input id="le" type="email" autocomplete="email">
    <label class="f" for="lp" style="margin-top:12px">Kata sandi (min. 6 karakter)</label><input id="lp" type="password" autocomplete="current-password">
    <p class="err" id="eL" role="alert"></p><button class="btn full">Masuk</button></form>`;
    $('#fL').onsubmit=e=>{e.preventDefault();const n=$('#ln').value.trim(),m=$('#le').value.trim(),p=$('#lp').value;let er='';
      if(n.length<3)er='Nama minimal 3 huruf.';else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))er='Format email belum benar.';else if(p.length<6)er='Kata sandi minimal 6 karakter.';
      $('#eL').textContent=er;if(er)return;S.user={name:n,email:m};save();toast('Selamat datang, '+n+'!');renderProfil()};
    return}
  const tot=S.hist.reduce((a,h)=>a+h.total,0);
  v.innerHTML=`<h2>Profil</h2><div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="okmark" style="margin:0;flex:none">${esc(u.name[0].toUpperCase())}</div><div><b>${esc(u.name)}</b><p class="sub" style="margin:0">${esc(u.email)}</p></div></div>
  <div class="kv" style="margin-top:14px"><span>Jumlah transaksi</span><b>${S.hist.length}</b></div><div class="kv"><span>Total pembayaran</span><b>${rp(tot)}</b></div>
  <button class="btn alt full" id="lo">Keluar</button></div>`;
  $('#lo').onclick=()=>{S.user=null;save();toast('Kamu sudah keluar.');renderProfil()};
}

setTheme();go('home');
