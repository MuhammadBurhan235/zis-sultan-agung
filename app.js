new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>(n<0?'−':'')+'Rp '+Math.abs(Math.round(n||0)).toLocaleString('id-ID');
const num=v=>{const d=String(v??'').replace(/[^\d]/g,'');return d?parseInt(d,10):0};
const fmtL=n=>(Math.round((n||0)*10)/10).toLocaleString('id-ID')+' liter';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);const t=new Date(y,m-1,d+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const tglF=(s,o)=>{if(!s)return'';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('id-ID',o)};
const tglID=s=>tglF(s,{day:'numeric',month:'long',year:'numeric'}),tglL=s=>tglF(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'}),tglS=s=>tglF(s,{day:'numeric',month:'short'});
const pad=n=>String(n).padStart(3,'0');
const mask=s=>String(s||'').trim().split(/\s+/).map(w=>w.length<3?w[0]+'*':w[0]+'***'+w[w.length-1]).join(' ');
const ls={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const ROLE_NAME={publik:'Publik',operator:'Operator',didik:'Pak Didik'};

const S={db:null,cfg:undefined,k:{},ba:{},rk:{},log:[],pub:null,cek:null,role:'publik',hari:+ls.get('zis-hari',1)||1,amil:ls.get('zis-amil',''),sub:ls.get('zis-sub','ba'),myRole:null,email:'',ready:{},edit:null,open:null,stale:false,pubSt:'load',draft:null,baP:{}};

/* ---------- hitungan ---------- */
const amilList=()=>S.cfg?.amil||[];
const amilName=id=>amilList().find(a=>a.id===id)?.nama||id;
const hariList=()=>S.cfg?.hari||[];
const hariOf=n=>hariList().find(h=>h.n===n);
const tarifFor=tgl=>{const t=[...(S.cfg?.tarif||[])].sort((a,b)=>a.mulai<b.mulai?-1:1);let r=t[0]?.rp||0;for(const x of t)if(x.mulai<=tgl)r=x.rp;return r};
const kv=k=>{const fu=(k.uj||0)*(k.tarif||0);return{fu,lt:(k.bj||0)*(S.cfg?.liter||3.5),tot:k.batal?0:fu+(k.maal||0)+(k.infaq||0)}};
const kList=()=>Object.values(S.k);
const kOf=(h,a)=>kList().filter(k=>k.h===h&&(!a||k.a===a)).sort((x,y)=>x.no-y.no);
const gaps=a=>{const nos=kList().filter(k=>k.a===a).map(k=>k.no);if(!nos.length)return[];const set=new Set(nos),m=Math.max(...nos),out=[];for(let i=1;i<m;i++)if(!set.has(i))out.push(i);return out};
function rekon(h,a){
  const ks=kOf(h,a),b=S.ba['h'+h+'-'+a],r=S.rk['h'+h+'-'+a];
  const kt=ks.reduce((s,k)=>s+kv(k).tot,0),lt=ks.filter(k=>!k.batal).reduce((s,k)=>s+kv(k).lt,0);
  const maxNo=ks.length?Math.max(...ks.map(k=>k.no)):null,minNo=ks.length?Math.min(...ks.map(k=>k.no)):null;
  let st='none',lab='–';
  if(ks.length&&!b){st='wait';lab='⏳ Menunggu berita acara'}
  else if(!ks.length&&b){st='wait';lab='⏳ Menunggu kuitansi'}
  else if(b){const d=kt-b.jumlah;if(d===0){st='ok';lab='✅ Cocok'}else if(r?.selesai){st='ok';lab='✅ Selisih selesai'}else{st='warn';lab='⚠️ Selisih'}}
  const noWarn=b?.noTerakhir&&maxNo!==null&&b.noTerakhir!==maxNo;
  return{ks,b,r,kt,lt,st,lab,sel:b?kt-b.jumlah:null,maxNo,minNo,noWarn};
}
function hariStatus(h){const rs=amilList().map(a=>rekon(h,a.id));if(hariOf(h)?.kunci)return'🔒';if(rs.some(r=>r.st==='warn'))return'⚠️';if(rs.some(r=>r.st==='wait'))return'⏳';if(rs.some(r=>r.st==='ok'))return'✅';return''}
function calc(){
  const ks=kList().filter(k=>!k.batal);const o={total:0,fu:0,ju:0,lt:0,jb:0,maal:0,infaq:0,n:ks.length,ver:0,wait:0,hari:[],rt:{}};
  for(const k of ks){const v=kv(k);o.total+=v.tot;o.fu+=v.fu;o.ju+=k.uj||0;o.lt+=v.lt;o.jb+=k.bj||0;o.maal+=k.maal||0;o.infaq+=k.infaq||0;
    if(hariOf(k.h)?.kunci)o.ver+=v.tot;else o.wait+=v.tot;
    const key='RT '+(k.rt||'?')+' / RW '+(k.rw||'?');const r=o.rt[key]||(o.rt[key]={rt:key,jiwa:0,total:0});r.jiwa+=(k.uj||0)+(k.bj||0);r.total+=v.tot}
  o.hari=hariList().map(h=>{const x=ks.filter(k=>k.h===h.n);return{n:h.n,tgl:h.tanggal,kunci:!!h.kunci,total:x.reduce((s,k)=>s+kv(k).tot,0),n2:x.length}});
  o.rt=Object.values(o.rt).sort((a,b)=>b.jiwa-a.jiwa);
  o.tarif=tarifFor(today());o.liter=S.cfg?.liter||3.5;return o}
function cekRows(){return kList().filter(k=>!k.batal).map(k=>[k.no,String(k.rt||''),k.tgl,(k.uj||0)+(k.bj||0),kv(k).tot,hariOf(k.h)?.kunci?1:0,mask(k.nama)])}

/* ---------- tulis ---------- */
let pubTimer=null,lastPub='';
function schedulePub(){clearTimeout(pubTimer);pubTimer=setTimeout(flushPub,1500)}
async function flushPub(){clearTimeout(pubTimer);{
  if(!S.db||!S.myRole||!S.cfg||!S.ready.k||!S.ready.cfg)return;const o=calc();delete o.updated;const c={rows:cekRows()};const sig=JSON.stringify([o,c]);if(sig===lastPub)return;
  try{await S.db.doc('public/summary').set({...o,updated:Date.now()});await S.db.doc('public/cek').set(c);lastPub=sig}catch(e){console.warn(e)}}}
async function log(act){if(!S.db)return;try{await S.db.collection('log').add({t:Date.now(),role:ROLE_NAME[S.role]+' ('+S.email+')',act})}catch(e){}}
async function write(fn,okMsg,box){
  try{const r=await Promise.race([fn().then(()=>'ok'),new Promise(res=>setTimeout(()=>res('pending'),6000))]);
    if(box)note(box,r==='pending'?(okMsg?okMsg+' ':'')+'Tersimpan di perangkat ini, akan terkirim saat sinyal kembali.':okMsg,'ok');schedulePub();return true}
  catch(e){const m=e?.code==='permission-denied'?'Akun ini tidak punya izin untuk tindakan ini.':e?.code==='resource-exhausted'?'Kuota harian Firebase habis.':'Gagal menyimpan, coba lagi.';if(box)note(box,m,'warn');return false}}
function note(box,t,c){const el=typeof box==='string'?$(box):box;if(el){el.className=(el.classList.contains('bs')?'bs ':'')+'msg '+c;el.textContent=t;el.hidden=false}}

/* ---------- tampilan umum ---------- */
const liter=()=>String(S.cfg?.liter||3.5).replace('.',',');
const DAY_TXT={'🔒':'🔒 Dikunci','⚠️':'⚠️ Ada selisih','⏳':'⏳ Belum lengkap','✅':'✅ Cocok','':'Belum ada isi'};
const pill=(c,t)=>`<span class="pill ${c}">${t}</span>`;
function setFs(n){document.documentElement.dataset.fs=n;ls.set('zis-fs',n);document.querySelectorAll('.fs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fs===String(n)))}
document.querySelectorAll('.fs button').forEach(b=>b.onclick=()=>setFs(b.dataset.fs));setFs(ls.get('zis-fs','1'));
/* Pertanyaan ya/tidak dengan tombol besar. */
function ask(t,d,yes,bad){const dl=$('#ask');if(!dl.showModal)return Promise.resolve(confirm(t+'\n\n'+d));
  return new Promise(res=>{dl.innerHTML=`<form method="dialog"><h2 id="askT">${esc(t)}</h2><p>${esc(d)}</p><div class="btns"><button class="big ${bad?'bad':'pri'}" value="ya">${esc(yes)}</button><button class="big" value="tidak" autofocus>Tidak, kembali</button></div></form>`;
    dl.returnValue='';dl.onclose=()=>res(dl.returnValue==='ya');dl.showModal()})}
/* Titik ribuan muncul sambil mengetik. */
document.addEventListener('input',e=>{const i=e.target;if(!i.dataset||i.dataset.rp===undefined)return;
  const left=i.value.slice(0,i.selectionStart).replace(/\D/g,'').length;i.value=i.value.replace(/\D/g,'')?num(i.value).toLocaleString('id-ID'):'';
  let p=0,c=0;while(p<i.value.length&&c<left){if(/\d/.test(i.value[p]))c++;p++}i.setSelectionRange(p,p)},true);
const money=(id,x='')=>`<div class="money"><input id="${id}" data-rp inputmode="numeric" autocomplete="off" ${x}></div>`;
const dirty=()=>S.role==='operator'&&!!$('#kF')&&['fNama','fAl','fRt','fBj','fUj','fMuz','fMaal','fInf','fTulis'].some(i=>$('#'+i).value.trim());
async function leaveOk(){return !dirty()||ask('Isian belum disimpan','Kuitansi yang sedang diisi akan hilang kalau pindah sekarang.','Pindah, buang isian',true)}

async function setRole(r){if(r===S.role||!await leaveOk())return;S.role=r;build();scrollTo(0,0)}
document.querySelectorAll('.roles button[data-role]').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));
async function setHari(n){if(n===S.hari||!await leaveOk())return;S.hari=n;ls.set('zis-hari',n);S.edit=null;S.open=null;build();scrollTo(0,0)}
function build(){
  if((S.role==='operator'||S.role==='didik')&&S.myRole!==S.role)S.role=S.myRole?S.myRole:'publik';
  if(S.role==='login'&&S.email)S.role=S.myRole||'publik';
  document.querySelectorAll('.roles button[data-role]').forEach(b=>{const r=b.dataset.role;b.setAttribute('aria-pressed',r===S.role);
    b.hidden=r==='login'?!!S.email||S.role==='login':r==='publik'?!S.myRole&&S.role!=='login':S.myRole!==r});
  $('#r-publik').textContent=S.role==='login'?'Kembali':'Jamaah';$('#r-logout').hidden=!S.email;$('#who').textContent=S.email?'Masuk sebagai '+(S.myRole?ROLE_NAME[S.myRole]:'akun tanpa tugas')+' ('+S.email+')':'';
  document.body.classList.toggle('kerja',S.role!=='publik');
  const app=$('#app'),days=v=>{$('#days').hidden=!v;document.body.classList.toggle('has-days',v)};days(false);
  if(S.role==='login'){buildLogin();return}
  if(S.role!=='publik'&&S.cfg===null){
    app.innerHTML=S.myRole==='didik'?`<div class="wrap"><section class="card"><h2>Mulai periode zakat</h2><p>Tekan tombol di bawah untuk menyiapkan:</p><ul><li>10 amil</li><li>Tarif Rp 47.000 per jiwa</li><li>Beras 3,5 liter per jiwa</li><li>Hari 1 sampai 5, mulai hari ini</li></ul><p>Semuanya bisa diubah nanti di Pengaturan.</p><button class="pri big" id="setup">Siapkan sekarang</button><div id="setupMsg" hidden></div></section></div>`
      :`<div class="wrap"><section class="card"><h2>Menunggu Pak Didik</h2><p>Pak Didik perlu masuk dulu dan menekan “Siapkan sekarang”. Setelah itu kuitansi bisa dicatat di sini.</p></section></div>`;
    const su=$('#setup');if(su)su.onclick=()=>write(()=>S.db.doc('config/main').set(defaultCfg()),'Periode siap.','#setupMsg');return}
  if(S.cfg===undefined){app.innerHTML='<div class="wrap"><p class="lead">Memuat data, mohon tunggu…</p></div>';return}
  if(S.role==='publik')buildPublik();
  else{days(true);if(!hariOf(S.hari)&&hariList()[0])S.hari=hariList()[0].n;
    if(S.role==='operator')buildOperator();else buildDidik()}
  refresh();
  $('#daysIn [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
}
function defaultCfg(){const t=today();return{amil:Array.from({length:10},(_,i)=>({id:'a'+String(i+1).padStart(2,'0'),nama:'Amil '+(i+1)})),tarif:[{rp:47000,mulai:t}],liter:3.5,hari:[1,2,3,4,5].map(n=>({n,tanggal:addDays(t,n-1),kunci:false})),operator:''}}
function refresh(){
  status();
  if(S.role==='login'||(S.role!=='publik'&&!S.cfg))return;
  renderDays();
  if(S.role==='publik')refreshPublik();else if(S.role==='operator')refreshOperator();else refreshDidik();
}
function status(){const off=!navigator.onLine;
  $('#hstat').textContent=S.email&&!S.myRole?'Akun ini belum diberi tugas. Minta admin membuat dokumen roles/'+S.uid+' di Firebase.':off||S.stale?(S.myRole&&S.role!=='publik'?'Tidak ada internet. Isian tetap tersimpan di perangkat ini dan terkirim saat internet kembali.':'Tidak ada internet. Yang tampil adalah data terakhir yang tersimpan.'):''}
addEventListener('online',status);addEventListener('offline',status);
const bantu=x=>`<details class="bantu"><summary>Petunjuk singkat</summary><ul>${x.map(t=>`<li>${t}</li>`).join('')}</ul></details>`;
const stepper=(id,l,s,v='')=>`<div><label for="${id}">${l}<small>${s}</small></label><div class="step"><button type="button" data-st="-1" data-for="${id}" aria-label="Kurangi ${l}">−</button><input id="${id}" inputmode="numeric" placeholder="0" value="${v}"><button type="button" data-st="1" data-for="${id}" aria-label="Tambah ${l}">+</button></div></div>`;
const pasangStep=(el,fn)=>el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.for),v=Math.max(0,num(i.value)+ +b.dataset.st);i.value=v||'';fn()});
function renderDays(){if(S.role==='publik')return;const x=$('#daysIn').scrollLeft;
  $('#daysIn').innerHTML=hariList().map(h=>`<button data-h="${h.n}" aria-pressed="${h.n===S.hari}"><span>Hari ${h.n} · ${tglS(h.tanggal)}</span><small>${DAY_TXT[hariStatus(h.n)]}</small></button>`).join('');$('#daysIn').scrollLeft=x;
  $('#daysIn').querySelectorAll('button').forEach(b=>b.onclick=()=>setHari(+b.dataset.h))}

/* ---------- halaman jamaah ---------- */
function buildPublik(){$('#app').innerHTML=`<div class="wrap"><div class="stackv">
  <section id="pubTop" aria-live="polite"></section>
  <section class="card" id="cekBox" hidden><h2>Cek kuitansi Anda</h2><p>Lihat nomor dan RT pada kuitansi biru, lalu isi di sini.</p>
    <form id="cekF" autocomplete="off"><div class="flds"><div><label for="cNo">Nomor kuitansi <small>Contoh: 012</small></label><input id="cNo" inputmode="numeric" required></div><div><label for="cRt">RT <small>Contoh: 03</small></label><input id="cRt" inputmode="numeric" required></div><div><label for="cTgl">Tanggal <small>Boleh dikosongkan</small></label><input id="cTgl" type="date"></div><button class="pri big">Cek kuitansi</button></div></form><div id="cekOut" role="status"></div></section>
  <div class="cols" id="pubRinci" hidden><section class="card"><h2>Penerimaan per hari</h2><div id="pubHari" class="bars"></div></section>
  <section class="card"><h2>Jumlah jiwa per RT</h2><div id="pubRT" class="bars"></div></section></div>
  <section class="card"><h2>Cara menunaikan zakat di masjid</h2><ol class="cara">
    <li><div><b>Datang ke loket amil</b><br>Loket biasanya buka setelah shalat Zuhur, Ashar, dan Tarawih.</div></li>
    <li><div><b>Serahkan zakat</b><br>Zakat fitrah boleh berupa uang atau beras. Zakat maal dan infaq juga diterima.</div></li>
    <li><div><b>Simpan kuitansi biru</b><br>Pastikan nama, RT, jumlah jiwa, dan jumlah uangnya benar.</div></li>
    <li><div><b>Cek di halaman ini</b><br>Kuitansi dicatat malam harinya, setelah amil setor sekitar pukul 21.00–22.00.</div></li></ol></section>
  <section class="card"><h2>Hitung zakat fitrah keluarga</h2><div class="cols">${stepper('hJ','Jumlah jiwa','Hitung semua anggota keluarga','1')}<div class="calc" id="hOut" aria-live="polite"></div></div></section>
  <section class="card" id="edu"></section>
  <section class="card"><h2>Siapa yang berhak menerima zakat?</h2><p>Ada delapan golongan, menurut Al-Qur’an surat At-Taubah ayat 60.</p><ol class="gol"><li><b>Fakir</b>, hampir tidak punya apa-apa</li><li><b>Miskin</b>, penghasilannya tidak cukup</li><li><b>Amil</b>, petugas pengurus zakat</li><li><b>Mualaf</b>, orang yang dikuatkan hatinya dalam Islam</li><li><b>Riqab</b>, hamba sahaya yang ingin merdeka</li><li><b>Gharim</b>, orang yang terlilit utang</li><li><b>Fisabilillah</b>, orang yang berjuang di jalan Allah</li><li><b>Ibnu sabil</b>, musafir yang kehabisan bekal</li></ol></section>
  <section class="card faq"><h2>Pertanyaan yang sering muncul</h2>
    <details><summary>Dari mana angka di halaman ini?</summary><p>Dari kuitansi biru yang ditulis amil. Setiap kuitansi dicatat satu per satu oleh Operator, lalu jumlahnya dicocokkan dengan uang yang disetor amil.</p></details>
    <details><summary>Apa bedanya “Sudah diperiksa” dan “Sedang diperiksa”?</summary><p>“Sudah diperiksa” berarti catatan hari itu sudah dicocokkan dan dikunci panitia. “Sedang diperiksa” berarti kuitansinya sudah dicatat, tetapi pemeriksaannya belum selesai, jadi angkanya masih bisa berubah.</p></details>
    <details><summary>Kuitansi saya belum ditemukan. Kenapa?</summary><p>Mungkin belum dicatat, atau nomor dan RT-nya berbeda dengan yang tertulis di kuitansi. Coba lagi besok. Kalau tetap tidak ada, bawa kuitansi birunya ke panitia.</p></details>
    <details><summary>Bagaimana dengan zakat beras?</summary><p>Beras dihitung dalam liter menurut kuitansi, dan tidak dijumlahkan ke dalam Rupiah.</p></details>
    <details><summary>Apakah data saya terlihat orang lain?</summary><p>Nama lengkap dan alamat tidak ditampilkan. Di “Cek kuitansi”, nama disamarkan, tetapi jumlah jiwa dan jumlah uangnya bisa dilihat orang lain.</p></details></section>
  <section class="card" id="pasang" hidden></section></div></div>`;
  $('#hJ').oninput=hitungF;pasangStep($('#app'),hitungF);pasangInfo();
  $('#cekF').onsubmit=e=>{e.preventDefault();cekRun()}}
function pubData(){return S.myRole&&S.cfg?calc():S.pub}
function refreshPublik(){
  if(!$('#pubTop'))return build();
  hitungF();
  const o=pubData(),ada=!!o&&(o.n>0||o.total>0);
  $('#cekBox').hidden=$('#pubRinci').hidden=!ada;
  $('#edu').innerHTML=`<h2>Mengenal zakat</h2><div class="edu"><div><h3>Zakat fitrah</h3><p>Wajib untuk setiap jiwa muslim, dibayar sebelum shalat Idul Fitri. ${o?`Besarnya <b>${String(o.liter||3.5).replace('.',',')} liter beras</b> atau <b>${rp(o.tarif)}</b> per jiwa.`:'Besarnya 3,5 liter beras per jiwa, atau uang sesuai tarif dari panitia.'}</p></div>
    <div><h3>Zakat maal</h3><p>Zakat harta sebesar <b>2,5%</b>, untuk harta yang sudah mencapai batas (nisab) dan dimiliki selama satu tahun (haul).</p></div><div><h3>Infaq dan shodaqoh</h3><p>Pemberian sukarela. Jumlahnya bebas, untuk kemaslahatan jamaah.</p></div></div>
    <p class="doa">“Semoga Allah memberikan pahala kepada engkau, pada barang yang telah engkau berikan…”</p>`;
  if(!ada){
    const [t,d]=o||S.pubSt==='none'?['Pencatatan belum dimulai','Jumlah zakat yang terkumpul akan tampil di sini setelah panitia mulai mencatat. Silakan buka lagi nanti.']
      :S.pubSt==='err'?['Data belum bisa ditampilkan','Periksa sambungan internet Anda, lalu tekan tombol di bawah. Kalau tetap begini, beri tahu panitia.']:['Memuat data…','Mohon tunggu sebentar.'];
    $('#pubTop').innerHTML=`<div class="card"><h2>${t}</h2><p class="lead">${d}</p>${S.pubSt==='err'&&!o?'<button class="pri" id="lagi">Coba lagi</button>':''}</div>`;
    if($('#lagi'))$('#lagi').onclick=()=>location.reload();return}
  const jw=o.ju+o.jb;
  $('#pubTop').innerHTML=`<div class="cols top2"><div><h2>Zakat dan infaq terkumpul</h2><div class="fig total">${rp(o.total)}</div>
    <p class="lead">Alhamdulillah, <b>${jw.toLocaleString('id-ID')} jiwa</b> sudah menunaikan zakat fitrah melalui Masjid Sultan Agung${o.lt?`, termasuk <b>${fmtL(o.lt)}</b> beras`:''}.</p>
    <div class="chkrow">${pill('ok','✅ Sudah diperiksa')}<b>${rp(o.ver)}</b></div>
    <div class="chkrow">${pill('wait','⏳ Sedang diperiksa')}<b>${rp(o.wait)}</b></div>
    <p class="small mut" style="margin-top:.5rem">“Sudah diperiksa” artinya catatan kuitansi telah dicocokkan dengan uang yang disetor amil.${o.updated?'<br>Diperbarui '+new Date(o.updated).toLocaleString('id-ID',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'.':''}</p></div>
    <div class="slip"><h3>Rincian</h3><dl>
      <div><dt>a. Zakat fitrah, uang<small>${o.ju.toLocaleString('id-ID')} jiwa</small></dt><dd>${rp(o.fu)}</dd></div>
      <div><dt>b. Zakat maal</dt><dd>${rp(o.maal)}</dd></div><div><dt>c. Infaq dan shodaqoh</dt><dd>${rp(o.infaq)}</dd></div>
      <div class="sum"><dt>Jumlah uang</dt><dd>${rp(o.total)}</dd></div>
      <div style="border-top:2px solid var(--blue-d);border-bottom:0;margin-top:.7rem"><dt>Zakat fitrah, beras<small>${o.jb.toLocaleString('id-ID')} jiwa, menurut kuitansi</small></dt><dd>${fmtL(o.lt)}</dd></div></dl></div></div>`;
  const hs=o.hari.filter(h=>h.n2>0||h.total>0),hm=Math.max(1,...hs.map(h=>h.total));
  $('#pubHari').innerHTML=hs.map(h=>`<div><span>Hari ${h.n}, ${tglS(h.tgl)}<br><span class="small mut">${h.kunci?'✅ Sudah diperiksa':'⏳ Sedang diperiksa'}</span></span><b>${rp(h.total)}</b><span class="bar"><i style="width:${h.total/hm*100}%"></i></span></div>`).join('');
  const rm=Math.max(1,...o.rt.map(r=>r.jiwa));
  $('#pubRT').innerHTML=o.rt.slice(0,12).map(r=>`<div><span>${esc(r.rt)}</span><b>${r.jiwa.toLocaleString('id-ID')} jiwa</b><span class="bar"><i style="width:${r.jiwa/rm*100}%"></i></span></div>`).join('')}
function hitungF(){const o=pubData(),j=num($('#hJ').value),l=o?.liter||3.5;
  const h=j?`<div>${j} jiwa</div>${o?.tarif?`<div class="fig">${rp(j*o.tarif)}</div><div>atau <b>${fmtL(j*l)}</b> beras</div>`:`<div class="fig">${fmtL(j*l)} beras</div><div>Tarif uang akan tampil setelah ditetapkan panitia.</div>`}`:'Isi jumlah jiwa dulu.';
  if($('#hOut').innerHTML!==h)$('#hOut').innerHTML=h}
function cekRun(){const no=num($('#cNo').value),rt=num($('#cRt').value),tgl=$('#cTgl').value,out=$('#cekOut');
  const rows=(S.myRole&&S.cfg?cekRows():S.cek?.rows)||[];
  const hit=rows.filter(r=>r[0]===no&&num(r[1])===rt&&(!tgl||r[2]===tgl));
  if(hit.length>1&&!tgl){out.innerHTML=`<div class="msg info"><b>Ada ${hit.length} kuitansi bernomor sama di RT ini.</b><br>Isi juga tanggal pada kuitansi, lalu tekan “Cek kuitansi” lagi.</div>`;$('#cTgl').focus();return}
  out.innerHTML=hit.length?hit.map(r=>`<div class="msg ok"><b>✅ Kuitansi sudah tercatat</b><dl><dt>Atas nama</dt><dd>${esc(r[6])}</dd><dt>Tanggal</dt><dd>${tglID(r[2])}</dd>${r[3]?`<dt>Jiwa</dt><dd>${r[3]}</dd>`:''}${r[4]?`<dt>Jumlah</dt><dd>${rp(r[4])}</dd>`:''}<dt>Status</dt><dd>${r[5]?'Sudah diperiksa':'Sedang diperiksa'}</dd></dl></div>`).join('')
    :'<div class="msg warn"><b>Kuitansi belum ditemukan.</b><br>Periksa lagi nomor dan RT. Kuitansi baru biasanya dicatat malam hari, setelah pukul 21.00–22.00. Coba lagi besok, atau tanya panitia.</div>'}

/* ---------- pasang sebagai aplikasi (PWA) ---------- */
let ajak=null;const terpasang=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ajak=e;pasangInfo()});
addEventListener('appinstalled',()=>{ajak=null;const p=$('#pasang');if(p)p.innerHTML='<h2>Sudah terpasang</h2><p>Buka lewat ikon “ZIS Masjid” di layar perangkat Anda.</p>'});
function pasangInfo(){const p=$('#pasang');if(!p)return;p.hidden=terpasang();if(p.hidden)return;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  p.innerHTML=`<h2>Pasang di layar HP</h2><p>Supaya mudah dibuka lagi, halaman ini bisa dipasang seperti aplikasi. Gratis dan tidak lewat toko aplikasi.</p>`+(ajak?'<button class="pri big" id="pasangBtn">Pasang sekarang</button>'
    :ios?'<ol><li>Buka halaman ini di Safari.</li><li>Tekan tombol Bagikan (kotak dengan panah ke atas).</li><li>Pilih “Tambah ke Layar Utama”, lalu tekan “Tambah”.</li></ol>'
    :'<ol><li>Buka halaman ini di Chrome.</li><li>Tekan tombol titik tiga di pojok kanan atas.</li><li>Pilih “Instal aplikasi” atau “Tambahkan ke layar utama”.</li></ol>');
  if(ajak)$('#pasangBtn').onclick=async()=>{const a=ajak;ajak=null;a.prompt();await a.userChoice;pasangInfo()}}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e));

