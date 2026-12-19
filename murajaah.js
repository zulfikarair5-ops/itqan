// Tab Murajaah: skrin sahaja. Logik jadual dalam jadual.js; dipanggil oleh app.js melalui window.Murajaah(ctx).
(function(){
const TX={
ms:{tabMj:'Murajaah',mjHari:'Hari ini',mjPeta:'Peta juzuk',mjKal:'Kalendar',mjPapar:'Paparan murajaah',
 mjSetT:'Susun jadual anda',mjSetS:'Tandakan juzuk yang sudah dapat. Anda akan baca sejuzuk sehari ikut turutan.',mjBelum:'belum',mjDapat:'dapat',
 mjSedang:'Juzuk yang sedang dihafal',mjTiada:'Tiada buat masa ini',mjTempoh:'Siapkan dalam',mjMinggu:n=>n+' minggu',mjHariN:n=>n+' hari',mjKurangH:'Kurang sehari',mjTambahH:'Tambah sehari',
 mjKadar:(a,b,r)=>`${a===b?a:a+'–'+b} muka surat sehari${r?`, ${r} hari tanpa hafalan baru`:''}`,mjKetat:'Ketat: kalau tertinggal sehari, tarikh siap akan terlajak.',mjSimpanT:'Simpan tempoh',mjTempohOK:'Tempoh ditukar',
 mjHU:'Sabtu & Ahad hari ulang',mjHUS:'Tiada hafalan baru pada hujung minggu. Ulang semua muka surat juzuk ini yang dah dihafal.',mjHUT:'hari ulang',mjHURehat:d=>`Tiada hafalan baru. Hafalan baru bersambung ${d}.`,mjBdH:'Hari ulang',
 mjRehat:'tiada hafalan baru',mjRehatS:d=>`Ulang yang baru dapat sahaja. Bersambung ${d}.`,mjMula:'Mula jadual',
 mjKira:d=>d?`${d} juzuk dalam giliran. Satu pusingan ${d} hari.`:'Belum ada juzuk ditandakan.',
 mjBaru:'Hafalan baru',mjBd:'Baru dapat',mjUl:'Ulangan',ms:(a,b)=>a===b?`ms ${a}`:`ms ${a}–${b}`,mushaf:(a,b)=>a===b?`mushaf ${a}`:`mushaf ${a}–${b}`,
 mjPenuh:'sejuzuk',mjSep:{a:'separuh pertama',b:'separuh kedua'},mjSepT:{a:'Separuh pertama',b:'Separuh kedua'},mjRekod:'Rekod',mjSiap:'Siap',mjTanda:'Tanda siap',
 mjLemahN:n=>`${n} ayat lemah`,
 mjHabis:'Selesai untuk hari ini',mjTiadaT:'Tiada tugas hari ini',mjNext:(j,d)=>`Seterusnya: Juzuk ${j}, ${d}.`,mjTinggal:n=>`${n} tugas belum siap`,
 mjLama:n=>`Kali terakhir murajaah ${n} hari lepas. Mula dengan satu tugas dahulu.`,mjLain:'Rekod bacaan lain',mjLainS:'Bacaan di luar jadual',
 mjSudah:'Direkod hari ini',mjBatal:'Batalkan',mjBatalT:'Rekod dibatalkan',mjDatang:'Akan datang',mjDatangT:'Giliran seterusnya',
 mjNilai:['Belum lancar','Lancar'],mjNilaiS:['ulang esok','giliran bergerak','separuh lagi esok'],mjBagaimana:'Bagaimana bacaan anda?',mjBerapa:'Berapa banyak dibaca?',mjP1:'Sejuzuk',mjP2:'Separuh',mjSepHint:'Separuh lagi disambung esok.',mjSemula:'Ulang semula, belum lancar',mjSambung:'Sambung separuh kedua',mjSambungS:'Kalau sempat hari ini',
 mjSimpan:'Simpan rekod',mjTutup:'Tutup',mjSampai:'Hafal sampai muka surat',mjKurang:'Kurangkan',mjTambah:'Tambah',mjTersimpan:'Rekod disimpan',
 mjMasuk:'Separuh pertama masuk giliran',mjTamat:j=>`Juzuk ${j} selesai dihafal, alhamdulillah`,
 mjPilih:'Pilih juzuk seterusnya',mjPilihS:'Tiada hafalan baru sedang berjalan.',mjLewat:d=>`Dihadkan 3 muka surat sehari. Pada kadar ini, siap sekitar ${d}.`,mjSasar:(n,d)=>`Sasaran ${n} muka surat hari ini, siap ${d}`,
 mjDari:'Dari muka surat',mjKe:'Hingga',mjCukup:'Meliputi separuh juzuk atau lebih, jadi ia dikira dalam giliran.',mjLog:'Direkod dalam kalendar sahaja, giliran tidak berubah.',
 mjAkhir:d=>`Terakhir dibaca ${d}`,mjBelumU:'Belum dibaca dalam app',mjGil:n=>n===1?'Giliran seterusnya':`Giliran ke-${n}`,mjLalu:n=>n===0?'hari ini':n===1?'semalam':`${n} hari lalu`,mjProg:(a,b)=>`${a}/${b} ms`,mjTamatP:d=>`Sasaran siap ${d}`,
 mjUlangS:'Rekod bacaan',mjMulaH:'Mula hafal juzuk ini',mjGanti:j=>`Ini menggantikan hafalan Juzuk ${j} yang sedang berjalan. Kemajuannya akan hilang.`,mjTandaD:'Tanda sudah dapat',mjTukarT:'Tukar tempoh',mjBuang:'Buang dari giliran',mjBuangY:'Tekan lagi untuk buang',
 mjPetaS:'Bila kali terakhir setiap juzuk dibaca.',mjKalS:(a,b)=>`${a} daripada ${b} hari ada murajaah`,mjLepas:'Bulan sebelum',mjDepan:'Bulan selepas',mjTiadaR:'Tiada rekod pada hari ini.',mjBebas:'Bacaan lain',
 mjSandar:'Simpan sandaran',mjSandarS:'Catatan, jadual dan skor dalam satu fail',mjHomeS:'Tanda juzuk yang sudah dapat, app susun sejuzuk sehari.',mjBuka:'Buka senarai',mjAda:'ada murajaah',mjEsok:'esok',
 mjGantiImp:'Fail ini mengandungi jadual murajaah. Gantikan jadual dalam telefon ini?'},
en:{tabMj:'Revision',mjHari:'Today',mjPeta:'Juz map',mjKal:'Calendar',mjPapar:'Revision views',
 mjSetT:'Set up your schedule',mjSetS:'Mark the juz you have memorised. You will read one juz a day, in order.',mjBelum:'not yet',mjDapat:'learned',
 mjSedang:'Juz being memorised',mjTiada:'None for now',mjTempoh:'Finish within',mjMinggu:n=>n+(n===1?' week':' weeks'),mjHariN:n=>n+(n===1?' day':' days'),mjKurangH:'One day less',mjTambahH:'One day more',
 mjKadar:(a,b,r)=>`${a===b?a:a+'–'+b} page${b>1?'s':''} a day${r?`, ${r} day${r>1?'s':''} with nothing new`:''}`,mjKetat:'Tight: miss one day and the finish date will slip.',mjSimpanT:'Save duration',mjTempohOK:'Duration changed',
 mjHU:'Saturday & Sunday for review',mjHUS:'No new pages at the weekend. Review every page of this juz you have memorised.',mjHUT:'review day',mjHURehat:d=>`Nothing new today. New pages continue ${d}.`,mjBdH:'Review day',
 mjRehat:'nothing new today',mjRehatS:d=>`Just review what you recently learned. Continues ${d}.`,mjMula:'Start schedule',
 mjKira:d=>d?`${d} juz in rotation. One round takes ${d} day${d>1?'s':''}.`:'No juz marked yet.',
 mjBaru:'New',mjBd:'Recently learned',mjUl:'Revision',ms:(a,b)=>a===b?`p. ${a}`:`pp. ${a}–${b}`,mushaf:(a,b)=>a===b?`mushaf ${a}`:`mushaf ${a}–${b}`,
 mjPenuh:'full juz',mjSep:{a:'first half',b:'second half'},mjSepT:{a:'First half',b:'Second half'},mjRekod:'Record',mjSiap:'Done',mjTanda:'Mark done',
 mjLemahN:n=>`${n} weak ayah${n>1?'s':''}`,
 mjHabis:'Done for today',mjTiadaT:'Nothing due today',mjNext:(j,d)=>`Next: Juz ${j}, ${d}.`,mjTinggal:n=>`${n} task${n>1?'s':''} left`,
 mjLama:n=>`Last revision was ${n} days ago. Start with one task.`,mjLain:'Record other reading',mjLainS:'Reading outside the schedule',
 mjSudah:'Recorded today',mjBatal:'Undo',mjBatalT:'Record undone',mjDatang:'Coming up',mjDatangT:'Next in rotation',
 mjNilai:['Not yet fluent','Fluent'],mjNilaiS:['again tomorrow','rotation moves on','other half tomorrow'],mjBagaimana:'How was your recitation?',mjBerapa:'How much did you read?',mjP1:'Full juz',mjP2:'Half',mjSepHint:'The other half continues tomorrow.',mjSemula:'Repeat, not yet fluent',mjSambung:'Continue the second half',mjSambungS:'If you have time today',
 mjSimpan:'Save record',mjTutup:'Close',mjSampai:'Memorised up to page',mjKurang:'Less',mjTambah:'More',mjTersimpan:'Record saved',
 mjMasuk:'First half joins the rotation',mjTamat:j=>`Juz ${j} memorised, alhamdulillah`,
 mjPilih:'Choose the next juz',mjPilihS:'No juz is being memorised.',mjLewat:d=>`Capped at 3 pages a day. At this pace you finish around ${d}.`,mjSasar:(n,d)=>`Target ${n} page${n>1?'s':''} today, finish ${d}`,
 mjDari:'From page',mjKe:'To',mjCukup:'Covers half a juz or more, so it counts in the rotation.',mjLog:'Saved to the calendar only; the rotation does not change.',
 mjAkhir:d=>`Last read ${d}`,mjBelumU:'Not read in the app yet',mjGil:n=>n===1?'Next in rotation':`Number ${n} in rotation`,mjLalu:n=>n===0?'today':n===1?'1 day ago':`${n} days ago`,mjProg:(a,b)=>`${a}/${b} pp.`,mjTamatP:d=>`Target finish ${d}`,
 mjUlangS:'Record reading',mjMulaH:'Start memorising this juz',mjGanti:j=>`This replaces Juz ${j}, now in progress. Its progress will be lost.`,mjTandaD:'Mark as learned',mjTukarT:'Change duration',mjBuang:'Remove from rotation',mjBuangY:'Tap again to remove',
 mjPetaS:'When each juz was last read.',mjKalS:(a,b)=>`Revised on ${a} of ${b} days`,mjLepas:'Previous month',mjDepan:'Next month',mjTiadaR:'No records on this day.',mjBebas:'Other reading',
 mjSandar:'Save a backup',mjSandarS:'Notes, schedule and scores in one file',mjHomeS:'Mark the juz you know and the app gives you one a day.',mjBuka:'Open list',mjAda:'revised',mjEsok:'tomorrow',
 mjGantiImp:'This file contains a revision schedule. Replace the schedule on this phone?'}};

window.Murajaah=function(c){
const J=window.Jadual,{V,R,t,go,toast,esc,store,bindOpen}=c;
Object.assign(c.TX.ms,TX.ms);Object.assign(c.TX.en,TX.en);c.TABOF.murajaah='murajaah';
let s=J.bersih(store.get('mj',null))||J.kosong();
// bersih() membuang keadaan untuk batal; ambil semula untuk rekod hari ini.
{const o=store.get('mj',null);if(o&&Array.isArray(o.log)&&o.log.length===s.log.length)o.log.forEach((l,i)=>{if(l.lama&&l.d===J.hari())s.log[i].lama=l.lama})}
let pap='hari',kal=null,pilih=null,st=null;
const hi=()=>J.hari();
function simpan(){const d=hi();s.log.forEach(l=>{if(l.d!==d)delete l.lama});store.set('mj',s);lencana()}

/* ---- muka surat & surah ---- */
const Q=()=>c.Q();
const p0=j=>c.pageOf(Q().js[j-1]);
// Juzuk 7 dan 26 bermula di tengah muka surat; muka surat itu milik kedua-dua juzuk.
const p1=j=>j===30?604:c.pageOf(Q().js[j]-1);
const nMs=j=>p1(j)-p0(j)+1;
function surahAsal(j,a,b){const q=Q(),w0=Math.max(q.js[j-1],q.ps[p0(j)+a-2]),pe=p0(j)+b,w1=Math.min(j<30?q.js[j]:q.w.length,pe<=604?q.ps[pe-1]:q.w.length)-1;
  const n=w=>c.ub(q.ss,w),x=n(w0),y=n(w1);return x===y?c.sName(x):`${c.sName(x)} – ${c.sName(y)}`}
// Sempang tak putus supaya nama seperti Al-Baqarah tidak terpotong di hujung baris.
const surah=(...x)=>surahAsal(...x).replace(/-/g,'\u2011');
const mush=(j,a,b)=>t('mushaf',p0(j)+a-1,p0(j)+b-1);
const lemah=(j,a,b)=>c.live().filter(n=>{const w=Q().as[c.gIdx(n.surah,n.ayah)],p=c.pageOf(w)-p0(j)+1;return c.juzOf(w)===j&&p>=a&&p<=b});
const julatSep=(j,hs)=>[J.julat(nMs(j),hs[0])[0],J.julat(nMs(j),hs[hs.length-1])[1]];
function tk(d,pendek){const h=hi(),b=J.beza(h,d);if(b===0)return t('today').toLowerCase();if(b===1)return t('mjEsok');const [,m,x]=d.split('-').map(Number),w=new Date(d+'T12:00:00').getDay();return `${pendek?'':t('days')[w]+' '}${x} ${t('mon')[m-1]}`}

/* ---- helaian bawah ---- */
let dlg=null;
function tutup(){if(dlg){const d=dlg;dlg=null;d.close();d.remove()}}
function helai(tajuk,isi){tutup();dlg=document.createElement('dialog');dlg.className='hl';dlg.setAttribute('aria-label',tajuk);
  dlg.innerHTML=`<div class="hl-in"><div class="hl-t"><h2>${esc(tajuk)}</h2><button class="hl-x" aria-label="${t('mjTutup')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${isi}</div>`;
  document.body.appendChild(dlg);const d=dlg;d.querySelector('.hl-x').onclick=tutup;d.onclick=e=>{if(e.target===d)tutup()};d.oncancel=e=>{e.preventDefault();tutup()};d.showModal();return d}
function notaHTML(L){return L.length?`<div class="sect">${t('mjLemahN',L.length)}</div><div class="group">${L.slice(0,12).map(n=>`<button class="dn" data-nota="${esc(n.id)}"><span><b>${esc(c.sName(n.surah))} : ${n.ayah}</b><small class="dn-s" dir="auto">${esc(n.perkataan||c.katName(n.kategori))}</small></span><em class="chev" aria-hidden="true">›</em></button>`).join('')}</div>`:''}
function ikatNota(d){d.querySelectorAll('[data-nota]').forEach(b=>b.onclick=()=>{const id=b.dataset.nota;tutup();c.bukaNota(id)})}
// Dua butang besar: tekan terus simpan (boleh dibatalkan).
// Keterangan butang ikut apa yang akan berlaku: kali kedua belum lancar, giliran tetap bergerak.
const nilaiHTML=(j,hs)=>{const maju=J.perlu(s,j).some(h=>!hs.includes(h))?2:1,k=[s.semula[j]&&s.semula[j]<hi()?maju:0,maju];return `<p class="nl-q">${t('mjBagaimana')}</p><div class="nl-b">${[0,1].map(r=>`<button class="nb n${r}" data-r="${r}">${t('mjNilai')[r]}<small>${t('mjNilaiS')[k[r]]}</small></button>`).join('')}</div>`};
const ikatNilai=(d,f)=>d.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>f(+b.dataset.r));
const namaSep=(j,hs)=>hs.length>1?t('mjPenuh'):t('mjSep')[hs[0]];
const lepas=(m)=>{simpan();tutup();toast(m||t('mjTersimpan'));c.render(true)};

function hUlang(j,hs){
  const n=nMs(j);let guna=hs;
  const d=helai(`${t('mjUl')} · ${t('juzN',j)}`,'<div id="ub"></div>');
  const lukis=()=>{const [a,b]=julatSep(j,guna);
    d.querySelector('#ub').innerHTML=`${hs.length>1?`<p class="nl-q">${t('mjBerapa')}</p><div class="seg tp" role="group" aria-label="${t('mjBerapa')}"><button data-p="2" aria-pressed="${guna.length>1}">${t('mjP1')}</button><button data-p="1" aria-pressed="${guna.length===1}">${t('mjP2')}</button></div>`:''}
    <p class="sub stp-s"><b>${guna.length>1?'':t('mjSepT')[guna[0]]+' · '}${t('ms',a,b)}</b><br>${mush(j,a,b)} · ${esc(surah(j,a,b))}${hs.length>1&&guna.length===1?`<br>${t('mjSepHint')}`:''}</p>
    ${nilaiHTML(j,guna)}${notaHTML(lemah(j,a,b))}`;
    d.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{const p=x.dataset.p;guna=p==='2'?hs:hs.slice(0,1);lukis();d.querySelector(`[data-p="${p}"]`).focus()});
    ikatNota(d);ikatNilai(d,r=>{J.rekodUlang(s,j,guna,r,n,hi());lepas()})};
  lukis()}
function hBaru(){
  const b=J.baru(s,hi()),p=s.plan;let ke=Math.min(p.n,Math.max(p.siap+1,b.awal+b.sasar));
  const d=helai(`${t('mjBaru')} · ${t('juzN',p.juz)}`,`<p class="nl-q">${t('mjSampai')}</p><div class="stp"><button type="button" id="sk" aria-label="${t('mjKurang')}">−</button><output id="sv" aria-live="polite"></output><button type="button" id="sl" aria-label="${t('mjTambah')}">+</button></div><p class="sub stp-s" id="ss"></p><button class="btn" id="hl-ok">${t('mjSimpan')}</button>`);
  const g=i=>d.querySelector('#'+i),lukis=()=>{g('sv').textContent=ke;g('ss').textContent=`${t('ms',p.siap+1,ke)} · ${mush(p.juz,p.siap+1,ke)} · ${surah(p.juz,p.siap+1,ke)}`;g('sk').disabled=ke<=p.siap+1;g('sl').disabled=ke>=p.n};
  g('sk').onclick=()=>{ke--;lukis()};g('sl').onclick=()=>{ke++;lukis()};lukis();
  g('hl-ok').onclick=()=>{const r=J.rekodBaru(s,ke,hi());lepas(r&&(r.tamat?t('mjTamat',p.juz):r.separuh?t('mjMasuk'):''))}}
function hLain(){
  let j=s.gilir[0]||(s.plan?s.plan.juz:1),a=1,b=1;
  const d=helai(t('mjLain'),'<div id="lb"></div>');
  const lukis=()=>{const n=nMs(j);a=Math.min(a,n);b=Math.min(Math.max(a,b),n);const pil=(x,y,v)=>Array.from({length:y-x+1},(_,i)=>`<option${v===x+i?' selected':''}>${x+i}</option>`).join('');
    const hs=['a','b'].filter(h=>{const [x,y]=J.julat(n,h);return s.gilir.includes(j)&&J.porsi(s,j).includes(h)&&a<=x&&b>=y});
    d.querySelector('#lb').innerHTML=`<label class="f" for="lj">${t('juz')}</label><select id="lj">${pil(1,30,j)}</select><div class="row"><div><label class="f" for="la">${t('mjDari')}</label><select id="la">${pil(1,n,a)}</select></div><div><label class="f" for="lk">${t('mjKe')}</label><select id="lk">${pil(a,n,b)}</select></div></div>
    <p class="sub stp-s">${mush(j,a,b)} · ${esc(surah(j,a,b))}</p><p class="fine">${hs.length?t('mjCukup'):t('mjLog')}</p>${hs.length?nilaiHTML(j,hs):`<button class="btn" id="hl-ok">${t('mjSimpan')}</button>`}`;
    const g=i=>d.querySelector('#'+i);g('lj').onchange=e=>{j=+e.target.value;a=1;b=1;lukis()};g('la').onchange=e=>{a=+e.target.value;lukis()};g('lk').onchange=e=>{b=+e.target.value;lukis()};
    ikatNilai(d,r=>{const e=J.rekodUlang(s,j,hs,r,n,hi());e.dari=a;e.ke=b;lepas()});g('hl-ok')&&(g('hl-ok').onclick=()=>{J.rekodBebas(s,j,a,b,hi());lepas()})};
  lukis()}
// Pemilih tempoh: butang minggu mengisi bilangan hari, dan − / + melaraskannya sehari demi sehari.
const HARI_MAKS=60;
const tempohHTML=()=>`<div class="tpo"><div class="seg tp" role="group" aria-label="${t('mjTempoh')}">${[1,2,3,4].map(w=>`<button type="button" data-w="${w}">${t('mjMinggu',w)}</button>`).join('')}</div>
  <div class="stp kecil"><button type="button" data-th="-1" aria-label="${t('mjKurangH')}">−</button><output aria-live="polite"></output><button type="button" data-th="1" aria-label="${t('mjTambahH')}">+</button></div>
  <label class="sw2 hu"><input type="checkbox" class="tg" data-hu><span>${t('mjHU')}<small class="fine">${t('mjHUS')}</small></span></label>
  <p class="sub stp-s"></p><p class="fine warn" role="status"></p></div>`;
// n = baki muka surat. ubah(h) dipanggil setiap kali bilangan hari berubah.
// hu = Sabtu & Ahad hari ulang: kadar dikira ikut hari hafal sahaja.
function ikatTempoh(el,h,n,min,ubah,hu=true){
  const e=el.querySelector('.tpo'),cb=e.querySelector('[data-hu]');cb.checked=hu;cb.onchange=()=>{hu=cb.checked;lukis()};
  const lukis=()=>{const k=J.kadar(n,J.hariHafal(hu,hi(),h));
    e.querySelectorAll('[data-w]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.w*7===h)});
    e.querySelector('output').textContent=t('mjHariN',h);e.querySelector('[data-th="-1"]').disabled=h<=min;e.querySelector('[data-th="1"]').disabled=h>=HARI_MAKS;
    const siap=J.akhirHafal(hu,J.tambah(hi(),h-1));e.querySelector('.sub').innerHTML=`${t('mjKadar',k.min,k.max,k.rehat)}<br>${k.lebih?'':t('mjTamatP',tk(siap))}`;
    e.querySelector('.warn').textContent=k.lebih?t('mjLewat',tk(J.hariKe(hu,hi(),k.hari))):k.ketat?t('mjKetat'):'';ubah(h,hu)};
  e.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{h=+b.dataset.w*7;lukis()});
  e.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{h=Math.min(HARI_MAKS,Math.max(min,h+ +b.dataset.th));lukis()});lukis()}
