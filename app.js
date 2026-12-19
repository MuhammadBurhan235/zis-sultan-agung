new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp '+Math.round(n||0).toLocaleString('id-ID');
const num=v=>{const d=String(v??'').replace(/[^\d]/g,'');return d?parseInt(d,10):0};
const fmtL=n=>(Math.round((n||0)*10)/10).toLocaleString('id-ID')+' L';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);const t=new Date(y,m-1,d+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const tglID=s=>{if(!s)return'';const [y,m,d]=s.split('-');return d+'/'+m+'/'+y};
const pad=n=>String(n).padStart(3,'0');
const mask=s=>String(s||'').trim().split(/\s+/).map(w=>w.length<3?w[0]+'*':w[0]+'***'+w[w.length-1]).join(' ');
const ls={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const ROLE_NAME={publik:'Publik',operator:'Operator',didik:'Pak Didik'};

const S={db:null,cfg:undefined,k:{},ba:{},rk:{},log:[],pub:null,cek:null,role:'publik',hari:+ls.get('zis-hari',1)||1,amil:ls.get('zis-amil',''),sub:ls.get('zis-sub','rekon'),myRole:null,email:'',ready:{},edit:null,open:null,stale:false};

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
  if(ks.length&&!b){st='wait';lab='⏳ Belum ada BA'}
  else if(!ks.length&&b){st='wait';lab='⏳ Belum ada kuitansi'}
  else if(b){const d=kt-b.jumlah;if(d===0){st='ok';lab='✅ Cocok'}else if(r?.selesai){st='ok';lab='✔️ Selesai'}else{st='warn';lab='⚠️ Selisih'}}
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
  if(!S.db||!S.myRole||!S.cfg||!S.ready.k)return;const o=calc();delete o.updated;const c={rows:cekRows()};const sig=JSON.stringify([o,c]);if(sig===lastPub)return;
  try{await S.db.doc('public/summary').set({...o,updated:Date.now()});await S.db.doc('public/cek').set(c);lastPub=sig}catch(e){console.warn(e)}}}
async function log(act){if(!S.db)return;try{await S.db.collection('log').add({t:Date.now(),role:ROLE_NAME[S.role]+' ('+S.email+')',act})}catch(e){}}
async function write(fn,okMsg,box){
  try{const r=await Promise.race([fn().then(()=>'ok'),new Promise(res=>setTimeout(()=>res('pending'),6000))]);
    if(box)note(box,r==='pending'?(okMsg?okMsg+' — ':'')+'tersimpan di perangkat, akan terkirim saat sinyal kembali.':okMsg,'ok');schedulePub();return true}
  catch(e){const m=e?.code==='permission-denied'?'Akun ini tidak punya izin untuk tindakan ini.':e?.code==='resource-exhausted'?'Kuota harian Firebase habis.':'Gagal menyimpan, coba lagi.';if(box)note(box,m,'warn');return false}}
function note(box,t,c){const el=typeof box==='string'?$(box):box;if(el){el.className='msg '+c;el.textContent=t;el.hidden=false}}

/* ---------- shell ---------- */
function setRole(r){S.role=r;build()}
document.querySelectorAll('.roles button[data-role]').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));
function setHari(n){S.hari=n;ls.set('zis-hari',n);S.edit=null;S.open=null;build()}
function build(){
  if((S.role==='operator'||S.role==='didik')&&S.myRole!==S.role)S.role=S.myRole?S.myRole:'publik';
  if(S.role==='login'&&S.email)S.role=S.myRole||'publik';
  document.querySelectorAll('.roles button[data-role]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.role===S.role);
    b.hidden=b.dataset.role==='login'?!!S.email:(b.dataset.role==='operator'||b.dataset.role==='didik')?S.myRole!==b.dataset.role:false});
  $('#r-logout').hidden=!S.email;$('#who').textContent=S.email?(S.myRole?ROLE_NAME[S.myRole]:'Akun belum diberi peran')+' · '+S.email:'';
  const app=$('#app');
  if(S.role==='login'){$('#days').hidden=true;buildLogin();return}
  if(S.role!=='publik'&&S.cfg===null){$('#days').hidden=true;
    app.innerHTML=S.myRole==='didik'?`<div class="wrap"><div class="card"><h2>Periode belum disiapkan</h2><p>Belum ada daftar amil, tarif, dan hari. Tekan tombol di bawah untuk memulai dengan 10 amil, tarif Rp 47.000/jiwa, 3,5 liter/jiwa, dan Hari 1–5 mulai hari ini. Semuanya bisa diubah di Pengaturan.</p><button class="pri" id="setup">Siapkan periode</button><div id="setupMsg" hidden></div></div></div>`
      :`<div class="wrap"><div class="card"><h2>Menunggu Pak Didik</h2><p>Periode belum disiapkan. Pak Didik perlu masuk dan menekan “Siapkan periode” terlebih dahulu.</p></div></div>`;
    const su=$('#setup');if(su)su.onclick=()=>write(()=>S.db.doc('config/main').set(defaultCfg()),'Periode siap.','#setupMsg');return}
  if(S.cfg===undefined){app.innerHTML='<div class="wrap"><p class="mut">Memuat data…</p></div>';return}
  if(S.role==='publik'){$('#days').hidden=true;buildPublik()}
  else{$('#days').hidden=false;if(!hariOf(S.hari)&&hariList()[0])S.hari=hariList()[0].n;
    if(S.role==='operator')buildOperator();else buildDidik()}
  refresh();
}
function defaultCfg(){const t=today();return{amil:Array.from({length:10},(_,i)=>({id:'a'+String(i+1).padStart(2,'0'),nama:'Amil '+(i+1)})),tarif:[{rp:47000,mulai:t}],liter:3.5,hari:[1,2,3,4,5].map(n=>({n,tanggal:addDays(t,n-1),kunci:false})),operator:''}}
function refresh(){
  const h=$('#hstat');h.textContent=S.stale?'· data belum terhubung, mungkin belum terbaru':(S.email&&!S.myRole?'· akun ini belum diberi peran. Minta admin menambahkan dokumen roles/'+S.uid:'');
  renderDays();
  if(S.role==='publik')refreshPublik();else if(S.role==='operator')refreshOperator();else refreshDidik();
}
function renderDays(){if(S.role==='publik')return;$('#daysIn').innerHTML='<span class="mut" style="flex:none">Hari</span>'+hariList().map(h=>`<button class="sm" data-h="${h.n}" aria-pressed="${h.n===S.hari}">Hari ${h.n} ${hariStatus(h.n)}</button>`).join('');
  $('#daysIn').querySelectorAll('button').forEach(b=>b.onclick=()=>setHari(+b.dataset.h))}