/* ---------- operator ---------- */
function buildOperator(){
  if(!S.amil||!amilList().some(a=>a.id===S.amil))S.amil=amilList()[0]?.id||'';
  const hd=hariOf(S.hari);
  $('#app').innerHTML=`<div class="wrap"><h2>Catat kuitansi Hari ${S.hari}</h2><p class="mut">${tglL(hd?.tanggal)}${S.cfg?.operator?'. Operator: '+esc(S.cfg.operator):''}</p>
  ${hd?.kunci?'<div class="msg warn" style="margin-bottom:1.2rem">🔒 Hari ini sudah dikunci Pak Didik. Kuitansi hanya bisa dilihat.</div>':''}
  ${bantu(['Ambil satu tumpukan kuitansi dari satu amil, lalu pilih nama amilnya.','Salin isi kuitansi dari atas ke bawah. Nomor berikutnya terisi sendiri.','Isi juga jumlah yang tertulis. Kalau berbeda dengan hitungan, akan muncul peringatan.','Kuitansi beras bisa dicatat dari foto di grup WA. Pilih “Foto di grup WA” di bagian “Ubah tanggal, tarif, atau sumber”.','Kalau tulisannya tidak jelas, centang “Perlu ditanyakan ke amil”.'])}
  <div class="cols form">
  <form id="kF" class="card anchor" autocomplete="off" novalidate>
    <div id="fOk" role="status" hidden style="margin:0 0 1.2rem"></div>
    <div class="lk"><h3><span>1</span>Buku amil</h3>
      <div class="flds"><div><label for="fA">Nama amil</label><select id="fA">${amilList().map(a=>`<option value="${esc(a.id)}"${a.id===S.amil?' selected':''}>${esc(a.nama)}</option>`).join('')}</select></div>
      <div><label for="fNo">Nomor kuitansi</label><input id="fNo" inputmode="numeric"></div></div>
      <div id="stack"></div>
      <details id="fMore"><summary>Ubah tanggal, tarif, atau sumber</summary><div class="flds"><div><label for="fTgl">Tanggal kuitansi</label><input id="fTgl" type="date" value="${esc(hd?.tanggal||today())}"></div><div><label for="fTarif">Tarif per jiwa</label>${money('fTarif')}</div>
      <div><label for="fSrc">Dibaca dari</label><select id="fSrc"><option value="kertas">Kertas kuitansi</option><option value="foto">Foto di grup WA</option></select></div></div></details></div>
    <div class="lk"><h3><span>2</span>Pembayar</h3>
      <div><label for="fNama">Sudah terima dari</label><input id="fNama"></div><div><label for="fAl">Alamat</label><input id="fAl"></div>
      <div class="flds" style="grid-template-columns:1fr 1fr"><div><label for="fRt">RT</label><input id="fRt" inputmode="numeric"></div><div><label for="fRw">RW</label><input id="fRw" inputmode="numeric" value="05"></div></div></div>
    <div class="lk"><h3><span>3</span>Isi kuitansi</h3>
      <div class="jw">${stepper('fUj','a. Fitrah uang','Berapa jiwa?')}${stepper('fBj','a. Fitrah beras','Berapa jiwa?')}</div>
      <div><label for="fMuz">Nama muzakki <small>Satu nama satu baris. Boleh dikosongkan.</small></label><textarea id="fMuz"></textarea></div>
      <div class="flds"><div><label for="fMaal">b. Zakat maal</label>${money('fMaal')}</div><div><label for="fInf">c. Infaq dan shodaqoh</label>${money('fInf')}</div></div></div>
    <div class="lk" style="padding-bottom:0"><h3><span>4</span>Cocokkan dan simpan</h3>
      <div class="calc" id="calc" aria-live="polite"></div>
      <div><label for="fTulis">Jumlah yang tertulis di kuitansi</label>${money('fTulis')}</div>
      <div id="fWarn" aria-live="polite"></div>
      <label class="chk"><input type="checkbox" id="fCek"> Perlu ditanyakan ke amil</label>
      <button class="pri big" id="fSave"${hd?.kunci?' disabled':''}>Simpan kuitansi</button><button type="button" id="fReset">Kosongkan isian</button>
      <div id="fMsg" role="alert" hidden></div></div></form>
  <section class="card anchor" id="listBox"><h2 id="listH"></h2><div class="tw"><table class="stack"><thead><tr><th>Nomor</th><th>RT / RW</th><th>Jiwa</th><th>Jumlah</th><th>Status</th><th></th></tr></thead><tbody id="kList"></tbody></table></div></section></div></div>`;
  const f=$('#kF');
  $('#fA').onchange=async()=>{const v=$('#fA').value;if(S.edit&&!await leaveOk()){$('#fA').value=S.amil;return}S.amil=v;ls.set('zis-amil',v);if(S.edit){S.edit=null;resetForm(true)}else $('#fNo').value=pad(nextNo());refreshOperator()};
  $('#fTgl').onchange=()=>{$('#fTarif').value=tarifFor($('#fTgl').value).toLocaleString('id-ID');upCalc()};
  f.addEventListener('input',upCalc);
  pasangStep(f,upCalc);
  /* Enter pindah ke isian berikutnya, supaya kuitansi tidak tersimpan sebelum lengkap. */
  f.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches('input,select'))return;e.preventDefault();
    const els=[...f.querySelectorAll('input,select,textarea,#fSave')].filter(x=>x.offsetParent&&!x.disabled);els[els.indexOf(e.target)+1]?.focus()});
  $('#fReset').onclick=async()=>{if(dirty()&&!await ask('Kosongkan isian?','Semua yang sudah diketik di kuitansi ini akan dihapus.','Ya, kosongkan',true))return;S.edit=null;resetForm(true);f.scrollIntoView({block:'start'})};
  f.onsubmit=e=>{e.preventDefault();saveK()};
  resetForm(true)}