function hMula(j){
  const p=s.plan,sama=p&&p.juz===j,n=sama?p.n-J.baru(s,hi()).awal:nMs(j),min=sama?Math.min(7,Math.ceil(n/3)):7;
  let h=sama?Math.min(HARI_MAKS,Math.max(min,J.beza(hi(),p.tamat)+1)):21,hu=sama?p.hu!==false:true;
  const d=helai(`${t('juzN',j)} · ${t(sama?'mjTukarT':'mjMulaH')}`,`${p&&!sama&&p.siap?`<p class="fine warn">${t('mjGanti',p.juz)}</p>`:''}<p class="nl-q">${t('mjTempoh')}</p>${tempohHTML()}<button class="btn" id="hl-ok">${t(sama?'mjSimpanT':'mjMulaH')}</button>`);
  ikatTempoh(d,h,n,min,(x,y)=>{h=x;hu=y},hu);
  d.querySelector('#hl-ok').onclick=()=>{if(sama)J.ubahTempoh(s,h,hi(),hu);else J.rancang(s,j,h,hi(),nMs(j),hu);pap='hari';lepas(sama?t('mjTempohOK'):'')}}
function hPilih(){const d=helai(t('mjPilih'),`<div class="pt">${Array.from({length:30},(_,i)=>i+1).map(j=>`<button data-pj="${j}"${J.status(s,j)!=='belum'?' disabled':''}><b>${j}</b></button>`).join('')}</div>`);d.querySelectorAll('[data-pj]').forEach(b=>b.onclick=()=>hMula(+b.dataset.pj))}
function hJuz(j){
  const x=J.status(s,j),n=nMs(j),e=s.akhir[j],no=s.gilir.indexOf(j)+1;
  const baris=no?`<div class="jr"><b>${t('mjGil',no)}${x==='hafal'?' · '+t('mjSep').a:''}</b>${e?`<span${e.r?'':' class="bl"'}>${t('mjNilai')[e.r]}</span>`:''}<small>${e?t('mjAkhir',tk(e.d,1)):t('mjBelumU')}</small></div>`:'';
  const bt=(id,k,cl='ghost')=>`<button class="btn ${cl}" id="${id}">${t(k)}</button>`;
  const d=helai(t('juzN',j),`<p class="sub">${mush(j,1,n)} · ${esc(surah(j,1,n))}</p>${x==='hafal'?`<div class="jr"><b>${t('mjBaru')}</b><span>${t('mjProg',s.plan.siap,n)}</span><small>${t('mjTamatP',tk(J.siapPada(s.plan)))}</small></div>`:''}${baris}
  <div class="jb">${no?bt('ju','mjUlangS',''):''}${x==='hafal'?bt('jm','mjTukarT'):''}${x==='belum'?bt('jm','mjMulaH',''):''}${x!=='dapat'?bt('jd','mjTandaD'):''}${x!=='belum'?`<button class="link del" id="jx">${t('mjBuang')}</button>`:''}</div>${notaHTML(lemah(j,1,n))}`);
  const on=(i,f)=>{const b=d.querySelector('#'+i);b&&(b.onclick=f)};ikatNota(d);
  on('ju',()=>hUlang(j,J.perlu(s,j)));on('jm',()=>hMula(j));on('jd',()=>{J.tandaDapat(s,j);lepas()});
  let yakin=false;on('jx',e=>{if(!yakin){yakin=true;e.currentTarget.textContent=t('mjBuangY');return}J.buang(s,j);lepas()})}