/* ---------- publik ---------- */
function buildPublik(){$('#app').innerHTML=`<div class="wrap">
  <section id="pubTop"></section><hr>
  <div class="grid g2"><section class="card"><h3>Per hari</h3><div id="pubHari" class="bars"></div></section>
  <section class="card"><h3>Jiwa per RT</h3><div id="pubRT" class="bars"></div></section></div><hr>
  <div class="grid g2"><section class="card"><h3>Cek kuitansi Anda</h3><p class="mut">Masukkan nomor pada kuitansi biru dan RT Anda. Tanggal membantu bila nomornya sama dengan kuitansi amil lain.</p>
    <form id="cekF" class="grid g4"><div><label for="cNo">No. bukti</label><input id="cNo" inputmode="numeric" required></div><div><label for="cRt">RT</label><input id="cRt" inputmode="numeric" required></div><div><label for="cTgl">Tanggal</label><input id="cTgl" type="date"></div><div style="align-self:end"><button class="pri" style="width:100%">Cek</button></div></form><div id="cekOut"></div></section>
  <section class="card" id="edu"></section></div></div>`;
  $('#cekF').onsubmit=e=>{e.preventDefault();cekRun()}}
function pubData(){return S.myRole&&S.cfg?calc():S.pub}
function refreshPublik(){
  const o=pubData();if(!o){$('#pubTop').innerHTML='<h2>Data belum tersedia</h2><p class="mut">Total akan tampil di sini setelah panitia mulai mencatat.</p>';return}
  const tot=o.total||0,parts=[['Zakat fitrah (uang)',o.fu,o.ju+' jiwa'],['Zakat maal',o.maal,''],['Infaq & shodaqoh',o.infaq,'']];
  const mx=Math.max(1,...parts.map(p=>p[1]));
  $('#pubTop').innerHTML=`<div class="grid g2"><div><p class="mut"><span class="live"></span>Diperbarui ${o.updated?new Date(o.updated).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'langsung'}</p>
    <h2>Total ZIS terkumpul</h2><div class="fig">${rp(tot)}</div>
    <p>Alhamdulillah, <b>${(o.ju+o.jb).toLocaleString('id-ID')} jiwa</b> telah menunaikan zakat fitrah melalui Masjid Sultan Agung, ditambah <b>${fmtL(o.lt)}</b> beras.</p></div>
    <div class="card"><div class="bars">${parts.map(p=>`<div><span>${p[0]}</span><span class="bar"><i style="width:${p[1]/mx*100}%"></i></span><b>${rp(p[1])}</b></div>`).join('')}
    <div><span>Zakat fitrah (beras)*</span><span class="mut">${o.jb} jiwa</span><b>${fmtL(o.lt)}</b></div></div>
    <p class="mut">* beras berdasarkan kuitansi</p><hr style="margin:10px 0">
    <div class="row"><span class="st ok">✅ Terverifikasi</span><span class="sp"></span><b>${rp(o.ver)}</b></div>
    <div class="row"><span class="st wait">⏳ Menunggu verifikasi</span><span class="sp"></span><b>${rp(o.wait)}</b></div>
    <div class="bar" style="margin-top:8px"><i style="width:${tot?o.ver/tot*100:0}%;background:var(--ok)"></i></div></div></div>`;
  const hm=Math.max(1,...o.hari.map(h=>h.total));
  $('#pubHari').innerHTML=o.hari.map(h=>`<div><span>Hari ${h.n} ${h.kunci?'✅':'⏳'}</span><span class="bar"><i style="width:${h.total/hm*100}%"></i></span><b>${rp(h.total)}</b></div>`).join('')||'<p class="mut">Belum ada data.</p>';
  const rm=Math.max(1,...o.rt.map(r=>r.jiwa));
  $('#pubRT').innerHTML=o.rt.slice(0,12).map(r=>`<div><span>${esc(r.rt)}</span><span class="bar"><i style="width:${r.jiwa/rm*100}%"></i></span><b>${r.jiwa} jiwa</b></div>`).join('')||'<p class="mut">Belum ada data.</p>';
  $('#edu').innerHTML=`<h3>Sekilas zakat</h3><p><b>Zakat fitrah</b> wajib bagi setiap jiwa muslim: ${fmtL(o.liter||3.5).replace(' L',' liter')} beras atau ${rp(o.tarif)} per jiwa, ditunaikan sebelum shalat Idul Fitri.</p><p><b>Zakat maal</b> 2,5% dari harta yang mencapai nisab dan haul.</p><p><b>Infaq &amp; shodaqoh</b> tanpa batas jumlah, untuk kemaslahatan jamaah.</p><p class="mut">“Semoga Allah memberikan pahala kepada engkau, pada barang yang telah engkau berikan…”</p>`}