function nextNo(){const ks=kList().filter(k=>k.a===S.amil);return ks.length?Math.max(...ks.map(k=>k.no))+1:1}
function resetForm(full){
  for(const id of ['fNama','fAl','fRt','fBj','fUj','fMuz','fMaal','fInf','fTulis'])$('#'+id).value='';
  $('#fNo').value=pad(nextNo());$('#fCek').checked=false;$('#fSave').textContent='Simpan kuitansi';
  const t=$('#fTgl');if(full){t.value=hariOf(S.hari)?.tanggal||today();$('#fMsg').hidden=$('#fOk').hidden=true}$('#fTarif').value=tarifFor(t.value).toLocaleString('id-ID');$('#fRw').value='05';upCalc()}
function formK(){const muz=$('#fMuz').value.split('\n').map(s=>s.trim()).filter(Boolean);
  return{a:$('#fA').value,no:num($('#fNo').value),h:S.hari,tgl:$('#fTgl').value,nama:$('#fNama').value.trim(),alamat:$('#fAl').value.trim(),rt:$('#fRt').value.trim(),rw:$('#fRw').value.trim(),
  bj:num($('#fBj').value),uj:num($('#fUj').value),tarif:num($('#fTarif').value),maal:num($('#fMaal').value),infaq:num($('#fInf').value),tulis:$('#fTulis').value.trim()?num($('#fTulis').value):null,muz,src:$('#fSrc').value,cek:$('#fCek').checked,batal:false}}