/* ---- tugas ---- */
const CK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function tugas(H){
  const L=[];
  if(H.baru&&H.baru.rehat&&!H.baru.buat){const b=H.baru;L.push({k:'baru',rehat:true,j:b.juz,tag:t('mjBaru'),tj:`${t('juzN',b.juz)} · ${t(b.ulangH?'mjHUT':'mjRehat')}`,sub:t(b.ulangH?'mjHURehat':'mjRehatS',tk(b.sambung)),act:t('mjRekod')})}
  else if(H.baru){const b=H.baru,a=b.awal+1,k=b.awal+Math.max(b.sasar,b.rehat?b.buat:0);L.push({k:'baru',siap:b.siap,j:b.juz,tag:t('mjBaru'),tj:`${t('juzN',b.juz)} · ${t('ms',a,k)}`,sub:`${mush(b.juz,a,k)} · ${surah(b.juz,a,k)}`,nota:b.lewat?t('mjLewat',tk(b.anggar)):t('mjSasar',b.sasar,tk(J.siapPada(s.plan))),act:t('mjRekod')})}
  if(H.dapat){const x=H.dapat;L.push({k:'dapat',siap:x.siap,j:x.juz,tag:t(x.ulangH?'mjBdH':'mjBd'),tj:`${t('juzN',x.juz)} · ${t('ms',x.dari,x.ke)}`,sub:`${mush(x.juz,x.dari,x.ke)} · ${surah(x.juz,x.dari,x.ke)}`,n:lemah(x.juz,x.dari,x.ke).length,act:t('mjTanda')})}
  const u=H.ulang;if(u){const [a,b]=julatSep(u.juz,u.sep);L.push({k:'ulang',siap:u.siap,j:u.juz,hs:u.sep.join(''),tag:t('mjUl'),tj:`${t('juzN',u.juz)} · ${namaSep(u.juz,u.sep)}`,sub:`${mush(u.juz,a,b)} · ${surah(u.juz,a,b)}`,nota:u.semula?t('mjSemula'):'',n:lemah(u.juz,a,b).length,act:t('mjRekod')})}
  return L}