function cekRun(){const no=num($('#cNo').value),rt=num($('#cRt').value),tgl=$('#cTgl').value;
  const rows=(S.myRole&&S.cfg?cekRows():S.cek?.rows)||[];
  const hit=rows.filter(r=>r[0]===no&&num(r[1])===rt&&(!tgl||r[2]===tgl));const out=$('#cekOut');
  out.innerHTML=hit.length?hit.map(r=>`<div class="msg ok">✅ Tercatat · ${esc(r[6])} · ${tglID(r[2])} · ${r[3]} jiwa · ${rp(r[4])} · ${r[5]?'Terverifikasi':'Menunggu verifikasi'}</div>`).join(''):'<div class="msg warn">Belum ditemukan. Kuitansi biasanya diinput malam hari setelah setoran pukul 21.00–22.00. Coba lagi nanti atau hubungi panitia.</div>'}

/* ---------- operator ---------- */
function buildOperator(){
  if(!S.amil||!amilList().some(a=>a.id===S.amil))S.amil=amilList()[0]?.id||'';
  const hd=hariOf(S.hari);
  $('#app').innerHTML=`<div class="wrap"><div class="row" style="margin-bottom:14px"><h2 style="margin:0">Input kuitansi · Hari ${S.hari}</h2><span class="mut">${tglID(hd?.tanggal)}${S.cfg?.operator?' · Operator: '+esc(S.cfg.operator):''}</span></div>
  ${hd?.kunci?'<div class="msg warn">🔒 Hari ini sudah dikunci Pak Didik. Kuitansi hanya bisa dilihat.</div>':''}
  <div class="grid g2" style="align-items:start">
  <form id="kF" class="card grid" autocomplete="off">
    <div class="grid g4"><div><label for="fA">Amil (buku)</label><select id="fA">${amilList().map(a=>`<option value="${esc(a.id)}"${a.id===S.amil?' selected':''}>${esc(a.nama)}</option>`).join('')}</select></div>
    <div><label for="fNo">No. bukti</label><input id="fNo" inputmode="numeric" required></div>
    <div><label for="fTgl">Tanggal</label><input id="fTgl" type="date" value="${esc(hd?.tanggal||today())}"></div>
    <div><label for="fSrc">Sumber</label><select id="fSrc"><option value="kertas">Kertas</option><option value="foto">Foto grup WA</option></select></div></div>
    <div id="stack" class="mut"></div>
    <div class="grid g2"><div><label for="fNama">Sudah terima dari</label><input id="fNama" required></div><div><label for="fAl">Alamat</label><input id="fAl"></div></div>
    <div class="grid g4"><div><label for="fRt">RT</label><input id="fRt" inputmode="numeric"></div><div><label for="fRw">RW</label><input id="fRw" inputmode="numeric" value="05"></div></div>
    <fieldset class="grid"><legend>a. Zakat fitrah</legend>
      <div class="grid g4"><div><label for="fBj">Jiwa × 3½ liter (beras)</label><input id="fBj" inputmode="numeric"></div><div><label for="fUj">Jiwa × Rp (uang)</label><input id="fUj" inputmode="numeric"></div><div><label for="fTarif">Tarif / jiwa</label><input id="fTarif" inputmode="numeric"></div></div>
      <div><label for="fMuz">Nama muzakki (satu nama per baris)</label><textarea id="fMuz"></textarea></div></fieldset>
    <div class="grid g4"><div><label for="fMaal">b. Zakat maal (Rp)</label><input id="fMaal" inputmode="numeric"></div><div><label for="fInf">c. Infaq &amp; shodaqoh (Rp)</label><input id="fInf" inputmode="numeric"></div><div><label for="fTulis">Jumlah tertulis (Rp)</label><input id="fTulis" inputmode="numeric"></div></div>
    <div class="calc" id="calc"></div>
    <label class="chk"><input type="checkbox" id="fCek"> Tandai perlu dikonfirmasi ke amil</label>
    <div class="row"><button class="pri" id="fSave"${hd?.kunci?' disabled':''}>Simpan &amp; lanjut</button><button type="button" id="fReset">Kosongkan</button></div>
    <div id="fMsg" hidden></div></form>
  <section class="card"><h3 id="listH"></h3><div class="scroll"><table class="stack"><thead><tr><th>No.</th><th>Dari</th><th>RT</th><th class="n">Jiwa</th><th class="n">Jumlah</th><th>Status</th><th></th></tr></thead><tbody id="kList"></tbody></table></div></section></div></div>`;
  const f=$('#kF');
  $('#fA').onchange=()=>{S.amil=$('#fA').value;ls.set('zis-amil',S.amil);S.edit=null;resetForm(true);refreshOperator()};
  $('#fTgl').onchange=()=>{$('#fTarif').value=tarifFor($('#fTgl').value).toLocaleString('id-ID');upCalc()};
  f.addEventListener('input',upCalc);
  f.addEventListener('focusout',e=>{if(['fMaal','fInf','fTulis','fTarif'].includes(e.target.id)&&e.target.value)e.target.value=num(e.target.value).toLocaleString('id-ID')});
  $('#fReset').onclick=()=>{S.edit=null;resetForm(true)};
  f.onsubmit=e=>{e.preventDefault();saveK()};
  resetForm(true)}