function warnK(k){const w=[],v=kv(k),id=k.a+'-'+pad(k.no),ex=S.k[id];
  if(ex&&S.edit!==id)w.push(`Nomor ${pad(k.no)} di buku ${esc(amilName(k.a))} sudah tercatat (Hari ${ex.h}, ${esc(ex.nama)}).`);
  if(k.tulis!==null&&k.tulis!==v.tot)w.push(`Tertulis ${rp(k.tulis)}, tetapi hitungannya ${rp(v.tot)}. Periksa lagi kuitansinya.`);
  const j=k.bj+k.uj;if(k.muz.length&&j&&k.muz.length!==j)w.push(`Ada ${k.muz.length} nama muzakki, tetapi tertulis ${j} jiwa.`);
  if(k.uj&&k.tarif!==tarifFor(k.tgl))w.push(`Tarif ${rp(k.tarif)} berbeda dari pengaturan (${rp(tarifFor(k.tgl))}).`);
  if(k.tgl&&hariOf(k.h)?.tanggal&&k.tgl!==hariOf(k.h).tanggal)w.push(`Tanggal kuitansi ${tglID(k.tgl)} berbeda dari tanggal Hari ${k.h}.`);
  return w}
function upCalc(){const k=formK(),v=kv(k),w=warnK(k);
  $('#calc').innerHTML=`Jumlah menurut hitungan<div class="fig">${rp(v.tot)}</div>${k.uj?`<div>Fitrah uang: ${k.uj} jiwa × ${rp(k.tarif)} = ${rp(v.fu)}</div>`:''}${k.bj?`<div>Fitrah beras: ${k.bj} jiwa × ${liter()} liter = ${fmtL(v.lt)}</div>`:''}`;
  $('#fWarn').innerHTML=(k.tulis!==null&&k.tulis===v.tot?'<div class="msg ok" style="margin-top:0">✅ Sama dengan yang tertulis di kuitansi.</div>':'')+w.map(x=>`<div class="msg warn">⚠️ ${x}</div>`).join('')}