const kad=x=>`<div class="tg${x.siap?' ok':''}"><div class="tg-b"><small class="tg-k k-${x.k}">${x.tag}</small><b>${x.tj}</b><span>${esc(x.sub)}</span>${x.nota&&!x.siap?`<span class="tg-n">${x.nota}</span>`:''}${x.n?`<span class="tg-w">${t('mjLemahN',x.n)}</span>`:''}</div>${x.siap?`<i class="tg-ok" role="img" aria-label="${t('mjSiap')}">${CK}</i>`:`<button class="btn small${x.rehat?' ghost':''}" data-tg="${x.k}" data-j="${x.j}" data-hs="${x.hs||''}" aria-label="${x.act}: ${x.tag}, ${x.tj}">${x.act}</button>`}</div>`;
const logTxt=l=>{const k={baru:'mjBaru',dapat:'mjBd',ulang:'mjUl',bebas:'mjBebas'}[l.jenis];
  return `<div class="lg"><span><b>${t('juzN',l.juz)} · ${t('ms',l.dari,l.ke)}</b><small>${t(k)} · ${esc(surah(l.juz,l.dari,Math.min(l.ke,nMs(l.juz))))}</small></span>${l.jenis==='ulang'?`<em class="lr r${l.r}">${t('mjNilai')[l.r]}</em>`:''}`};