function resetForm(full){
  const ks=kList().filter(k=>k.a===S.amil),next=ks.length?Math.max(...ks.map(k=>k.no))+1:1;
  for(const id of ['fNama','fAl','fRt','fBj','fUj','fMuz','fMaal','fInf','fTulis'])$('#'+id).value='';
  $('#fNo').value=pad(next);$('#fCek').checked=false;$('#fSave').textContent='Simpan & lanjut';
  const t=$('#fTgl');if(full)t.value=hariOf(S.hari)?.tanggal||today();$('#fTarif').value=tarifFor(t.value).toLocaleString('id-ID');$('#fRw').value='05';upCalc();$('#fNama').focus({preventScroll:true})}
function formK(){const muz=$('#fMuz').value.split('\n').map(s=>s.trim()).filter(Boolean);
  return{a:$('#fA').value,no:num($('#fNo').value),h:S.hari,tgl:$('#fTgl').value,nama:$('#fNama').value.trim(),alamat:$('#fAl').value.trim(),rt:$('#fRt').value.trim(),rw:$('#fRw').value.trim(),
  bj:num($('#fBj').value),uj:num($('#fUj').value),tarif:num($('#fTarif').value),maal:num($('#fMaal').value),infaq:num($('#fInf').value),tulis:$('#fTulis').value.trim()?num($('#fTulis').value):null,muz,src:$('#fSrc').value,cek:$('#fCek').checked,batal:false}}
function warnK(k){const w=[],v=kv(k),id=k.a+'-'+pad(k.no),ex=S.k[id];
  if(ex&&S.edit!==id)w.push(`No. ${pad(k.no)} di buku ${amilName(k.a)} sudah tercatat (Hari ${ex.h}, ${esc(ex.nama)}).`);
  if(k.tulis!==null&&k.tulis!==v.tot)w.push(`Jumlah tertulis ${rp(k.tulis)} ≠ hitungan sistem ${rp(v.tot)}.`);
  const j=k.bj+k.uj;if(k.muz.length&&j&&k.muz.length!==j)w.push(`Ada ${k.muz.length} nama muzakki untuk ${j} jiwa.`);
  if(k.uj&&k.tarif!==tarifFor(k.tgl))w.push(`Tarif ${rp(k.tarif)} berbeda dari pengaturan (${rp(tarifFor(k.tgl))}).`);
  if(k.tgl&&hariOf(k.h)?.tanggal&&k.tgl!==hariOf(k.h).tanggal)w.push(`Tanggal kuitansi ${tglID(k.tgl)} berbeda dari tanggal Hari ${k.h}.`);
  return w}
function upCalc(){const k=formK(),v=kv(k),w=warnK(k);
  $('#calc').innerHTML=`Fitrah uang: ${k.uj} × ${rp(k.tarif)} = <b>${rp(v.fu)}</b> · Beras: ${k.bj} × 3,5 = <b>${fmtL(v.lt)}</b><br>Jumlah hitung sistem: <b>${rp(v.tot)}</b>${k.tulis!==null&&k.tulis===v.tot?' <span class="st ok">✅ sama dengan tertulis</span>':''}`+w.map(x=>`<div class="st warn" style="white-space:normal;font-weight:600">⚠️ ${x}</div>`).join('')}
async function saveK(){const k=formK(),id=k.a+'-'+pad(k.no),btn=$('#fSave');
  if(!k.no||!k.nama){note('#fMsg','No. bukti dan nama pembayar wajib diisi.','warn');return}
  if(S.k[id]&&S.edit!==id){note('#fMsg',`No. ${pad(k.no)} di buku ${amilName(k.a)} sudah ada. Buka dari daftar untuk mengedit.`,'warn');return}
  if(hariOf(k.h)?.kunci){note('#fMsg','Hari ini sudah dikunci.','warn');return}
  btn.disabled=true;const old=S.edit;
  const ok=await write(async()=>{await S.db.doc('kuitansi/'+id).set({...k,by:S.email,at:Date.now()});if(old&&old!==id)await S.db.doc('kuitansi/'+old).delete()},`Tersimpan: ${amilName(k.a)} No. ${pad(k.no)} · ${rp(kv(k).tot)}`,'#fMsg');
  btn.disabled=false;if(ok){log(`${old?'Edit':'Input'} kuitansi ${amilName(k.a)} No. ${pad(k.no)} (${rp(kv(k).tot)})`);S.edit=null;resetForm(false)}}