async function saveK(){const k=formK(),id=k.a+'-'+pad(k.no),btn=$('#fSave');$('#fMsg').hidden=true;
  if(!k.no||!k.nama){note('#fMsg',!k.no?'Nomor kuitansi belum diisi.':'Nama pembayar belum diisi (langkah 2).','warn');$(!k.no?'#fNo':'#fNama').focus();return}
  if(S.k[id]&&S.edit!==id){note('#fMsg',`Nomor ${pad(k.no)} di buku ${amilName(k.a)} sudah ada. Untuk memperbaikinya, tekan “Ubah” di daftar kuitansi.`,'warn');return}
  if(hariOf(k.h)?.kunci){note('#fMsg','Hari ini sudah dikunci.','warn');return}
  if(!kv(k).tot&&!k.bj&&!await ask('Kuitansi masih kosong','Belum ada jumlah jiwa, zakat maal, atau infaq. Tetap disimpan?','Ya, simpan'))return;
  btn.disabled=true;const old=S.edit;if(old&&S.k[old])k.batal=!!S.k[old].batal;
  const ok=await write(async()=>{await S.db.doc('kuitansi/'+id).set({...k,by:S.email,at:Date.now()});if(old&&old!==id)await S.db.doc('kuitansi/'+old).delete()},`✅ Tersimpan: ${amilName(k.a)} nomor ${pad(k.no)}, ${rp(kv(k).tot)}${k.bj?' + '+fmtL(kv(k).lt)+' beras':''}`,'#fMsg');
  btn.disabled=false;if(ok){log(`${old?'Ubah':'Catat'} kuitansi ${amilName(k.a)} No. ${pad(k.no)} (${rp(kv(k).tot)})`);if(!$('#kF'))return;
    const t=$('#fMsg').textContent;S.edit=null;resetForm(false);$('#fMsg').hidden=true;note('#fOk',t,'ok');$('#kF').scrollIntoView({block:'start'});$('#fNama').focus({preventScroll:true})}}
async function loadK(id){const k=S.k[id];if(!k||!await leaveOk())return;S.edit=id;
  $('#fA').value=k.a;S.amil=k.a;$('#fNo').value=pad(k.no);$('#fTgl').value=k.tgl||'';$('#fSrc').value=k.src||'kertas';$('#fNama').value=k.nama||'';$('#fAl').value=k.alamat||'';$('#fRt').value=k.rt||'';$('#fRw').value=k.rw||'';
  $('#fBj').value=k.bj||'';$('#fUj').value=k.uj||'';$('#fTarif').value=(k.tarif||0).toLocaleString('id-ID');$('#fMaal').value=k.maal?k.maal.toLocaleString('id-ID'):'';$('#fInf').value=k.infaq?k.infaq.toLocaleString('id-ID'):'';
  $('#fTulis').value=k.tulis!=null?k.tulis.toLocaleString('id-ID'):'';$('#fMuz').value=(k.muz||[]).join('\n');$('#fCek').checked=!!k.cek;$('#fSave').textContent='Simpan perubahan';$('#fMsg').hidden=true;
  note('#fOk',`Sedang mengubah kuitansi nomor ${pad(k.no)}. Perbaiki isinya, lalu tekan “Simpan perubahan”.`,'info');upCalc();$('#kF').scrollIntoView({block:'start'})}
async function toggleBatal(id){const k=S.k[id];if(!k||hariOf(k.h)?.kunci)return;
  if(!k.batal&&!await ask(`Batalkan kuitansi ${pad(k.no)}?`,`Kuitansi atas nama ${k.nama} tidak akan dihitung lagi. Nanti masih bisa dipulihkan.`,'Ya, batalkan',true))return;
  if(await write(()=>S.db.doc('kuitansi/'+id).update({batal:!k.batal,at:Date.now()}),'','#fMsg')){if($('#fMsg'))$('#fMsg').hidden=true;log(`${k.batal?'Pulihkan':'Batalkan'} kuitansi ${amilName(k.a)} No. ${pad(k.no)}`)}else $('#fMsg')?.scrollIntoView({block:'center'})}
function kRows(ks,actions){return ks.map(k=>{const v=kv(k),id=k.a+'-'+pad(k.no),wn=k.tulis!=null&&k.tulis!==v.tot;
  return`<tr><td class="t"><span>${pad(k.no)} · ${esc(k.nama)}</span></td><td>${esc(k.rt)||'–'} / ${esc(k.rw)||'–'}</td><td class="n">${(k.uj||0)+(k.bj||0)}${k.bj?' ('+k.bj+' beras)':''}</td><td class="n"><b>${k.batal?'<s>'+rp(v.fu+(k.maal||0)+(k.infaq||0))+'</s>':rp(v.tot)}</b></td>
  <td>${k.batal?pill('wait','Dibatalkan'):wn?pill('warn','⚠️ Jumlah beda'):k.cek?pill('wait','Perlu ditanyakan'):pill('ok','✅ Tercatat')}</td>
  <td class="nl">${actions?`<div class="acts"><button data-ed="${esc(id)}">Ubah</button><button data-bt="${esc(id)}">${k.batal?'Pulihkan':'Batalkan'}</button></div>`:''}</td></tr>`}).join('')}
function refreshOperator(){if(!$('#kF'))return build();
  const ks=kOf(S.hari,S.amil),r=rekon(S.hari,S.amil),g=gaps(S.amil),lock=hariOf(S.hari)?.kunci,n=ks.filter(k=>!k.batal).length;
  $('#listH').textContent=`Kuitansi ${amilName(S.amil)}, Hari ${S.hari}`;
  $('#stack').innerHTML=`<p>Sudah dicatat hari ini: <b>${n} kuitansi, ${rp(r.kt)}${r.lt?' + '+fmtL(r.lt)+' beras':''}</b></p>${g.length?`<div class="msg warn">⚠️ Nomor yang terlewat di buku ini: <b>${g.slice(0,15).map(pad).join(', ')}${g.length>15?', …':''}</b></div>`:''}${ks.length?'<button type="button" id="toList" style="margin-top:.8rem">Lihat daftar kuitansi</button>':''}`;
  if($('#toList'))$('#toList').onclick=()=>$('#listBox').scrollIntoView({block:'start'});
  $('#kList').innerHTML=kRows([...ks].reverse(),!lock)||'<tr><td class="nl">Belum ada kuitansi dari amil ini.</td></tr>';
  $('#kList').querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>loadK(b.dataset.ed));
  $('#kList').querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>toggleBatal(b.dataset.bt));
  if(!S.edit&&document.activeElement!==$('#fNo')&&!$('#fNama').value)$('#fNo').value=pad(nextNo());
  upCalc()}