const akan=()=>J.seterusnya(s,hi(),5).map(x=>({j:x.juz,d:x.d,sep:x.sep}));
const lamaTak=()=>{const L=s.log[s.log.length-1];return L?J.beza(L.d,hi()):0};

function vHari(){
  const h=hi(),H=J.hariIni(s,h),L=tugas(H),A=akan(),akhir=s.log[s.log.length-1],g=lamaTak();
  const habis=!H.tinggal;
  return `${g>1?`<p class="ingat" role="status">${t('mjLama',g)}</p>`:''}
  ${habis?`<div class="habis"><i>${CK}</i><div><b>${t(H.selesai.length?'mjHabis':'mjTiadaT')}</b>${A.length?`<span>${t('mjNext',A[0].j,tk(A[0].d))}</span>`:''}</div></div>`:''}
  ${L.length?`<div class="tgs">${L.map(kad).join('')}</div>`:''}
  ${H.ulang&&H.ulang.siap&&s.baki[H.ulang.juz]&&H.ulang.r?`<button class="addq" data-mj="sambung"><i aria-hidden="true">${c.IC.book}</i><span><b>${t('mjSambung')}</b><small>${t('mjSambungS')}</small></span><em class="chev" aria-hidden="true">›</em></button>`:''}
  ${s.plan?'':`<button class="addq" data-mj="pilih"><i aria-hidden="true">${c.IC.book}</i><span><b>${t('mjPilih')}</b><small>${t('mjPilihS')}</small></span><em aria-hidden="true">+</em></button>`}
  <button class="addq" data-mj="lain"><i aria-hidden="true">${c.IC.pen}</i><span><b>${t('mjLain')}</b><small>${t('mjLainS')}</small></span><em aria-hidden="true">+</em></button>
  ${H.selesai.length?`<div class="sect">${t('mjSudah')}${akhir&&akhir.d===h&&akhir.lama?`<button class="link" data-mj="batal">${t('mjBatal')}</button>`:''}</div><div class="group">${H.selesai.slice().reverse().map(l=>logTxt(l)+'</div>').join('')}</div>`:''}
  ${A.length?`<div class="sect">${t('mjDatangT')}</div><div class="group">${A.slice(0,5).map(x=>`<div class="lg"><span><b>${t('juzN',x.j)}${x.sep.length<2?' · '+t('mjSep')[x.sep[0]]:''}</b></span><em class="lt">${tk(x.d)}</em></div>`).join('')}</div>`:''}`}
