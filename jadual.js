// Jadual murajaah: logik sahaja, tiada DOM, supaya boleh diuji dengan node (ujian/jadual.test.js).
// Giliran biasa: juzuk yang sudah dapat dibaca ikut turutan, sejuzuk sehari. Depan senarai = seterusnya.
// Tarikh = teks tempatan 'YYYY-MM-DD'. Separuh juzuk = 'a' / 'b'.
(function(root){
const pad=n=>String(n).padStart(2,'0');
const hari=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const utc=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
const beza=(a,b)=>Math.round((utc(b)-utc(a))/864e5);   // b - a, dalam hari
const tambah=(s,n)=>new Date(utc(s)+n*864e5).toISOString().slice(0,10);
// Minggu bermula Isnin. hk = hari dalam minggu, 0 = Isnin ... 6 = Ahad.
const hk=d=>(new Date(utc(d)).getUTCDay()+6)%7;
const isnin=d=>tambah(d,-hk(d));
const hujung=d=>hk(d)>=5;
const RENTAK=[10,5];                // muka surat baru seminggu: 10 = siap 2 minggu, 5 = siap 4 minggu
// gilir: turutan juzuk. baki: separuh yang belum dibaca dalam pusingan ini. semula: tarikh "belum lancar" pertama.
// akhir: bacaan terakhir {d, r} setiap juzuk (r 1 = lancar, 0 = belum lancar).
const kosong=()=>({v:2,sedia:false,plan:null,gilir:[],baki:{},semula:{},akhir:{},log:[]});
// Pembahagian separuh: juzuk n muka surat -> [1..floor(n/2)], [floor(n/2)+1..n]
const julat=(n,h)=>{const m=Math.floor(n/2);return h==='a'?[1,m]:[m+1,n]};
const status=(s,j)=>s.plan&&s.plan.juz===j?'hafal':s.gilir.includes(j)?'dapat':'belum';
// Juzuk yang masih dihafal hanya ada separuh pertama dalam giliran.
const porsi=(s,j)=>s.plan&&s.plan.juz===j?['a']:['a','b'];
const perlu=(s,j)=>s.baki[j]||porsi(s,j);

function mula(s,list){s.gilir=list.slice().sort((a,b)=>a-b);s.sedia=true;return s}
function lupakan(s,j){s.gilir=s.gilir.filter(x=>x!==j);delete s.baki[j];delete s.semula[j];delete s.akhir[j]}
function rancang(s,juz,n,m,a,p){putus(s);if(s.plan)lupakan(s,s.plan.juz);lupakan(s,juz);s.plan={juz,n,siap:0,minggu:[],ubah:{}};s.sedia=true;if(m)susun(s,m,a,p);return s}

const logHari=(s,hi)=>s.log.filter(l=>l.d===hi);
// Tugas ulangan hari ini. Satu sahaja sehari; selepas direkod, tugas itu siap dan giliran menunggu esok.
function ulangan(s,hi){
  const L=logHari(s,hi).filter(l=>l.jenis==='ulang'),l=L[L.length-1];
  if(l)return {juz:l.juz,sep:l.sep,siap:true,r:l.r};
  const j=s.gilir[0];return j?{juz:j,sep:perlu(s,j),siap:false,semula:!!s.semula[j]}:null}
// Giliran selepas ini, dengan andaian semuanya lancar: [{juz,sep,d}]
function seterusnya(s,hi,n){
  const u=ulangan(s,hi),L=u&&!u.siap?s.gilir.slice(1):s.gilir.slice();
  return L.slice(0,n).map((j,i)=>({juz:j,sep:perlu(s,j),d:tambah(hi,i+1)}))}

/* ---- hafalan baru: templat mingguan ikut blok 5 muka surat ----
   plan = {juz, n, siap, minggu:[{m, a, p}], ubah:{tarikh:[dari,ke]}}
   m = Isnin minggu itu, a = muka surat baru pertama minggu itu, p = 5 / 10 / 20 muka surat baru seminggu.
   Minggu selepas entri terakhir menyambung dengan p yang sama. ubah = tugas hari yang ditukar sendiri ([0,0] = tiada hafalan).
   Corak 10: Isn-Sel blok 1, Rab-Kha blok 2, Jum gabung, Sab/Ahd ulang semua yang sudah dihafal.
   Corak 5: satu muka surat baru sehari Isn-Jum; Sab dan Ahd ulang kumpulan 10 muka surat semasa (1-5, 1-10, 11-15, 11-20). */
function minggu(p,d){
  const m=isnin(d),L=(p.minggu||[]).filter(x=>x.m<=m);if(!L.length)return null;
  const e=L[L.length-1],k=Math.round(beza(e.m,m)/7);return {m,a:e.a+k*e.p,p:e.p}}
// Tugas templat untuk hari ke-h (0 = Isnin ... 6 = Ahad) dalam minggu yang bermula pada muka surat a.
// k = hari ke berapa untuk blok yang sama (1 = blok baru).
function templat(a,p,n,h){
  if(a>n)return null;const e=Math.min(n,a+p-1),B=[];
  if(p===5){if(h>4){const g=Math.floor((a-1)/10)*10+1;return {dari:g,ke:e,jenis:'hujung',k:0}}
    const x=a+h;return x<=e?{dari:x,ke:x,jenis:'satu',k:0}:{dari:a,ke:e,jenis:'ulang',k:0}}for(let x=a;x<=e;x+=5)B.push([x,Math.min(e,x+4)]);
  if(h>4){if(e<=10)return {dari:1,ke:e,jenis:'hujung',k:0};const t=Math.round(e/10)*5;return h===5?{dari:1,ke:t,jenis:'hujung',k:0}:{dari:t+1,ke:e,jenis:'hujung',k:0}}
  if(h===4)return B.length>1?{dari:a,ke:e,jenis:'gabung',k:0}:{dari:B[0][0],ke:B[0][1],jenis:'ulang',k:p===5?5:0};
  const S=p===5?[0,0,0,0,0]:p===10?[0,0,1,1]:[0,1,2,3];
  if(S[h]>=B.length)return {dari:B[B.length-1][0],ke:B[B.length-1][1],jenis:'ulang',k:0};
  const k=h-S.indexOf(S[h])+1;return {dari:B[S[h]][0],ke:B[S[h]][1],jenis:k===1?'baru':'ulang',k}}
// Tugas hafalan pada tarikh d: {juz,dari,ke,jenis,k,siap} ; {rehat} ; {perlu} (jadual belum disusun) ; null.
function hafal(s,d){
  const p=s.plan;if(!p)return null;
  const sudah=logHari(s,d).some(l=>(l.jenis==='baru'||l.jenis==='dapat')&&l.juz===p.juz);
  const u=(p.ubah||{})[d];
  if(u){if(!u[0])return {juz:p.juz,rehat:true,siap:true,ubah:true};return {juz:p.juz,dari:u[0],ke:u[1],jenis:'ubah',k:0,siap:sudah,ubah:true}}
  const w=minggu(p,d);if(!w)return (p.minggu||[]).length?{juz:p.juz,rehat:true,siap:true,belum:true}:{juz:p.juz,perlu:true,siap:false};
  const t=templat(w.a,w.p,p.n,hk(d));if(!t)return {juz:p.juz,rehat:true,siap:true};
  return {juz:p.juz,...t,siap:sudah}}
const mingguIni=(s,d)=>{const m=isnin(d);return Array.from({length:7},(_,i)=>{const x=tambah(m,i);return {d:x,...(hafal(s,x)||{})}})};
// Anggaran siap: Jumaat minggu yang meliputi muka surat terakhir.
function anggarSiap(p){const L=p.minggu||[];if(!L.length)return null;const e=L[L.length-1],k=Math.max(0,Math.ceil((p.n-e.a+1)/e.p)-1);return tambah(e.m,k*7+4)}
// Susun atau ubah jadual mulai minggu m. Muka surat sebelum a dianggap sudah dihafal.
function susun(s,m,a,p){
  const x=s.plan;if(!x)return;putus(s);m=isnin(m);
  x.minggu=(x.minggu||[]).filter(e=>e.m<m).concat({m,a,p});
  Object.keys(x.ubah||{}).forEach(d=>{if(d>=m)delete x.ubah[d]});
  if(a-1>x.siap){x.siap=a-1;if(x.siap>=Math.floor(x.n/2)&&!s.gilir.includes(x.juz))s.gilir.push(x.juz)}}
function ubahHari(s,d,ab){const x=s.plan;if(!x)return;putus(s);x.ubah=x.ubah||{};if(ab)x.ubah[d]=ab;else delete x.ubah[d]}
function hariIni(s,hi){
  const h=hafal(s,hi),b=h&&!h.rehat?h:null,u=ulangan(s,hi);
  return {baru:b,hafal:h,dapat:null,ulang:u,tinggal:[b,u].filter(x=>x&&!x.siap).length,selesai:logHari(s,hi)}}
/* ---- rekod (setiap rekod simpan keadaan sebelum, supaya rekod terakhir boleh dibatalkan) ---- */
const MEDAN=['plan','gilir','baki','semula','akhir'];
const gambar=s=>JSON.parse(JSON.stringify(Object.fromEntries(MEDAN.map(k=>[k,s[k]]))));
let no=0;
function tolak(s,e,hi,iso){e.id=Date.now().toString(36)+(no++).toString(36);e.d=hi;e.t=iso||new Date().toISOString();s.log.push(e);return e}
function rekodBaru(s,ke,hi,iso,dari0){
  const p=s.plan;if(!p||ke<=p.siap||ke>p.n)return null;
  const lama=gambar(s),dari=Math.min(dari0||p.siap+1,p.siap+1),m=Math.floor(p.n/2),juz=p.juz,separuh=p.siap<m&&ke>=m,tamat=ke===p.n;
  p.siap=ke;
  if(separuh||tamat){if(!s.gilir.includes(juz))s.gilir.push(juz)}
  if(tamat){s.plan=null;delete s.baki[juz]}
  return {e:tolak(s,{jenis:'baru',juz,dari,ke,lama},hi,iso),separuh:separuh&&!tamat,tamat}}
// Tanda siap tugas hafalan hari ini. Muka surat yang belum pernah dihafal dikira hafalan baru; selainnya ulangan juzuk semasa.
function rekodHafal(s,hi,iso){
  const h=hafal(s,hi);if(!h||h.rehat||h.perlu||h.siap)return null;
  if(h.ke>s.plan.siap)return rekodBaru(s,h.ke,hi,iso,h.dari);
  return {e:tolak(s,{jenis:'dapat',juz:h.juz,dari:h.dari,ke:h.ke,lama:gambar(s)},hi,iso)}}
// Lancar: juzuk pergi ke hujung giliran. Belum lancar: ulang sekali lagi esok, kemudian giliran bersambung
// walaupun masih belum lancar, supaya satu juzuk tidak menahan yang lain.
function rekodUlang(s,juz,hs,r,n,hi,iso){
  if(!s.gilir.includes(juz))return null;const ada=porsi(s,juz);hs=hs.filter(h=>ada.includes(h)).sort();if(!hs.length)return null;
  const lama=gambar(s),lulus=r===1||(s.semula[juz]&&s.semula[juz]<hi);
  if(lulus){
    const baki=perlu(s,juz).filter(h=>!hs.includes(h));delete s.semula[juz];
    if(baki.length)s.baki[juz]=baki;else{delete s.baki[juz];s.gilir=s.gilir.filter(x=>x!==juz).concat(juz)}
  }else{s.semula[juz]=s.semula[juz]||hi;s.gilir=[juz].concat(s.gilir.filter(x=>x!==juz))}
  s.akhir[juz]={d:hi,r};
  return tolak(s,{jenis:'ulang',juz,dari:julat(n,hs[0])[0],ke:julat(n,hs[hs.length-1])[1],sep:hs,r,lama},hi,iso)}
function rekodBebas(s,juz,dari,ke,hi,iso){return tolak(s,{jenis:'bebas',juz,dari,ke,lama:gambar(s)},hi,iso)}
function batal(s){const e=s.log[s.log.length-1];if(!e||!e.lama)return null;s.log.pop();Object.assign(s,e.lama);return e}
// Perubahan giliran secara manual: rekod lama tidak boleh dibatalkan merentasinya.
function putus(s){s.log.forEach(l=>{delete l.lama})}
function tandaDapat(s,juz){putus(s);if(s.plan&&s.plan.juz===juz){s.plan=null;delete s.baki[juz]}if(!s.gilir.includes(juz))s.gilir.push(juz);s.sedia=true}
function buang(s,juz){putus(s);if(s.plan&&s.plan.juz===juz)s.plan=null;lupakan(s,juz)}

/* Bersihkan data import: hanya bentuk yang dikenali diterima. */
function bersih(o){
  if(!o||typeof o!=='object'||o.v!==2)return null;
  const T=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(utc(x))?x:null,N=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const sep=x=>Array.isArray(x)?['a','b'].filter(h=>x.includes(h)):[];
  const s=kosong();s.sedia=!!o.sedia;
  s.gilir=[...new Set(Array.isArray(o.gilir)?o.gilir:[])].filter(j=>N(j,1,30));
  // Jadual lama (mula/tamat) tiada templat mingguan: minggu kosong, dan app minta ia disusun semula.
  const p=o.plan;if(p&&N(p.juz,1,30)&&N(p.n,18,24)&&N(p.siap,0,p.n-1)){
    const W=(Array.isArray(p.minggu)?p.minggu:[]).filter(e=>e&&T(e.m)&&hk(e.m)===0&&N(e.a,1,p.n)&&RENTAK.includes(e.p)).sort((x,y)=>x.m<y.m?-1:1).map(e=>({m:e.m,a:e.a,p:e.p}));
    const U={};Object.entries(p.ubah&&typeof p.ubah==='object'?p.ubah:{}).forEach(([d,v])=>{if(T(d)&&Array.isArray(v)&&(v[0]===0&&v[1]===0||N(v[0],1,p.n)&&N(v[1],v[0],p.n)))U[d]=[v[0],v[1]]});
    s.plan={juz:p.juz,n:p.n,siap:p.siap,minggu:W,ubah:U}}
  s.gilir.forEach(j=>{const b=sep((o.baki||{})[j]).filter(h=>porsi(s,j).includes(h)),e=(o.akhir||{})[j],u=T((o.semula||{})[j]);
    if(b.length)s.baki[j]=b;if(u)s.semula[j]=u;if(e&&T(e.d)&&N(e.r,0,1))s.akhir[j]={d:e.d,r:e.r}});
  (Array.isArray(o.log)?o.log:[]).forEach((l,i)=>{if(!l||!['baru','dapat','ulang','bebas'].includes(l.jenis)||!N(l.juz,1,30)||!N(l.dari,1,24)||!N(l.ke,l.dari,24)||!T(l.d))return;
    const e={id:'i'+i,jenis:l.jenis,juz:l.juz,dari:l.dari,ke:l.ke,d:l.d,t:isNaN(new Date(l.t))?l.d+'T12:00:00':new Date(l.t).toISOString()};
    if(l.jenis==='ulang'){e.sep=sep(l.sep);if(!e.sep.length||!N(l.r,0,1))return;e.r=l.r}
    s.log.push(e)});
  return s}

const J={kosong,hari,beza,tambah,hk,isnin,hujung,RENTAK,julat,status,porsi,perlu,mula,rancang,susun,ubahHari,minggu,templat,hafal,mingguIni,anggarSiap,ulangan,seterusnya,hariIni,logHari,rekodBaru,rekodHafal,rekodUlang,rekodBebas,batal,tandaDapat,buang,bersih};
if(typeof module!=='undefined'&&module.exports)module.exports=J;else root.Jadual=J;
})(this);