/* ---------- Pak Didik ---------- */
function buildDidik(){const tabs=[['ba','Isi berita acara'],['rekon','Cocokkan'],['log','Riwayat'],['set','Pengaturan']];
  $('#app').innerHTML=`<div class="wrap"><div class="sub" role="group" aria-label="Menu Pak Didik">${tabs.map(t=>`<button id="sub-${t[0]}" data-s="${t[0]}" aria-pressed="${S.sub===t[0]}">${t[1]}</button>`).join('')}</div><div id="dv"></div></div>`;
  $('#app').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.sub=b.dataset.s;ls.set('zis-sub',S.sub);buildDidik();refreshDidik()});
  if(S.sub==='ba')buildBA();else if(S.sub==='set')buildSet();else if(S.sub==='log')$('#dv').innerHTML='<h2>Riwayat kegiatan</h2><div class="tw"><table class="stack"><thead><tr><th>Kegiatan</th><th>Waktu</th><th>Oleh</th></tr></thead><tbody id="logB"></tbody></table></div>';
  else $('#dv').innerHTML=bantu(['Periksa amil yang bertanda ⚠️ dengan menekan “Lihat”.','Kalau salah ketik, betulkan berita acara atau minta Operator membetulkan kuitansinya.','Kalau selisihnya memang ada, pilih penyebabnya lalu tekan “Tandai sudah selesai”.','Setelah semua beres, kunci hari itu. Di halaman jamaah, angkanya berubah menjadi “Sudah diperiksa”.'])+'<div class="stackv"><div id="rkTop"></div><section class="card"><h3>Hasil per amil</h3><div class="tw"><table class="stack wide"><thead><tr><th>Amil</th><th>Nomor kuitansi</th><th class="n">Menurut kuitansi</th><th class="n">Menurut berita acara</th><th class="n">Selisih</th><th>Hasil</th><th></th></tr></thead><tbody id="rkB"></tbody></table></div></section><div id="rkDet" class="anchor" hidden></div><div id="rkLock"></div></div>'}
function refreshDidik(){if(!$('#dv'))return build();
  if(S.sub==='rekon')refreshRekon();else if(S.sub==='ba')refreshBA();else if(S.sub==='log')$('#logB').innerHTML=S.log.map(l=>`<tr><td class="nl" style="padding-top:0"><b>${esc(l.act)}</b></td><td>${new Date(l.t).toLocaleString('id-ID',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</td><td>${esc(l.role)}</td></tr>`).join('')||'<tr><td class="nl">Belum ada kegiatan.</td></tr>'}
function refreshRekon(){const h=S.hari,hd=hariOf(h),rs=amilList().map(a=>({a,...rekon(h,a.id)}));
  const kt=rs.reduce((s,r)=>s+r.kt,0),bt=rs.reduce((s,r)=>s+(r.b?.jumlah||0),0),lt=rs.reduce((s,r)=>s+r.lt,0),nw=rs.filter(r=>r.st==='warn').length,nt=rs.filter(r=>r.st==='wait').length,isi=rs.some(r=>r.st!=='none');
  $('#rkTop').innerHTML=`<h2>Cocokkan Hari ${h}</h2><p class="mut">${tglL(hd?.tanggal)}</p>
  <div class="msg ${hd?.kunci?'ok':nw?'warn':nt||!isi?'info':'ok'}" style="margin:0 0 1rem"><b>${hd?.kunci?'🔒 Hari ini sudah dikunci.':nw?`⚠️ ${nw} amil masih ada selisih. Tekan “Lihat” untuk memeriksa.`:nt?`⏳ ${nt} amil belum lengkap. Tunggu kuitansi atau berita acaranya masuk.`:isi?'✅ Semua sudah cocok. Hari ini bisa dikunci.':'Belum ada kuitansi atau berita acara untuk hari ini.'}</b></div>
  <div class="kpi"><div class="card"><div>Menurut kuitansi</div><div class="fig">${rp(kt)}</div></div><div class="card"><div>Menurut berita acara</div><div class="fig">${rp(bt)}</div></div>
  <div class="card"><div>Selisih</div><div class="fig" style="color:var(--${kt-bt?'warn':'ok'})">${rp(kt-bt)}</div></div><div class="card"><div>Beras di kuitansi</div><div class="fig">${fmtL(lt)}</div></div></div>`;
  $('#rkB').innerHTML=rs.map(r=>`<tr${r.st==='none'?' class="kos"':''}><td class="t">${esc(r.a.nama)}</td><td>${r.minNo!==null?`<span>${r.minNo===r.maxNo?pad(r.minNo):pad(r.minNo)+'–'+pad(r.maxNo)} (${r.ks.length} lembar)</span>`:'–'}${r.noWarn?pill('warn','⚠️ Di BA: '+pad(r.b.noTerakhir)):''}</td><td class="n">${r.ks.length?rp(r.kt):'–'}</td><td class="n">${r.b?rp(r.b.jumlah):'–'}</td><td class="n">${r.sel===null||r.st==='wait'?'–':rp(r.sel)}</td><td class="hs">${r.st==='none'?'Belum ada isi':pill(r.st,r.lab)}</td><td class="nl">${r.st==='none'?'':`<div class="acts"><button data-op="${esc(r.a.id)}">Lihat</button></div>`}</td></tr>`).join('');
  $('#rkB').querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{S.open=b.dataset.op;S.draft=null;refreshRekon();$('#rkDet').scrollIntoView({block:'start'})});
  const det=$('#rkDet');det.hidden=!S.open;
  if(S.open){const a=S.open,r=rekon(h,a),g=gaps(a),fa=document.activeElement?.id,D=S.draft;
    if(!['rkPen','rkCat'].includes(fa)||!$('#rkCat')){det.innerHTML=`<section class="card"><h2>${esc(amilName(a))}, Hari ${h}</h2>
    <p>Menurut kuitansi: <b>${rp(r.kt)}</b><br>Menurut berita acara: <b>${r.b?rp(r.b.jumlah):'belum ada'}</b>${r.b?.noTerakhir?' (nomor terakhir '+pad(r.b.noTerakhir)+')':''}</p>
    ${r.sel?`<div class="msg warn"><b>${r.sel>0?`Uang di berita acara kurang ${rp(r.sel)} dari kuitansi.`:`Uang di berita acara lebih ${rp(-r.sel)} dari kuitansi.`}</b></div>`:''}
    ${g.length?`<div class="msg warn">Nomor yang terlewat di buku ini: ${g.map(pad).join(', ')}</div>`:''}
    ${r.ks.filter(k=>k.tulis!=null&&k.tulis!==kv(k).tot).map(k=>`<div class="msg warn">Nomor ${pad(k.no)}: tertulis ${rp(k.tulis)}, hitungan ${rp(kv(k).tot)}</div>`).join('')}
    ${kList().filter(k=>k.a===a&&k.h!==h&&hariOf(h)?.tanggal&&k.tgl===hariOf(h).tanggal).map(k=>`<div class="msg warn">Nomor ${pad(k.no)} bertanggal hari ini, tetapi dicatat di Hari ${k.h}</div>`).join('')}
    ${r.ks.length?`<h3 style="margin-top:1.3rem">Daftar kuitansi</h3><div class="tw"><table class="stack wide"><thead><tr><th>Nomor</th><th>RT / RW</th><th class="n">Jiwa</th><th class="n">Jumlah</th><th>Status</th><th></th></tr></thead><tbody>${kRows(r.ks,false)}</tbody></table></div>`:''}
    ${r.st==='warn'||r.r?.selesai?`<h3 style="margin-top:1.3rem">Selesaikan selisih</h3>${r.r?.selesai?`<div class="msg ok" style="margin:0 0 1rem">✅ Sudah ditandai selesai. Penyebab: ${esc(r.r.penyebab)}</div>`:''}<div class="flds"><div><label for="rkPen">Penyebabnya</label><select id="rkPen">${['Kuitansi belum diinput','Salah ketik operator','Salah hitung di berita acara','Salah tanggal / hari','Uang kurang','Uang lebih','Lainnya'].map(p=>`<option${(D?.pen??r.r?.penyebab)===p?' selected':''}>${p}</option>`).join('')}</select></div><div><label for="rkCat">Catatan</label><input id="rkCat" value="${esc(D?.cat??r.r?.catatan??'')}"></div></div>
    <div class="row" style="margin-top:1rem"><button class="pri" id="rkSv">${r.r?.selesai?'Simpan catatan':'Tandai sudah selesai'}</button>${r.r?.selesai?'<button id="rkUn">Buka lagi</button>':''}</div><div id="rkMsg" role="status" hidden></div>`:''}
    <button id="rkX" style="margin-top:1.3rem">Tutup rincian</button></section>`;
    $('#rkX').onclick=()=>{S.open=null;refreshRekon();$('#rkB').scrollIntoView({block:'start'})};
    const dr=()=>{S.draft={pen:$('#rkPen').value,cat:$('#rkCat').value}};if($('#rkPen')){$('#rkPen').onchange=dr;$('#rkCat').oninput=dr}
    const sv=$('#rkSv');if(sv)sv.onclick=()=>{const pen=$('#rkPen').value,cat=$('#rkCat').value.trim();write(()=>S.db.doc('rekon/h'+h+'-'+a).set({selesai:true,penyebab:pen,catatan:cat,at:Date.now()}),'Selisih ditandai sudah selesai.','#rkMsg').then(ok=>{if(ok){S.draft=null;log(`Selisih ${amilName(a)} Hari ${h} selesai: ${pen}`)}})};
    const un=$('#rkUn');if(un)un.onclick=()=>write(()=>S.db.doc('rekon/h'+h+'-'+a).delete(),'Dibuka lagi.','#rkMsg')}}
  else det.innerHTML='';
  const lk=$('#rkLock'),open=nw+nt,key=h+'|'+!!hd?.kunci,al0=lk.dataset.k===key?$('#lkAl')?.value||'':'';
  if(document.activeElement?.id!=='lkAl'||lk.dataset.k!==key){lk.dataset.k=key;lk.innerHTML=`<section class="card">${hd?.kunci?`<h3>🔒 Hari ${h} sudah dikunci</h3><p>Di halaman jamaah, angka hari ini tertulis “Sudah diperiksa”.</p><label for="lkAl">Alasan membuka kunci</label><input id="lkAl"><button id="lkBtn" style="margin-top:1rem">Buka kunci</button>`:
  `<h3>Kunci Hari ${h}</h3><p>${open?`Masih ada ${open} amil yang belum cocok atau belum lengkap. Kalau tetap mau dikunci, tulis alasannya.`:'Setelah dikunci, kuitansi dan berita acara hari ini tidak bisa diubah.'}</p>${open?'<label for="lkAl">Alasan</label><input id="lkAl">':''}<button class="pri big" id="lkBtn" style="margin-top:1rem">🔒 Kunci Hari ${h}</button>`}<div id="lkMsg" role="status" hidden></div></section>`;if($('#lkAl'))$('#lkAl').value=al0}
  const lb=$('#lkBtn');if(lb)lb.onclick=async()=>{const al=$('#lkAl')?.value.trim()||'',un=!!hd?.kunci;if((un||open)&&!al){note('#lkMsg','Tulis alasannya dulu.','warn');$('#lkAl')?.focus();return}
    if(!await ask(un?`Buka kunci Hari ${h}?`:`Kunci Hari ${h}?`,un?'Kuitansi dan berita acara hari ini bisa diubah lagi.':`Jumlah berita acara ${rp(bt)}. Setelah dikunci, isinya tidak bisa diubah.`,un?'Ya, buka kunci':'Ya, kunci'))return;
    const hari=hariList().map(x=>x.n===h?{...x,kunci:!un}:x);write(()=>S.db.doc('config/main').update({hari}),un?'Kunci sudah dibuka.':'Hari sudah dikunci.','#lkMsg').then(ok=>ok&&log(`${un?'Buka kunci':'Kunci'} Hari ${h}${al?': '+al:''}`))}}