function vPeta(){
  return `<p class="sub">${t('mjPetaS')}</p><div class="pt">${Array.from({length:30},(_,i)=>i+1).map(j=>{const x=J.status(s,j),e=s.akhir[j],lalu=e?t('mjLalu',J.beza(e.d,hi())):'–';
    const ket=x==='hafal'?t('mjProg',s.plan.siap,s.plan.n):x==='dapat'?lalu:'–';
    return `<button class="${x}${e&&!e.r&&x==='dapat'?' lemah':''}" data-juz="${j}" aria-label="${t('juzN',j)}, ${x==='belum'?t('mjBelum'):x==='hafal'?t('mjSedang')+', '+ket:t('mjDapat')+', '+(e?t('mjAkhir',lalu)+', '+t('mjNilai')[e.r]:t('mjBelumU'))}"><b>${j}</b><small>${ket}</small></button>`}).join('')}</div>
  <button class="addq" data-mj="sandar"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 21h14"/></svg></i><span><b>${t('mjSandar')}</b><small>${t('mjSandarS')}</small></span></button>`}
function vKal(){
  const h=hi();if(!kal)kal=h.slice(0,7);if(!pilih||pilih.slice(0,7)!==kal)pilih=kal===h.slice(0,7)?h:null;
  const [y,m]=kal.split('-').map(Number),n=new Date(y,m,0).getDate(),w=new Date(y,m-1,1).getDay(),ada={};s.log.forEach(l=>{ada[l.d]=(ada[l.d]||0)+1});
  const ds=Array.from({length:n},(_,i)=>`${kal}-${String(i+1).padStart(2,'0')}`),lalu=ds.filter(d=>d<=h),b=lalu.filter(d=>ada[d]).length;
  return `<div class="kt"><button class="iconbtn" data-kal="-1" aria-label="${t('mjLepas')}">‹</button><b>${t('mon')[m-1]} ${y}</b><button class="iconbtn" data-kal="1" aria-label="${t('mjDepan')}"${kal>=h.slice(0,7)?' disabled':''}>›</button></div>
  <div class="kg group">${t('dayS').map(x=>`<span class="kh">${x}</span>`).join('')}${'<span></span>'.repeat(w)}${ds.map((d,i)=>`<button data-d="${d}" class="${ada[d]?'ada':''}${d===h?' kini':''}" aria-pressed="${d===pilih}"${d>h?' disabled':''} aria-label="${i+1} ${t('mon')[m-1]}${ada[d]?', '+t('mjAda'):''}">${i+1}</button>`).join('')}</div>
  <p class="kalS">${t('mjKalS',b,lalu.length)}</p>
  ${pilih?`<div class="sect">${tk(pilih)}</div><div class="group">${s.log.filter(l=>l.d===pilih).map(l=>logTxt(l)+'</div>').join('')||`<p class="kos">${t('mjTiadaR')}</p>`}</div>`:''}`}