function loadK(id){const k=S.k[id];if(!k)return;S.edit=id;
  $('#fA').value=k.a;S.amil=k.a;$('#fNo').value=pad(k.no);$('#fTgl').value=k.tgl||'';$('#fSrc').value=k.src||'kertas';$('#fNama').value=k.nama||'';$('#fAl').value=k.alamat||'';$('#fRt').value=k.rt||'';$('#fRw').value=k.rw||'';
  $('#fBj').value=k.bj||'';$('#fUj').value=k.uj||'';$('#fTarif').value=(k.tarif||0).toLocaleString('id-ID');$('#fMaal').value=k.maal?k.maal.toLocaleString('id-ID'):'';$('#fInf').value=k.infaq?k.infaq.toLocaleString('id-ID'):'';
  $('#fTulis').value=k.tulis!=null?k.tulis.toLocaleString('id-ID'):'';$('#fMuz').value=(k.muz||[]).join('\n');$('#fCek').checked=!!k.cek;$('#fSave').textContent='Simpan perubahan';upCalc();$('#kF').scrollIntoView({block:'start'})}
async function toggleBatal(id){const k=S.k[id];if(!k||hariOf(k.h)?.kunci)return;
  if(await write(()=>S.db.doc('kuitansi/'+id).update({batal:!k.batal,at:Date.now()}),'','#fMsg'))log(`${k.batal?'Batal dibatalkan':'Tandai batal'} kuitansi ${amilName(k.a)} No. ${pad(k.no)}`)}
function kRows(ks,actions){return ks.map(k=>{const v=kv(k),id=k.a+'-'+pad(k.no),wn=k.tulis!=null&&k.tulis!==v.tot;
  return`<tr><td>${pad(k.no)}${k.src==='foto'?' 📷':''}</td><td>${esc(k.nama)}</td><td>${esc(k.rt)}/${esc(k.rw)}</td><td class="n">${(k.uj||0)+(k.bj||0)}${k.bj?' ('+k.bj+' beras)':''}</td><td class="n">${k.batal?'<s>'+rp(v.fu+(k.maal||0)+(k.infaq||0))+'</s>':rp(v.tot)}</td>
  <td>${k.batal?'<span class="st wait">Batal</span>':wn?'<span class="st warn">⚠️ Jumlah beda</span>':k.cek?'<span class="st wait">Perlu cek</span>':'<span class="st ok">OK</span>'}</td>
  <td>${actions?`<div class="row" style="gap:6px"><button class="sm" data-ed="${esc(id)}">Edit</button><button class="sm" data-bt="${esc(id)}">${k.batal?'Pulihkan':'Batal'}</button></div>`:''}</td></tr>`}).join('')}
function refreshOperator(){if(!$('#kF'))return build();
  const ks=kOf(S.hari,S.amil),r=rekon(S.hari,S.amil),g=gaps(S.amil),lock=hariOf(S.hari)?.kunci;
  $('#listH').textContent=`${amilName(S.amil)} · Hari ${S.hari}`;
  $('#stack').innerHTML=`Tumpukan ini: <b>${ks.filter(k=>!k.batal).length} kuitansi · ${rp(r.kt)} · beras ${fmtL(r.lt)}</b>${g.length?`<br><span class="st warn" style="white-space:normal">⚠️ Nomor belum ada di buku ini: ${g.slice(0,15).map(pad).join(', ')}${g.length>15?'…':''}</span>`:''}`;
  $('#kList').innerHTML=kRows(ks,!lock)||'<tr><td colspan="7" class="mut">Belum ada kuitansi untuk amil ini pada hari ini.</td></tr>';
  $('#kList').querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>loadK(b.dataset.ed));
  $('#kList').querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>toggleBatal(b.dataset.bt));
  if(!S.edit&&document.activeElement!==$('#fNo')){const all=kList().filter(k=>k.a===S.amil),next=all.length?Math.max(...all.map(k=>k.no))+1:1;if(!$('#fNama').value)$('#fNo').value=pad(next)}
  upCalc()}

/* ---------- Pak Didik ---------- */
function buildDidik(){const tabs=[['rekon','Rekonsiliasi'],['ba','Berita acara'],['set','Pengaturan'],['log','Log']];
  $('#app').innerHTML=`<div class="wrap"><div class="sub" role="group" aria-label="Menu Pak Didik">${tabs.map(t=>`<button id="sub-${t[0]}" data-s="${t[0]}" aria-pressed="${S.sub===t[0]}">${t[1]}</button>`).join('')}</div><div id="dv"></div></div>`;
  $('#app').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.sub=b.dataset.s;ls.set('zis-sub',S.sub);buildDidik();refreshDidik()});
  if(S.sub==='ba')buildBA();else if(S.sub==='set')buildSet();else if(S.sub==='log')$('#dv').innerHTML='<section class="card"><h3>Aktivitas terbaru</h3><div class="scroll"><table class="stack"><thead><tr><th>Waktu</th><th>Oleh</th><th>Aktivitas</th></tr></thead><tbody id="logB"></tbody></table></div></section>';
  else $('#dv').innerHTML='<div id="rkTop"></div><section class="card"><div class="scroll"><table class="stack"><thead><tr><th>Amil</th><th>No. kuitansi</th><th class="n">Versi kuitansi</th><th class="n">Versi BA</th><th class="n">Selisih</th><th>Check</th><th></th></tr></thead><tbody id="rkB"></tbody></table></div></section><div id="rkDet"></div><div id="rkLock"></div>'}
function refreshDidik(){if(!$('#dv'))return build();
  if(S.sub==='rekon')refreshRekon();else if(S.sub==='ba')refreshBA();else if(S.sub==='log')$('#logB').innerHTML=S.log.map(l=>`<tr><td>${new Date(l.t).toLocaleString('id-ID',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td><td>${esc(l.role)}</td><td>${esc(l.act)}</td></tr>`).join('')||'<tr><td colspan="3" class="mut">Belum ada aktivitas.</td></tr>'}