function buildBA(){const h=S.hari,x=hariOf(h)?.kunci?'disabled':'';S.baP={};$('#dv').innerHTML=`<h2>Isi berita acara Hari ${h}</h2><p class="mut">${tglL(hariOf(h)?.tanggal)}</p>
  ${bantu(['Satu berita acara untuk satu amil setiap hari.','Beras tidak ditulis di sini, karena dihitung dari kuitansi.','“Cocok” berarti sama dengan jumlah kuitansi yang dicatat Operator.','Kalau ada selisih, buka menu Cocokkan untuk melihat rinciannya.'])}
  ${x?'<div class="msg warn" style="margin-bottom:1.2rem">🔒 Hari ini sudah dikunci. Buka kuncinya dulu di menu Cocokkan kalau perlu mengubah.</div>':'<p>Ketik jumlah Rupiah dari berita acara setiap amil, lalu tekan Simpan.</p>'}
  <section class="card">${amilList().map(a=>`<div class="ba"><h3 class="nm" style="margin:0">${esc(a.nama)}</h3><div><label for="ba-${esc(a.id)}">Jumlah uang</label>${money('ba-'+esc(a.id),`data-a="${esc(a.id)}" ${x}`)}</div><div><label for="bn-${esc(a.id)}">Nomor terakhir <small>Boleh kosong</small></label><input id="bn-${esc(a.id)}" data-a="${esc(a.id)}" inputmode="numeric" autocomplete="off" ${x}></div><button class="pri" data-sv="${esc(a.id)}" ${x}>Simpan</button><div class="bs" id="bs-${esc(a.id)}" role="status" hidden></div></div>`).join('')}</section>`;
  $('#dv').querySelectorAll('input[data-a]').forEach(i=>{i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();i.blur()}});i.addEventListener('change',()=>saveBA(i.dataset.a))});
  $('#dv').querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>saveBA(b.dataset.sv,true))}
async function saveBA(a,klik){const h=S.hari,id='h'+h+'-'+a,j=$('#ba-'+a).value.trim(),n=$('#bn-'+a).value.trim(),bs='#bs-'+a,p=S.ba[id];
  if(!j){if(!p){if(klik)note(bs,'Isi jumlah uangnya dulu.','warn');return}
    if(!klik)return note(bs,'Jumlah dikosongkan. Tekan Simpan kalau berita acara ini memang mau dihapus.','warn');
    if(!await ask(`Hapus berita acara ${amilName(a)}?`,`Yang tersimpan sekarang ${rp(p.jumlah)}.`,'Ya, hapus',true)){$('#ba-'+a).value=p.jumlah.toLocaleString('id-ID');refreshBA();return}
    if(await write(()=>S.db.doc('ba/'+id).delete(),'Berita acara dihapus.',bs)){S.baP[id]=null;log(`Hapus BA ${amilName(a)} Hari ${h}`)}return}
  const d={a,h,tanggal:hariOf(h)?.tanggal||today(),jumlah:num(j),noTerakhir:n?num(n):null,by:S.email,at:Date.now()},sig=d.jumlah+'|'+d.noTerakhir;
  if((p&&p.jumlah===d.jumlah&&p.noTerakhir===d.noTerakhir)||S.baP[id]===sig)return;S.baP[id]=sig;
  if(await write(()=>S.db.doc('ba/'+id).set(d),'✅ Tersimpan.',bs)){log(`BA ${amilName(a)} Hari ${h}: ${rp(d.jumlah)}`);soon()}S.baP[id]=null}
function refreshBA(){const h=S.hari;for(const a of amilList()){const b=S.ba['h'+h+'-'+a.id],i=$('#ba-'+a.id),n=$('#bn-'+a.id),s=$('#bs-'+a.id);if(!i)continue;
  const same=b&&num(i.value)===b.jumlah&&(n.value?num(n.value):null)===(b.noTerakhir||null),fokus=document.activeElement===i||document.activeElement===n;
  if(!fokus&&!S.baP['h'+h+'-'+a.id]&&(b||i.dataset.ada)){i.value=b?b.jumlah.toLocaleString('id-ID'):'';n.value=b?.noTerakhir?pad(b.noTerakhir):''}
  i.dataset.ada=b?'1':'';
  if(b&&(same||!fokus)&&num(i.value)===b.jumlah){const r=rekon(h,a.id);s.hidden=false;s.className='bs msg '+(r.st==='wait'?'info':r.st);
    s.textContent='Tersimpan '+rp(b.jumlah)+'. '+(r.st==='ok'?r.lab+' dengan kuitansi.':r.st==='warn'?`⚠️ Beda ${rp(Math.abs(r.sel))} dengan kuitansi. Buka menu Cocokkan.`:'⏳ Menunggu kuitansi dicatat.')}
  else if(!b&&s.classList.contains('ok'))s.hidden=true}}
function buildSet(){const c=S.cfg;$('#dv').innerHTML=`<form id="setF" class="stackv" autocomplete="off"><h2 style="margin:0">Pengaturan</h2>
  <section class="card"><h3>Nama 10 amil</h3><p>Setiap amil memegang buku kuitansi sendiri, mulai dari nomor 001.</p><div class="flds">${c.amil.map((a,i)=>`<div><label for="sA${i}">Buku ${i+1}</label><input id="sA${i}" value="${esc(a.nama)}"></div>`).join('')}</div></section>
  <section class="card"><h3>Operator</h3><label for="sOp">Nama yang mencatat kuitansi</label><input id="sOp" value="${esc(c.operator||'')}"></section>
  <section class="card"><h3>Tarif zakat fitrah</h3><ul>${c.tarif.map(t=>`<li><b>${rp(t.rp)}</b> per jiwa, mulai ${tglID(t.mulai)}</li>`).join('')}</ul>
  <div class="flds"><div><label for="sTr">Tarif baru <small>Kosongkan kalau tidak berubah</small></label>${money('sTr')}</div><div><label for="sTm">Berlaku mulai</label><input id="sTm" type="date" value="${today()}"></div><div><label for="sL">Beras per jiwa (liter)</label><input id="sL" inputmode="decimal" value="${liter()}"></div></div></section>
  <section class="card"><h3>Tanggal pengumpulan</h3><div class="flds">${c.hari.map((h,i)=>`<div><label for="sH${i}">Hari ${h.n}${h.kunci?' 🔒':''}</label><input id="sH${i}" type="date" value="${esc(h.tanggal)}"></div>`).join('')}</div><button type="button" id="sAdd" style="margin-top:1rem">+ Tambah hari</button></section>
  <button class="pri big">Simpan pengaturan</button><div id="setMsg" role="status" hidden></div></form>`;
  const ambil=()=>{const c=S.cfg,tr=num($('#sTr').value),tm=$('#sTm').value||today();return{operator:$('#sOp').value.trim(),amil:c.amil.map((a,i)=>({...a,nama:$('#sA'+i)?.value.trim()||a.nama})),
    liter:parseFloat($('#sL').value.replace(',','.'))||3.5,hari:c.hari.map((h,i)=>({...h,tanggal:$('#sH'+i)?.value||h.tanggal})),tarif:tr?[...c.tarif.filter(t=>t.mulai!==tm),{rp:tr,mulai:tm}]:c.tarif}};
  const simpan=(nc,msg)=>{const tr=num($('#sTr').value),tm=$('#sTm').value;return write(()=>S.db.doc('config/main').update(nc),msg,'#setMsg').then(ok=>{if(!ok)return;log('Ubah pengaturan'+(tr?` (tarif ${rp(tr)} mulai ${tglID(tm)})`:''));
    setTimeout(()=>{if(S.sub!=='set'||!$('#setF'))return;const y=scrollY,t=$('#setMsg').textContent;buildSet();note('#setMsg',t,'ok');scrollTo(0,y)},300)})};
  $('#sAdd').onclick=()=>{const nc=ambil(),last=nc.hari[nc.hari.length-1];nc.hari.push({n:(last?.n||0)+1,tanggal:last?addDays(last.tanggal,1):today(),kunci:false});simpan(nc,`Hari ${(last?.n||0)+1} ditambahkan.`)};
  $('#setF').onsubmit=e=>{e.preventDefault();simpan(ambil(),'✅ Pengaturan tersimpan.')}}