function vSedia(){
  if(!st)st={x:{1:1,2:1,3:1,4:1},j:5,h:21,hu:true};
  const nd=Object.values(st.x).filter(Boolean).length;if(st.x[st.j])st.j=0;
  V.innerHTML=`<h1>${t('mjSetT')}</h1><p class="sub">${t('mjSetS')}</p>
  <div class="pt">${Array.from({length:30},(_,i)=>i+1).map(j=>{const v=st.x[j]||0;return `<button data-s="${j}" class="${v?'dapat':'belum'}" aria-pressed="${!!v}" aria-label="${t('juzN',j)}, ${t(v?'mjDapat':'mjBelum')}"><b>${j}</b><small>${v?t('mjDapat'):'–'}</small></button>`}).join('')}</div>
  <p class="fine" role="status">${t('mjKira',nd)}</p>
  <div class="panel"><label class="f" for="sj">${t('mjSedang')}</label><select id="sj"><option value="0">${t('mjTiada')}</option>${Array.from({length:30},(_,i)=>i+1).filter(j=>!st.x[j]).map(j=>`<option value="${j}"${st.j===j?' selected':''}>${t('juzN',j)}</option>`).join('')}</select>
  ${st.j?`<p class="f lb">${t('mjTempoh')}</p>${tempohHTML()}`:''}</div>
  <button class="btn" id="smula" style="margin-top:16px"${nd||st.j?'':' disabled'}>${t('mjMula')}</button>`;
  const lagi=(sel)=>{const y=scrollY;vSedia();scrollTo(0,y);const e=V.querySelector(sel);e&&e.focus({preventScroll:true})};
  V.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const j=b.dataset.s;st.x[j]=st.x[j]?0:1;lagi(`[data-s="${j}"]`)});
  V.querySelector('#sj').onchange=e=>{st.j=+e.target.value;lagi('#sj')};
  if(st.j)ikatTempoh(V,st.h,nMs(st.j),7,(h,hu)=>{st.h=h;st.hu=hu},st.hu!==false);
  V.querySelector('#smula').onclick=()=>{const L=Object.keys(st.x).filter(j=>st.x[j]).map(Number);s=J.kosong();J.mula(s,L);if(st.j)J.rancang(s,st.j,st.h,hi(),nMs(st.j),st.hu!==false);st=null;simpan();c.render()}}