function refreshRekon(){const h=S.hari,hd=hariOf(h),rs=amilList().map(a=>({a,...rekon(h,a.id)}));
  const kt=rs.reduce((s,r)=>s+r.kt,0),bt=rs.reduce((s,r)=>s+(r.b?.jumlah||0),0),lt=rs.reduce((s,r)=>s+r.lt,0),nw=rs.filter(r=>r.st==='warn').length;
  $('#rkTop').innerHTML=`<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Rekonsiliasi · Hari ${h}</h2><span class="mut">${tglID(hd?.tanggal)}${hd?.kunci?' · 🔒 Dikunci':''}</span></div>
  <div class="grid g4" style="margin-bottom:14px"><div class="card"><div class="mut">Total kuitansi</div><div class="fig">${rp(kt)}</div></div><div class="card"><div class="mut">Total berita acara</div><div class="fig">${rp(bt)}</div></div>
  <div class="card"><div class="mut">Selisih</div><div class="fig" style="color:var(--${kt-bt?'warn':'ok'})">${rp(kt-bt)}</div><div class="mut">${nw} amil ⚠️</div></div><div class="card"><div class="mut">Beras (dari kuitansi, info)</div><div class="fig">${fmtL(lt)}</div></div></div>`;
  $('#rkB').innerHTML=rs.map(r=>`<tr><td><b>${esc(r.a.nama)}</b></td><td>${r.minNo!==null?pad(r.minNo)+'–'+pad(r.maxNo)+' ('+r.ks.length+')':'–'}${r.noWarn?' <span class="st warn">⚠️ BA: '+pad(r.b.noTerakhir)+'</span>':''}</td><td class="n">${r.ks.length?rp(r.kt):'–'}</td><td class="n">${r.b?rp(r.b.jumlah):'–'}</td><td class="n">${r.sel?rp(r.sel):r.sel===0?'0':'–'}</td><td class="st ${r.st}">${r.lab}</td><td><button class="sm" data-op="${esc(r.a.id)}">${S.open===r.a.id?'Tutup':'Detail'}</button></td></tr>`).join('');
  $('#rkB').querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{S.open=S.open===b.dataset.op?null:b.dataset.op;refreshRekon()});
  const det=$('#rkDet');
  if(S.open){const a=S.open,r=rekon(h,a),g=gaps(a),fa=document.activeElement?.id;
    if(!['rkPen','rkCat'].includes(fa))det.innerHTML=`<section class="card" style="margin-top:14px"><h3>${esc(amilName(a))} · Hari ${h}</h3>
    <p>${r.b?`BA: ${rp(r.b.jumlah)}${r.b.noTerakhir?' · No. terakhir '+pad(r.b.noTerakhir):''}`:'Belum ada berita acara.'} · Kuitansi: ${rp(r.kt)}</p>
    ${g.length?`<div class="msg warn">Nomor belum ada di buku ini: ${g.map(pad).join(', ')}</div>`:''}
    ${r.ks.filter(k=>k.tulis!=null&&k.tulis!==kv(k).tot).map(k=>`<div class="msg warn">No. ${pad(k.no)}: jumlah tertulis ${rp(k.tulis)}, hitungan ${rp(kv(k).tot)}</div>`).join('')}
    ${kList().filter(k=>k.a===a&&k.h!==h&&hariOf(h)?.tanggal&&k.tgl===hariOf(h).tanggal).map(k=>`<div class="msg warn">No. ${pad(k.no)} bertanggal hari ini tetapi masuk Hari ${k.h}</div>`).join('')}
    <div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>No.</th><th>Dari</th><th>RT</th><th class="n">Jiwa</th><th class="n">Jumlah</th><th>Status</th><th></th></tr></thead><tbody>${kRows(r.ks,false)}</tbody></table></div>
    ${r.st==='warn'||r.r?.selesai?`<hr><h3>Penyelesaian selisih</h3><div class="grid g2"><div><label for="rkPen">Penyebab</label><select id="rkPen">${['Kuitansi belum diinput','Salah ketik operator','Salah hitung di berita acara','Salah tanggal / hari','Uang kurang','Uang lebih','Lainnya'].map(p=>`<option${r.r?.penyebab===p?' selected':''}>${p}</option>`).join('')}</select></div><div><label for="rkCat">Catatan</label><input id="rkCat" value="${esc(r.r?.catatan||'')}"></div></div>
    <div class="row" style="margin-top:10px"><button class="pri" id="rkSv">${r.r?.selesai?'Perbarui catatan':'Tandai selesai'}</button>${r.r?.selesai?'<button id="rkUn">Buka lagi</button>':''}</div><div id="rkMsg" hidden></div>`:''}</section>`;
    const sv=$('#rkSv');if(sv)sv.onclick=()=>write(()=>S.db.doc('rekon/h'+h+'-'+a).set({selesai:true,penyebab:$('#rkPen').value,catatan:$('#rkCat').value.trim(),at:Date.now()}),'Selisih ditandai selesai.','#rkMsg').then(ok=>ok&&log(`Selisih ${amilName(a)} Hari ${h} selesai: ${$('#rkPen')?.value||''}`));
    const un=$('#rkUn');if(un)un.onclick=()=>write(()=>S.db.doc('rekon/h'+h+'-'+a).delete(),'','#rkMsg')}
  else det.innerHTML='';
  const lk=$('#rkLock'),open=rs.filter(r=>r.st==='warn'||r.st==='wait').length;
  if(document.activeElement?.id!=='lkAl')lk.innerHTML=`<section class="card" style="margin-top:14px">${hd?.kunci?`<h3>🔒 Hari ${h} sudah dikunci</h3><p class="mut">Angka hari ini tampil sebagai “terverifikasi” di halaman publik.</p><label for="lkAl">Alasan membuka kunci</label><input id="lkAl"><div class="row" style="margin-top:10px"><button id="lkBtn">Buka kunci</button></div>`:
  `<h3>Kunci Hari ${h}</h3><p class="mut">${open?`Masih ada ${open} amil berstatus ⚠️/⏳. Kunci tetap bisa dilakukan dengan alasan.`:'Semua amil sudah cocok atau selesai.'}</p>${open?'<label for="lkAl">Alasan</label><input id="lkAl">':''}<div class="row" style="margin-top:10px"><button class="pri" id="lkBtn">🔒 Kunci Hari ${h}</button></div>`}<div id="lkMsg" hidden></div></section>`;
  const lb=$('#lkBtn');if(lb)lb.onclick=()=>{const al=$('#lkAl')?.value.trim()||'',un=!!hd?.kunci;if((un||open)&&!al){note('#lkMsg','Isi alasan terlebih dahulu.','warn');return}
    const hari=hariList().map(x=>x.n===h?{...x,kunci:!un}:x);write(()=>S.db.doc('config/main').update({hari}),un?'Kunci dibuka.':'Hari dikunci.','#lkMsg').then(ok=>ok&&log(`${un?'Buka kunci':'Kunci'} Hari ${h}${al?' — '+al:''}`))}}