/* ---------- login ---------- */
function buildLogin(){$('#app').innerHTML=`<div class="wrap"><form id="lgF" class="card stackv login"><div><h2>Masuk panitia</h2><p>Khusus Operator dan Pak Didik. Jamaah tidak perlu masuk.</p></div>
  <div><label for="lgE">Email</label><input id="lgE" type="email" autocomplete="username" autocapitalize="none" required></div>
  <div><label for="lgP">Kata sandi</label><input id="lgP" type="password" autocomplete="current-password" required><label class="chk" style="font-weight:400"><input type="checkbox" id="lgS"> Tampilkan kata sandi</label></div>
  <button class="pri big">Masuk</button><div id="lgMsg" role="status" hidden style="margin:0"></div></form></div>`;
  $('#lgS').onchange=e=>$('#lgP').type=e.target.checked?'text':'password';
  $('#lgF').onsubmit=async e=>{e.preventDefault();if(!FB.signIn){note('#lgMsg','Belum terhubung. Tunggu sebentar, lalu coba lagi.','warn');return}note('#lgMsg','Memeriksa…','info');
    try{await FB.signIn($('#lgE').value.trim(),$('#lgP').value)}catch(err){const c=err?.code||'';note('#lgMsg',/invalid|wrong|user-not-found/.test(c)?'Email atau kata sandi salah. Coba periksa lagi.':/network/.test(c)?'Tidak ada sambungan internet.':/too-many/.test(c)?'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.':'Gagal masuk ('+(c||'coba lagi')+').','warn')}}}
$('#r-logout').onclick=async()=>{if(!await leaveOk())return;if(pubTimer)await Promise.race([flushPub(),new Promise(r=>setTimeout(r,4000))]);FB.signOut?.()};

/* ---------- data (Firebase) ---------- */
let rq=0;function soon(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;refresh()})}
const FB={};let unsubs=[];
function wrapDoc(s){return{id:s.id,exists:s.exists(),data:()=>s.data(),metadata:s.metadata}}
function makeDb(f,fs){
  const doc=p=>{const r=f.doc(fs,p);return{id:r.id,path:p,set:d=>f.setDoc(r,d),update:d=>f.updateDoc(r,d),delete:()=>f.deleteDoc(r),get:async()=>wrapDoc(await f.getDoc(r)),
    onSnapshot:(n,e)=>f.onSnapshot(r,{includeMetadataChanges:true},s=>n(wrapDoc(s)),e)}};
  const q=(col,cons)=>({orderBy:(x,d)=>q(col,[...cons,f.orderBy(x,d||'asc')]),limit:n=>q(col,[...cons,f.limit(n)]),
    onSnapshot:(n,e)=>f.onSnapshot(f.query(f.collection(fs,col),...cons),{includeMetadataChanges:true},s=>n({docs:s.docs.map(wrapDoc),size:s.size,empty:s.empty,metadata:s.metadata}),e)});
  return{doc,collection:col=>({...q(col,[]),path:col,doc:id=>doc(col+'/'+(id||f.doc(f.collection(fs,col)).id)),add:d=>f.addDoc(f.collection(fs,col),d)})}}
function coll(path,fn,key){return S.db.collection(path).onSnapshot(s=>{fn(s);if(!s.metadata.fromCache){const baru=!S.ready[key];S.ready[key]=1;if(baru&&key==='k')schedulePub()}soon()},e=>{console.warn(path,e);S.ready[key]=1;soon()})}
function subPanitia(){unsubs.forEach(u=>u());unsubs=[];S.ready={};S.k={};S.ba={};S.rk={};S.log=[];
  if(!S.myRole){S.cfg=null;build();return}
  const tm=setTimeout(()=>{S.stale=true;if(S.cfg===undefined)S.cfg=null;build()},10000);
  S.cfg=undefined;
  unsubs.push(S.db.doc('config/main').onSnapshot(s=>{const was=S.cfg;S.cfg=s.exists?s.data():(s.metadata.fromCache?was??undefined:null);if(!s.metadata.fromCache){clearTimeout(tm);S.stale=false;if(!S.ready.cfg){S.ready.cfg=1;schedulePub()}}
    const struct=JSON.stringify([was?.amil,was?.hari?.map(h=>[h.n,h.tanggal]),was?.tarif])!==JSON.stringify([S.cfg?.amil,S.cfg?.hari?.map(h=>[h.n,h.tanggal]),S.cfg?.tarif]);
    if(was===undefined||was===null||(struct&&!(S.role==='didik'&&S.sub==='set')))build();else soon()},e=>{clearTimeout(tm);console.warn(e);S.cfg=null;build()}));
  unsubs.push(coll('kuitansi',s=>{S.k={};for(const d of s.docs)S.k[d.id]=d.data()},'k'));
  unsubs.push(coll('ba',s=>{S.ba={};for(const d of s.docs)S.ba[d.id]=d.data()},'ba'));
  unsubs.push(coll('rekon',s=>{S.rk={};for(const d of s.docs)S.rk[d.id]=d.data()},'rk'));
  unsubs.push(S.db.collection('log').orderBy('t','desc').limit(40).onSnapshot(s=>{S.log=s.docs.map(d=>d.data());soon()},()=>{}))}
async function start(){
  build();
  let cfgMod;try{cfgMod=await import('./firebase-config.js')}catch(e){}
  const c=cfgMod?.firebaseConfig;
  if(!c||!c.apiKey||c.apiKey.startsWith('ISI_')){$('#app').innerHTML='<div class="wrap"><div class="card"><h2>Firebase belum diatur</h2><p>Isi file <b>firebase-config.js</b> dengan konfigurasi project Firebase. Langkahnya ada di README repo ini.</p></div></div>';return}
  const V='10.12.2',base='https://www.gstatic.com/firebasejs/'+V+'/';
  const [app,fsm,au]=await Promise.race([Promise.all([import(base+'firebase-app.js'),import(base+'firebase-firestore.js'),import(base+'firebase-auth.js')]),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),25000))]);
  const fa=app.initializeApp(c);
  let fs;try{fs=fsm.initializeFirestore(fa,{localCache:fsm.persistentLocalCache({tabManager:fsm.persistentMultipleTabManager()})})}catch(e){fs=fsm.getFirestore(fa)}
  const auth=au.getAuth(fa);
  S.db=makeDb(fsm,fs);
  FB.signIn=(e,p)=>au.signInWithEmailAndPassword(auth,e,p);FB.signOut=()=>au.signOut(auth);
  S.db.doc('public/summary').onSnapshot(s=>{S.pub=s.exists?s.data():null;S.pubSt=s.exists?'ok':s.metadata.fromCache?(S.pubSt==='err'?'err':'load'):'none';soon()},e=>{console.warn(e);S.pubSt='err';soon()});
  setTimeout(()=>{if(S.pubSt==='load'){S.pubSt='err';soon()}},12000);
  S.db.doc('public/cek').onSnapshot(s=>{S.cek=s.exists?s.data():null},()=>{});
  au.onAuthStateChanged(auth,async u=>{
    S.email=u?.email||'';S.uid=u?.uid||'';S.myRole=null;
    if(u){try{const r=await S.db.doc('roles/'+u.uid).get();const v=r.exists?r.data().role:null;S.myRole=['operator','didik'].includes(v)?v:null}catch(e){}
}
    if(S.myRole&&(S.role==='login'||S.role==='publik'))S.role=S.myRole;
    if(!u&&S.role!=='login')S.role='publik';
    subPanitia();build();
  });
}
start().catch(e=>{console.warn(e);$('#app').innerHTML='<div class="wrap"><section class="card"><h2>Halaman belum bisa dimuat</h2><p class="lead">Periksa sambungan internet Anda, lalu tekan tombol di bawah.</p><button class="pri big" id="ulang">Coba lagi</button></section></div>';$('#ulang').onclick=()=>location.reload()});