R.murajaah=()=>{
  if(!s.sedia)return vSedia();
  V.innerHTML=`<h1>${t('tabMj')}</h1><div class="seg mjs" role="group" aria-label="${t('mjPapar')}">${[['hari','mjHari'],['peta','mjPeta'],['kal','mjKal']].map(x=>`<button data-pap="${x[0]}" aria-pressed="${pap===x[0]}">${t(x[1])}</button>`).join('')}</div>${pap==='hari'?vHari():pap==='peta'?vPeta():vKal()}`;
  const semua=(q,f)=>V.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b));
  semua('[data-pap]',b=>{pap=b.dataset.pap;c.render(true)});
  semua('[data-tg]',b=>{const j=+b.dataset.j,k=b.dataset.tg;if(k==='baru')hBaru();else if(k==='ulang')hUlang(j,b.dataset.hs.split(''));else{J.rekodDapat(s,hi());lepas()}});
  semua('[data-mj]',b=>({sambung(){const j=J.ulangan(s,hi()).juz;hUlang(j,J.perlu(s,j))},lain:hLain,pilih:hPilih,sandar:c.eksport,batal(){J.batal(s);simpan();toast(t('mjBatalT'));c.render(true)}})[b.dataset.mj]());
  semua('[data-juz]',b=>hJuz(+b.dataset.juz));
  semua('[data-kal]',b=>{const [y,m]=kal.split('-').map(Number),d=new Date(y,m-1+ +b.dataset.kal,1);kal=J.hari(d).slice(0,7);c.render(true)});
  semua('[data-d]',b=>{pilih=b.dataset.d;c.render(true)})};

// Kad di skrin Utama.
function kadUtama(){
  if(!s.sedia)return `<section class="focus"><div class="fc-top"><span class="pill">${t('tabMj')}</span></div><b class="fc-t">${t('mjSetT')}</b><p>${t('mjHomeS')}</p><div class="fc-act"><button class="btn" data-go="murajaah">${t('mjMula')}</button></div></section>`;
  const H=J.hariIni(s,hi()),L=tugas(H).filter(x=>!x.rehat),A=akan(),g=lamaTak();
  return `<section class="focus"><div class="fc-top"><span class="pill">${t('mjHari')}</span><span class="fc-when">${H.tinggal?t('mjTinggal',H.tinggal):''}</span></div>
  ${g>1?`<p class="fc-g">${t('mjLama',g)}</p>`:''}
  ${L.length?`<ul class="fl">${L.map(x=>`<li${x.siap?' class="ok"':''}><i aria-hidden="true">${x.siap?CK:''}</i><span><b>${x.tj}</b><small>${x.tag}${x.siap?' · '+t('mjSiap').toLowerCase():''}</small></span></li>`).join('')}</ul>`:`<b class="fc-t">${t(H.selesai.length?'mjHabis':'mjTiadaT')}</b>${A.length?`<p>${t('mjNext',A[0].j,tk(A[0].d))}</p>`:''}`}
  <div class="fc-act"><button class="btn" data-go="murajaah">${t('mjBuka')}</button></div></section>`}
function lencana(){const b=document.querySelector('[data-tab-go=murajaah]');if(!b||!Q())return;const n=s.sedia?J.hariIni(s,hi()).tinggal:0;b.classList.toggle('ada',n>0);if(n)b.setAttribute('aria-label',`${t('tabMj')}, ${t('mjTinggal',n)}`);else b.removeAttribute('aria-label')}
let hariAkhir=hi();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&hariAkhir!==hi()){hariAkhir=hi();kal=pilih=null;lencana();if(!dlg&&/^(#home|#murajaah|)$/.test(location.hash))c.render()}});
addEventListener('hashchange',tutup);
return {kadUtama,lencana,
  data:()=>{const o=JSON.parse(JSON.stringify(s));o.log.forEach(l=>{delete l.lama});return o},
  import(o){const b=J.bersih(o);if(!b||!b.sedia)return false;if(s.sedia&&!confirm(t('mjGantiImp')))return false;s=b;simpan();return true}};
};
})();