function buildBA(){const h=S.hari;$('#dv').innerHTML=`<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Berita acara · Hari ${h}</h2><span class="mut">${tglID(hariOf(h)?.tanggal)}</span></div>
  <p class="mut">Ketik jumlah Rupiah dari BA ½ HVS tiap amil, lalu tekan Enter atau pindah kolom. Status pencocokan baru muncul setelah BA disimpan.</p>
  <section class="card"><div class="scroll"><table class="stack"><thead><tr><th>Amil</th><th>Jumlah di BA (Rp)</th><th>No. terakhir (opsional)</th><th>Status</th></tr></thead><tbody>${amilList().map(a=>`<tr><td><b>${esc(a.nama)}</b></td><td><input id="ba-${esc(a.id)}" data-a="${esc(a.id)}" data-f="jumlah" inputmode="numeric" ${hariOf(h)?.kunci?'disabled':''}></td><td><input id="bn-${esc(a.id)}" data-a="${esc(a.id)}" data-f="noTerakhir" inputmode="numeric" ${hariOf(h)?.kunci?'disabled':''}></td><td class="st" id="bs-${esc(a.id)}"></td></tr>`).join('')}</tbody></table></div><div id="baMsg" hidden></div></section>`;
  $('#dv').querySelectorAll('input[data-a]').forEach(i=>{i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();i.blur()}});i.addEventListener('change',()=>saveBA(i.dataset.a))})}
async function saveBA(a){const h=S.hari,id='h'+h+'-'+a,j=$('#ba-'+a).value.trim(),n=$('#bn-'+a).value.trim();
  if(!j){if(S.ba[id]&&await write(()=>S.db.doc('ba/'+id).delete(),'BA '+amilName(a)+' dihapus.','#baMsg'))log(`Hapus BA ${amilName(a)} Hari ${h}`);return}
  const d={a,h,tanggal:hariOf(h)?.tanggal||today(),jumlah:num(j),noTerakhir:n?num(n):null,by:S.email,at:Date.now()};
  const p=S.ba[id];if(p&&p.jumlah===d.jumlah&&p.noTerakhir===d.noTerakhir)return;
  if(await write(()=>S.db.doc('ba/'+id).set(d),`BA ${amilName(a)} tersimpan: ${rp(d.jumlah)}`,'#baMsg')){$('#ba-'+a).value=d.jumlah.toLocaleString('id-ID');log(`BA ${amilName(a)} Hari ${h}: ${rp(d.jumlah)}`)}}
function refreshBA(){const h=S.hari;for(const a of amilList()){const b=S.ba['h'+h+'-'+a.id],i=$('#ba-'+a.id),n=$('#bn-'+a.id),s=$('#bs-'+a.id);if(!i)continue;
  if(document.activeElement!==i)i.value=b?b.jumlah.toLocaleString('id-ID'):'';if(document.activeElement!==n)n.value=b?.noTerakhir?pad(b.noTerakhir):'';
  const r=rekon(h,a.id);s.className='st '+(b?r.st:'');s.textContent=b?r.lab+(r.sel?' '+rp(r.sel):''):''}}
