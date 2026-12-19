// Jadual murajaah: logik sahaja, tiada DOM, supaya boleh diuji dengan node (ujian/jadual.test.js).
// Giliran biasa: juzuk yang sudah dapat dibaca ikut turutan, sejuzuk sehari. Depan senarai = seterusnya.
// Tarikh = teks tempatan 'YYYY-MM-DD'. Separuh juzuk = 'a' / 'b'.
(function(root){
const MAKS_BARU=3;                // had muka surat hafalan baru sehari
const pad=n=>String(n).padStart(2,'0');
const hari=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const utc=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
const beza=(a,b)=>Math.round((utc(b)-utc(a))/864e5);   // b - a, dalam hari
const tambah=(s,n)=>new Date(utc(s)+n*864e5).toISOString().slice(0,10);
// Hari ulang: bila hu aktif, Sabtu dan Ahad tiada hafalan baru; hari itu untuk ulang muka surat juzuk semasa yang sudah dihafal.
const hujung=d=>{const w=new Date(utc(d)).getUTCDay();return w===0||w===6};
const cuti=(hu,d)=>!!hu&&hujung(d);
const huP=p=>p.hu!==false;          // jadual lama tanpa medan hu: hari ulang aktif
// Bilangan hari hafal dari a hingga b (termasuk kedua-duanya).
function kerja(hu,a,b){let n=0;for(let d=a;d<=b;d=tambah(d,1))if(!cuti(hu,d))n++;return n}
// Hari hafal ke-k (bermula 1) dari tarikh d.
function hariKe(hu,d,k){let x=d,i=0;for(;;){if(!cuti(hu,x)&&++i>=k)return x;x=tambah(x,1)}}
// Hari hafal dalam tempoh 'tempoh' hari bermula d.
const hariHafal=(hu,d,tempoh)=>kerja(hu,d,tambah(d,tempoh-1));
// Hari hafal terakhir pada atau sebelum d (tarikh siap sebenar bila tamat jatuh hujung minggu).
function akhirHafal(hu,d){let x=d;for(let i=0;i<3&&cuti(hu,x);i++)x=tambah(x,-1);return x}
const siapPada=p=>akhirHafal(huP(p),p.tamat);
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
function rancang(s,juz,tempoh,hi,n,hu=true){putus(s);if(s.plan)lupakan(s,s.plan.juz);lupakan(s,juz);s.plan={juz,mula:hi,tamat:tambah(hi,tempoh-1),siap:0,n,hu:!!hu};s.sedia=true;return s}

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

// Garis rentak: jumlah muka surat yang patut siap pada hujung hari ke-i (bermula 0), diagih sekata sepanjang T hari.
// Bila tempoh lebih panjang daripada muka surat, ada hari tanpa hafalan baru.
const garis=(n,T,i)=>Math.min(n,Math.ceil(n*(Math.max(0,i)+1)/T));
// Ringkasan rentak untuk dipaparkan: kadar terendah dan tertinggi sehari, dan bilangan hari tanpa hafalan baru.
function kadar(n,T){const L=Array.from({length:T},(_,i)=>garis(n,T,i)-(i?garis(n,T,i-1):0)),K=L.filter(x=>x);
  return {min:Math.min(...K),max:Math.max(...K),rehat:T-K.length,ketat:(T-1)*MAKS_BARU<n,lebih:n>T*MAKS_BARU,hari:Math.ceil(n/MAKS_BARU)}}
// Tukar tempoh tanpa hilang kemajuan: garis rentak bermula semula hari ini daripada kedudukan awal hari.
function ubahTempoh(s,tempoh,hi,hu){const p=s.plan;if(!p)return;const x={mula:hi,tamat:tambah(hi,tempoh-1),asal:baru(s,hi).awal,hu:hu===undefined?huP(p):!!hu};
  Object.assign(p,x);s.log.forEach(l=>{if(l.lama&&l.lama.plan&&l.lama.plan.juz===p.juz)Object.assign(l.lama.plan,x)})}
// Hafalan baru: sasaran dikira dari kedudukan pada awal hari, supaya tidak berubah selepas direkod.
// Jika tertinggal, baki dibahagi semula dengan baki hari.
function baru(s,hi){
  const p=s.plan;if(!p)return null;
  const buat=logHari(s,hi).filter(l=>l.jenis==='baru'&&l.juz===p.juz).reduce((a,l)=>a+l.ke-l.dari+1,0);
  const hu=huP(p),awal=p.siap-buat,baki=p.n-awal,hb=Math.max(1,kerja(hu,hi,p.tamat)),kena=Math.ceil(baki/hb);
  const asal=p.asal||0,T=Math.max(1,kerja(hu,p.mula,p.tamat)),
    sasarPada=d=>cuti(hu,d)?0:Math.max(0,asal+garis(p.n-asal,T,kerja(hu,p.mula,d)-1)-awal);
  const ulangH=cuti(hu,hi),sasar=ulangH?0:Math.min(sasarPada(hi),kena,MAKS_BARU,baki),rehat=!sasar;
  let sambung=null;if(rehat){sambung=tambah(hi,1);for(let i=0;i<70&&!sasarPada(sambung)&&(sambung<p.tamat||cuti(hu,sambung));i++)sambung=tambah(sambung,1)}
  return {juz:p.juz,sasar,rehat,ulangH,sambung,buat,siap:buat>=sasar,lewat:kena>MAKS_BARU,anggar:hariKe(hu,hi,Math.ceil(baki/MAKS_BARU)),awal}}
// Baru dapat: muka surat dalam separuh semasa yang dihafal sebelum hari ini.
// Pada hari ulang (Sabtu/Ahad): semua muka surat juzuk ini yang sudah dihafal.
function dapat(s,hi){
  const b=baru(s,hi);if(!b||!b.awal)return null;const p=s.plan,m=Math.floor(p.n/2),dari=b.ulangH||b.awal<m?1:m+1;
  if(b.awal<dari)return null;
  return {juz:p.juz,dari,ke:b.awal,ulangH:b.ulangH,siap:logHari(s,hi).some(l=>l.jenis==='dapat'&&l.juz===p.juz)}}
function hariIni(s,hi){
  const b=baru(s,hi),d=dapat(s,hi),u=ulangan(s,hi);
  return {baru:b,dapat:d,ulang:u,tinggal:[b,d,u].filter(x=>x&&!x.siap).length,selesai:logHari(s,hi)}}

/* ---- rekod (setiap rekod simpan keadaan sebelum, supaya rekod terakhir boleh dibatalkan) ---- */
const MEDAN=['plan','gilir','baki','semula','akhir'];
const gambar=s=>JSON.parse(JSON.stringify(Object.fromEntries(MEDAN.map(k=>[k,s[k]]))));
let no=0;
function tolak(s,e,hi,iso){e.id=Date.now().toString(36)+(no++).toString(36);e.d=hi;e.t=iso||new Date().toISOString();s.log.push(e);return e}
function rekodBaru(s,ke,hi,iso){
  const p=s.plan;if(!p||ke<=p.siap||ke>p.n)return null;
  const lama=gambar(s),dari=p.siap+1,m=Math.floor(p.n/2),juz=p.juz,separuh=p.siap<m&&ke>=m,tamat=ke===p.n;
  p.siap=ke;
  if(separuh||tamat){if(!s.gilir.includes(juz))s.gilir.push(juz)}
  if(tamat){s.plan=null;delete s.baki[juz]}
  return {e:tolak(s,{jenis:'baru',juz,dari,ke,lama},hi,iso),separuh:separuh&&!tamat,tamat}}
function rekodDapat(s,hi,iso){const d=dapat(s,hi);return d&&!d.siap?tolak(s,{jenis:'dapat',juz:d.juz,dari:d.dari,ke:d.ke,lama:gambar(s)},hi,iso):null}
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
  const p=o.plan;if(p&&N(p.juz,1,30)&&T(p.mula)&&T(p.tamat)&&N(p.n,18,24)&&N(p.siap,0,p.n-1))s.plan={juz:p.juz,mula:p.mula,tamat:p.tamat,siap:p.siap,n:p.n,...(p.hu===false?{hu:false}:{hu:true}),...(N(p.asal,1,p.siap)?{asal:p.asal}:{})};
  s.gilir.forEach(j=>{const b=sep((o.baki||{})[j]).filter(h=>porsi(s,j).includes(h)),e=(o.akhir||{})[j],u=T((o.semula||{})[j]);
    if(b.length)s.baki[j]=b;if(u)s.semula[j]=u;if(e&&T(e.d)&&N(e.r,0,1))s.akhir[j]={d:e.d,r:e.r}});
  (Array.isArray(o.log)?o.log:[]).forEach((l,i)=>{if(!l||!['baru','dapat','ulang','bebas'].includes(l.jenis)||!N(l.juz,1,30)||!N(l.dari,1,24)||!N(l.ke,l.dari,24)||!T(l.d))return;
    const e={id:'i'+i,jenis:l.jenis,juz:l.juz,dari:l.dari,ke:l.ke,d:l.d,t:isNaN(new Date(l.t))?l.d+'T12:00:00':new Date(l.t).toISOString()};
    if(l.jenis==='ulang'){e.sep=sep(l.sep);if(!e.sep.length||!N(l.r,0,1))return;e.r=l.r}
    s.log.push(e)});
  return s}

const J={kosong,hari,beza,tambah,hujung,kerja,hariKe,hariHafal,akhirHafal,siapPada,julat,status,porsi,perlu,mula,rancang,ubahTempoh,kadar,ulangan,seterusnya,baru,dapat,hariIni,logHari,rekodBaru,rekodDapat,rekodUlang,rekodBebas,batal,tandaDapat,buang,bersih};
if(typeof module!=='undefined'&&module.exports)module.exports=J;else root.Jadual=J;
})(this);