function buildSet(){const c=S.cfg;$('#dv').innerHTML=`<form id="setF" class="grid" autocomplete="off"><h2 style="margin:0">Pengaturan periode</h2>
  <section class="card"><h3>Operator</h3><label for="sOp">Nama operator (boleh siapa saja)</label><input id="sOp" value="${esc(c.operator||'')}"></section>
  <section class="card"><h3>10 amil</h3><p class="mut">Setiap amil memegang buku kuitansi sendiri yang dimulai dari No. 001.</p><div class="grid g4">${c.amil.map((a,i)=>`<div><label for="sA${i}">Buku ${i+1}</label><input id="sA${i}" value="${esc(a.nama)}"></div>`).join('')}</div></section>
  <section class="card"><h3>Tarif zakat fitrah</h3><div class="scroll"><table><thead><tr><th>Berlaku mulai</th><th class="n">Rp / jiwa</th></tr></thead><tbody>${c.tarif.map(t=>`<tr><td>${tglID(t.mulai)}</td><td class="n">${rp(t.rp)}</td></tr>`).join('')}</tbody></table></div>
  <div class="grid g4" style="margin-top:10px"><div><label for="sTr">Tarif baru (Rp)</label><input id="sTr" inputmode="numeric"></div><div><label for="sTm">Mulai tanggal</label><input id="sTm" type="date" value="${today()}"></div><div><label for="sL">Liter beras / jiwa</label><input id="sL" inputmode="decimal" value="${String(c.liter).replace('.',',')}"></div></div></section>
  <section class="card"><h3>Hari pengumpulan</h3><div class="grid g4">${c.hari.map((h,i)=>`<div><label for="sH${i}">Hari ${h.n}${h.kunci?' 🔒':''}</label><input id="sH${i}" type="date" value="${esc(h.tanggal)}"></div>`).join('')}</div><div class="row" style="margin-top:10px"><button type="button" id="sAdd">+ Tambah hari</button></div></section>
  <div class="row"><button class="pri">Simpan pengaturan</button></div><div id="setMsg" hidden></div></form>`;
  $('#sAdd').onclick=()=>{const last=c.hari[c.hari.length-1];const hari=[...c.hari,{n:(last?.n||0)+1,tanggal:last?addDays(last.tanggal,1):today(),kunci:false}];write(()=>S.db.doc('config/main').update({hari}),'Hari ditambahkan.','#setMsg').then(ok=>ok&&setTimeout(buildSet,300))};
  $('#setF').onsubmit=e=>{e.preventDefault();const tr=num($('#sTr').value),nc={operator:$('#sOp').value.trim(),amil:c.amil.map((a,i)=>({...a,nama:$('#sA'+i).value.trim()||a.nama})),
    liter:parseFloat($('#sL').value.replace(',','.'))||3.5,hari:c.hari.map((h,i)=>({...h,tanggal:$('#sH'+i).value||h.tanggal})),tarif:tr?[...c.tarif.filter(t=>t.mulai!==$('#sTm').value),{rp:tr,mulai:$('#sTm').value||today()}]:c.tarif};
    write(()=>S.db.doc('config/main').update(nc),'Pengaturan tersimpan.','#setMsg').then(ok=>{if(ok){log('Ubah pengaturan'+(tr?` (tarif ${rp(tr)} mulai ${tglID($('#sTm').value)})`:''));$('#sTr').value=''}})}}


/* ---------- login ---------- */
function buildLogin(){$('#app').innerHTML=`<div class="wrap"><form id="lgF" class="card grid login"><h2 style="margin:0">Masuk panitia</h2><p class="mut">Khusus Operator dan Pak Didik. Jamaah cukup membuka tab Publik.</p>
  <div><label for="lgE">Email</label><input id="lgE" type="email" autocomplete="username" required></div>
  <div><label for="lgP">Kata sandi</label><input id="lgP" type="password" autocomplete="current-password" required></div>
  <button class="pri">Masuk</button><div id="lgMsg" hidden></div></form></div>`;
  $('#lgF').onsubmit=async e=>{e.preventDefault();note('#lgMsg','Memeriksa…','ok');
    try{await FB.signIn($('#lgE').value.trim(),$('#lgP').value)}catch(err){note('#lgMsg',/invalid|wrong|user-not-found/.test(err?.code||'')?'Email atau kata sandi salah.':'Gagal masuk: '+(err?.code||'coba lagi'),'warn')}}}
$('#r-logout').onclick=async()=>{if(pubTimer)await flushPub();FB.signOut()};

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
function coll(path,fn,key){return S.db.collection(path).onSnapshot(s=>{fn(s);if(!s.metadata.fromCache)S.ready[key]=1;soon()},e=>{console.warn(path,e);S.ready[key]=1;soon()})}
function subPanitia(){unsubs.forEach(u=>u());unsubs=[];S.ready={};S.k={};S.ba={};S.rk={};S.log=[];
  if(!S.myRole){S.cfg=null;build();return}
  const tm=setTimeout(()=>{S.stale=true;if(S.cfg===undefined)S.cfg=null;build()},10000);
  S.cfg=undefined;
  unsubs.push(S.db.doc('config/main').onSnapshot(s=>{const was=S.cfg;S.cfg=s.exists?s.data():(s.metadata.fromCache?was??undefined:null);if(!s.metadata.fromCache){clearTimeout(tm);S.stale=false}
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
  const [app,fsm,au]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-firestore.js'),import(base+'firebase-auth.js')]);
  const fa=app.initializeApp(c);
  let fs;try{fs=fsm.initializeFirestore(fa,{localCache:fsm.persistentLocalCache({tabManager:fsm.persistentMultipleTabManager()})})}catch(e){fs=fsm.getFirestore(fa)}
  const auth=au.getAuth(fa);
  S.db=makeDb(fsm,fs);
  FB.signIn=(e,p)=>au.signInWithEmailAndPassword(auth,e,p);FB.signOut=()=>au.signOut(auth);
  S.db.doc('public/summary').onSnapshot(s=>{S.pub=s.exists?s.data():null;soon()},()=>{});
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
start();
