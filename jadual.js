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
// gilir: turutan juzuk cerah (yang sudah dapat); depan = juzuk untuk hari seterusnya.
// ul: tugas ulangan hari ini {d, juz, dari, ke, baca}; baca = muka surat terakhir yang sudah diulang.
// tunggak: baki muka surat hari-hari lepas [{juz, dari, ke}], dibawa ke hari berikutnya tanpa menahan giliran.
// akhir: tarikh terakhir setiap juzuk diulang {d}.
// lk: tarikh hari yang dilangkau ("Langkau hari ni"), supaya kiraan hari berturut-turut tidak putus.
// rc: rancangan khusus, ulangan tambahan di luar giliran pada tarikh tertentu [{id, d, juz, dari, ke}].
//   Kemajuan dikira daripada rekod 'bebas' yang membawa rc = id, jadi batal rekod turut membatalkan kemajuannya.
// agih: agihan baki {n, d, L}; n = muka surat baki sehari, L = bahagian baki untuk hari d [{juz, dari, ke}]. null = semua baki keluar sekali gus.
// cuti: tempoh jadual dijeda [{dari, ke}] (tarikh, termasuk kedua-dua hujung). Cuti lepas disimpan untuk kiraan streak dan minggu hafalan.
const kosong=()=>({v:3,sedia:false,plan:null,gilir:[],ul:null,tunggak:[],akhir:{},log:[],lk:[],rc:[],agih:null,cuti:[]});
// Pembahagian separuh: juzuk n muka surat -> [1..floor(n/2)], [floor(n/2)+1..n]
const julat=(n,h)=>{const m=Math.floor(n/2);return h==='a'?[1,m]:[m+1,n]};
const status=(s,j)=>s.plan&&s.plan.juz===j?'hafal':s.gilir.includes(j)?'dapat':'belum';
// Juzuk yang masih dihafal hanya ada separuh pertama dalam giliran.
const porsi=(s,j)=>s.plan&&s.plan.juz===j?['a']:['a','b'];
let nJ=()=>20;                       // bilangan muka surat setiap juzuk; app menetapkannya dengan setN
const setN=f=>{nJ=f};
const hadUlang=(s,j)=>porsi(s,j).length<2?Math.floor(nJ(j)/2):nJ(j);

function mula(s,list){s.gilir=list.slice().sort((a,b)=>a-b);s.sedia=true;return s}
function lupakan(s,j){s.gilir=s.gilir.filter(x=>x!==j);if(s.ul&&s.ul.juz===j)s.ul=null;s.tunggak=s.tunggak.filter(x=>x.juz!==j);delete s.akhir[j]}
function rancang(s,juz,n,m,a,p){putus(s);if(s.plan)lupakan(s,s.plan.juz);lupakan(s,juz);s.plan={juz,n,siap:0,ms:[],minggu:[],ubah:{}};s.sedia=true;if(m)susun(s,m,a,p);return s}

// Juzuk malap: plan.ms = muka surat yang betul-betul direkod sebagai dihafal (tersusun); plan.siap = bilangannya.
// Muka surat yang tertinggal tidak dikira dihafal walaupun muka surat selepasnya sudah direkod.
const julatMs=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const tandaMs=(p,L)=>{p.ms=[...new Set(p.ms.concat(L))].sort((x,y)=>x-y);p.siap=p.ms.length};
const separuhSiap=p=>{const m=Math.floor(p.n/2);return p.ms.filter(x=>x<=m).length>=m};
// Kumpulan pertama muka surat yang belum direkod: [dari, ke], atau null jika semua sudah.
function belumMs(p){const a=julatMs(1,p.n).find(x=>!p.ms.includes(x));if(!a)return null;let b=a;while(b<p.n&&!p.ms.includes(b+1))b++;return [a,b]}
const logHari=(s,hi)=>s.log.filter(l=>l.d===hi);
function tambahTunggak(s,x){const e=s.tunggak.find(y=>y.juz===x.juz);if(e){e.dari=Math.min(e.dari,x.dari);e.ke=Math.max(e.ke,x.ke)}else s.tunggak.push(x)}
// Mula hari baru: baki tugas semalam masuk tunggakan, kemudian juzuk seterusnya dalam giliran jadi tugas hari ini.
// Hari yang app tidak dibuka tidak dikira, jadi giliran tidak bertimbun.
function gulung(s,hi){
  const u=s.ul;if(u&&u.d>hi)return;
  if(u&&u.d<hi){s.ul=null;const dari=Math.max(u.dari,u.baca+1);
    // Dilangkau atau tidak, muka surat yang belum diulang jadi baki dan juzuk seterusnya tetap keluar.
    if(u.baca<u.ke)tambahTunggak(s,{juz:u.juz,dari,ke:u.ke})}
  // Hari cuti: tiada juzuk baru keluar, jadi giliran menunggu.
  if(!s.ul&&s.gilir.length&&!cutiPada(s,hi)){const j=s.gilir[0];s.gilir=s.gilir.slice(1).concat(j);s.ul={d:hi,juz:j,dari:1,ke:hadUlang(s,j),baca:0}}
  if(s.agih&&!s.tunggak.length)s.agih=null;
  if(s.agih&&s.agih.d!==hi)s.agih={n:s.agih.n,d:hi,L:bahagi(s.tunggak,s.agih.n)}}

/* ---- susun semula baki ----
   Baki yang bertimbun boleh diagih n muka surat sehari (baki paling lama dahulu) atau digugurkan. Senarai tunggak sendiri tidak berubah;
   agih.L hanya menentukan berapa banyak daripadanya keluar pada hari itu, dan ditetapkan sekali sehari supaya rekod sebahagian tidak menambah tugas.
   Baki baru masuk agihan yang sama. Agihan tamat sendiri bila baki habis. */
const AGIH=[5,7,10];
const jumBaki=s=>s.tunggak.reduce((t,x)=>t+x.ke-x.dari+1,0);
function bahagi(T,n){const L=[];for(const x of T){if(n<=0)break;const ke=Math.min(x.ke,x.dari+n-1);L.push({juz:x.juz,dari:x.dari,ke});n-=ke-x.dari+1}return L}
// Baki yang keluar hari ini: semuanya, atau bahagian hari ini bila diagih.
const bakiHari=s=>!s.agih?s.tunggak:s.agih.L.map(b=>{const x=s.tunggak.find(y=>y.juz===b.juz);return x&&x.dari<=Math.min(b.ke,x.ke)?{juz:x.juz,dari:x.dari,ke:Math.min(b.ke,x.ke)}:null}).filter(Boolean);
// n = muka surat sehari, atau 0 untuk berhenti mengagih.
function agihBaki(s,n,hi){gulung(s,hi);if(n&&!(Number.isInteger(n)&&n>=1&&s.tunggak.length))return false;putus(s);s.agih=n?{n,d:hi,L:bahagi(s.tunggak,n)}:null;return true}
// Buang semua baki. Juzuk itu kekal dalam giliran dan keluar semula bila tiba gilirannya.
function gugurBaki(s,hi){gulung(s,hi);if(!s.tunggak.length)return false;putus(s);s.tunggak=[];s.agih=null;return true}

/* ---- mod cuti ----
   Jadual dijeda dari satu tarikh ke tarikh lain: tiada ulangan, baki atau hafalan baru; streak tidak putus dan tidak bertambah.
   Giliran bersambung pada juzuk yang sama selepas cuti. Hafalan: minggu yang hilang 3 hari atau lebih daripada Isnin–Jumaat diulang
   pada minggu berikutnya; kurang daripada itu, hari gabung dan hujung minggu sudah meliputi muka surat yang tertinggal. */
const HAD_CUTI=400;                 // hari; julat lebih panjang dalam fail import ditolak
const dalamCuti=(C,d)=>(C||[]).find(e=>d>=e.dari&&d<=e.ke)||null;
const cutiPada=(s,d)=>dalamCuti(s.cuti,d);
// Cuti yang sedang berjalan atau akan datang (satu sahaja pada satu masa).
const cutiKini=(s,hi)=>(s.cuti||[]).find(e=>e.ke>=hi)||null;
const mingguLuput=(C,m)=>{let n=0;for(let i=0;i<5;i++)if(dalamCuti(C,tambah(m,i)))n++;return n>=3};
// Hari pertama jadual bersambung.
const selepasCuti=e=>tambah(e.ke,1);
function setCuti(s,dari,ke,hi){
  if(ke<dari||ke<hi)return null;gulung(s,hi);
  const e={dari,ke};s.cuti=(s.cuti||[]).filter(x=>x.ke<hi).concat(e);
  // Tugas hari ini yang belum disentuh dipulangkan ke depan giliran; yang sudah dibaca separuh jadi baki selepas cuti.
  const u=s.ul;if(cutiPada(s,hi)&&u&&u.d===hi&&!u.baca){putus(s);s.gilir=[u.juz].concat(s.gilir.filter(j=>j!==u.juz));s.ul=null;s.lk=(s.lk||[]).filter(d=>d!==hi)}
  gulung(s,hi);return e}
// Tamat awal (jadual bersambung hari ini), atau batalkan cuti yang belum bermula.
function tamatCuti(s,hi){const e=cutiKini(s,hi);if(!e)return false;if(e.dari<hi)e.ke=tambah(hi,-1);else s.cuti=s.cuti.filter(x=>x!==e);gulung(s,hi);return true}
// Tugas ulangan hari ini: tunggakan dahulu, kemudian juzuk hari ini. {k:'baki'|'hari', juz, dari, ke, siap}
function ulangan(s,hi){
  gulung(s,hi);const ct=cutiPada(s,hi),L=(ct?[]:bakiHari(s)).map(x=>({k:'baki',juz:x.juz,dari:x.dari,ke:x.ke,siap:false}));
  const u=s.ul;if(u&&u.d===hi&&(!ct||u.baca>=u.ke))L.push({k:'hari',juz:u.juz,dari:Math.min(u.ke,Math.max(u.dari,u.baca+1)),ke:u.ke,mula:u.dari,siap:u.baca>=u.ke,...(u.langkau?{langkau:true}:{})});
  return L}
// Giliran selepas hari ini: [{juz,d}]
function seterusnya(s,hi,n){gulung(s,hi);let d=hi;return s.gilir.slice(0,n).map(j=>{do d=tambah(d,1);while(cutiPada(s,d));return {juz:j,d}})}
// Juzuk yang sama boleh ada sebagai baki dan juga tugas hari ini. Bacaan dari..ke menutup (atau memendekkan) kedua-duanya
// selagi ia bersambung dengan muka surat pertama yang belum dibaca. Pulangkan {kena, habis}.
function tutupBaki(s,juz,dari,ke){const x=s.tunggak.find(y=>y.juz===juz);if(!x||dari>x.dari||ke<x.dari)return {};
  if(ke<x.ke){x.dari=ke+1;return {kena:true}}s.tunggak=s.tunggak.filter(y=>y!==x);return {kena:true,habis:true}}
function tutupHari(s,juz,dari,ke,hi){const u=s.ul;if(!u||u.d!==hi||u.juz!==juz||u.baca>=u.ke)return {};
  const a=Math.max(u.dari,u.baca+1);if(dari>a||ke<a)return {};
  u.baca=Math.min(ke,u.ke);if(u.baca<u.ke)return {kena:true};delete u.langkau;return {kena:true,habis:true}}
// Rekod ulangan hingga muka surat 'ke' untuk tugas k ('hari' atau 'baki') juzuk juz.
function rekodBaca(s,k,juz,ke,hi,iso){
  gulung(s,hi);const lama=gambar(s);let dari;
  let habis=false;
  if(k==='hari'){const u=s.ul;if(!u||u.juz!==juz)return null;dari=Math.max(u.dari,u.baca+1);if(ke<dari||ke>u.ke)return null;habis=!!tutupHari(s,juz,dari,ke,hi).habis;if(tutupBaki(s,juz,dari,ke).habis)habis=true}
  else{const x=s.tunggak.find(y=>y.juz===juz);if(!x||ke<x.dari||ke>x.ke)return null;dari=x.dari;habis=!!tutupBaki(s,juz,dari,ke).habis;if(tutupHari(s,juz,dari,ke,hi).habis)habis=true}
  s.akhir[juz]={d:hi};
  return tolak(s,{jenis:'ulang',juz,dari,ke,lama,...(habis?{habis:true}:{})},hi,iso)}
// Langkau ulangan juzuk hari ini (ya=false untuk batal). Muka surat yang belum dibaca jadi baki esok, bersama juzuk seterusnya; hari berturut-turut tidak putus.
function langkau(s,hi,ya){gulung(s,hi);const u=s.ul;if(!u||u.d!==hi||u.baca>=u.ke)return false;s.lk=(s.lk||[]).filter(x=>x!==hi);if(ya){u.langkau=true;s.lk.push(hi)}else delete u.langkau;return true}
// Juzuk cerah yang habis diulang (termasuk yang dihabiskan melalui baki) dari tarikh a hingga b.
const kiraUlang=(s,a,b)=>s.log.filter(l=>l.jenis==='ulang'&&l.habis&&l.d>=a&&l.d<=b).length;
// Bilangan kali setiap juzuk cerah habis diulang dari tarikh a hingga b: {juz: kali}.
const ulangJuz=(s,a,b)=>s.log.filter(l=>l.jenis==='ulang'&&l.habis&&l.d>=a&&l.d<=b).reduce((o,l)=>(o[l.juz]=(o[l.juz]||0)+1,o),{});
// Muka surat hafalan baru juzuk malap dari tarikh a hingga b.
// nb = bilangan muka surat baru bila rekod itu turut meliputi muka surat yang sudah dihafal.
// b = bentuk lama (sebelum v32): muka surat baru pertama dalam rekod itu.
const jumlahBaru=(s,a,b)=>s.log.filter(l=>l.jenis==='baru'&&l.d>=a&&l.d<=b).reduce((t,l)=>t+(l.nb||l.ke-(l.b||l.dari)+1),0);
// Juzuk ulangan pada tarikh d: hari ini = tugas hari ini; akan datang = ramalan ikut giliran; lepas = rekod.
function ulangPada(s,hi,d){gulung(s,hi);if(d===hi)return s.ul?[s.ul.juz]:[];
  if(d>hi){if(!s.gilir.length||cutiPada(s,d))return [];let k=-1;for(let x=tambah(hi,1);x<=d;x=tambah(x,1))if(!cutiPada(s,x))k++;return [s.gilir[k%s.gilir.length]]}
  return [...new Set(s.log.filter(l=>l.d===d&&l.jenis==='ulang').map(l=>l.juz))]}
// Jumlah muka surat diulang (rekod ulangan dan bacaan lain) dari tarikh a hingga b.
const jumlahMs=(s,a,b)=>s.log.filter(l=>(l.jenis==='ulang'||l.jenis==='bebas')&&l.d>=a&&l.d<=b).reduce((t,l)=>t+l.ke-l.dari+1,0);

/* ---- hari berturut-turut ----
   Hari dijaga = ada sebarang rekod (ulangan, hafalan, bacaan lain) atau hari itu dilangkau.
   Hari ini yang belum direkod tidak memutuskan kiraan sehingga hari itu berlalu.
   Hari cuti tanpa rekod ('ct') tidak memutuskan kiraan dan tidak menambahnya. */
function hariJaga(s){const o={};(s.cuti||[]).forEach(e=>{for(let d=e.dari;d<=e.ke;d=tambah(d,1))o[d]='ct'});(s.lk||[]).forEach(d=>{o[d]='lk'});s.log.forEach(l=>{o[l.d]='ada'});return o}
function berturut(s,hi){
  const o=hariJaga(s);let d=o[hi]?hi:tambah(hi,-1),kini=0;while(o[d]){if(o[d]!=='ct')kini++;d=tambah(d,-1)}
  let lama=0,run=0,sblm=null;Object.keys(o).filter(x=>x<=hi).sort().forEach(x=>{run=(sblm&&beza(sblm,x)===1?run:0)+(o[x]==='ct'?0:1);sblm=x;if(run>lama)lama=run});
  return {kini,terpanjang:Math.max(lama,kini),hariIni:!!o[hi]}}
// Status n hari terakhir hingga hi (lama ke baru): 'ada' | 'lk' | 'ct' | ''.
const jejak=(s,hi,n)=>{const o=hariJaga(s);return Array.from({length:n},(_,i)=>{const d=tambah(hi,i-n+1);return {d,v:o[d]||''}})};

/* ---- hafalan baru: templat mingguan ikut blok 5 muka surat ----
   plan = {juz, n, siap, minggu:[{m, a, p}], ubah:{tarikh:[dari,ke]}}
   m = Isnin minggu itu, a = muka surat baru pertama minggu itu, p = 5 / 10 / 20 muka surat baru seminggu.
   Minggu selepas entri terakhir menyambung dengan p yang sama. ubah = tugas hari yang ditukar sendiri ([0,0] = tiada hafalan).
   Corak 10: Isn-Sel blok 1, Rab-Kha blok 2, Jum gabung, Sab/Ahd ulang semua yang sudah dihafal.
   Corak 5: satu muka surat baru sehari Isn-Jum; Sab dan Ahd ulang semua yang sudah dihafal (1-5, 1-10, 1-15, 1-20). */
const luput=(C,a,b)=>{let n=0;if(C&&C.length)for(let m=a;m<b;m=tambah(m,7))if(mingguLuput(C,m))n++;return n};
// C = senarai cuti: minggu yang luput kerana cuti tidak memajukan blok, jadi blok itu diulang minggu berikutnya.
function minggu(p,d,C){
  const m=isnin(d),L=(p.minggu||[]).filter(x=>x.m<=m);if(!L.length)return null;
  const e=L[L.length-1],k=Math.round(beza(e.m,m)/7)-luput(C,e.m,m);return {m,a:e.a+k*e.p,p:e.p}}
// Tugas templat untuk hari ke-h (0 = Isnin ... 6 = Ahad) dalam minggu yang bermula pada muka surat a.
// k = hari ke berapa untuk blok yang sama (1 = blok baru).
function templat(a,p,n,h){
  if(a>n)return null;const e=Math.min(n,a+p-1),B=[];
  if(p===5){if(h>4)return {dari:1,ke:e,jenis:'hujung',k:0};
    const x=a+h;return x<=e?{dari:x,ke:x,jenis:'satu',k:0}:{dari:a,ke:e,jenis:'ulang',k:0}}for(let x=a;x<=e;x+=5)B.push([x,Math.min(e,x+4)]);
  if(h>4){if(e<=10)return {dari:1,ke:e,jenis:'hujung',k:0};const t=Math.round(e/10)*5;return h===5?{dari:1,ke:t,jenis:'hujung',k:0}:{dari:t+1,ke:e,jenis:'hujung',k:0}}
  if(h===4)return B.length>1?{dari:a,ke:e,jenis:'gabung',k:0}:{dari:B[0][0],ke:B[0][1],jenis:'ulang',k:p===5?5:0};
  const S=p===5?[0,0,0,0,0]:p===10?[0,0,1,1]:[0,1,2,3];
  if(S[h]>=B.length)return {dari:B[B.length-1][0],ke:B[B.length-1][1],jenis:'ulang',k:0};
  const k=h-S.indexOf(S[h])+1;return {dari:B[S[h]][0],ke:B[S[h]][1],jenis:k===1?'baru':'ulang',k}}
// Tugas hafalan pada tarikh d: {juz,dari,ke,jenis,k,siap} ; {rehat} ; {perlu} (jadual belum disusun) ; null.
// kini = true bila d ialah hari ini: selepas jadual habis, muka surat yang belum direkod jadi tugas hari ini sahaja (tidak memenuhi kalendar).
// Hari cuti = {rehat, cuti}, kecuali tugas hari itu sudah siap direkod.
function hafal(s,d,kini){const h=hafalAsal(s,d,kini);return h&&cutiPada(s,d)&&(h.rehat||h.perlu||!h.siap)?{juz:h.juz,rehat:true,siap:true,cuti:true}:h}
function hafalAsal(s,d,kini){
  const p=s.plan;if(!p)return null;
  // baca = muka surat terakhir tugas ini yang sudah direkod hari itu (boleh rekod sedikit demi sedikit).
  const L=logHari(s,d).filter(l=>(l.jenis==='baru'||l.jenis==='dapat')&&l.juz===p.juz);
  const jadi=x=>{const baca=L.reduce((m,l)=>l.dari<=Math.max(x.dari,m+1)&&l.ke>=x.dari?Math.max(m,Math.min(l.ke,x.ke)):m,x.dari-1);
    return {juz:p.juz,...x,baca,siap:baca>=x.ke}};
  const u=(p.ubah||{})[d];
  if(u){if(!u[0])return {juz:p.juz,rehat:true,siap:true,ubah:true};return jadi({dari:u[0],ke:u[1],jenis:'ubah',k:0,ubah:true})}
  const w=minggu(p,d,s.cuti);if(!w)return (p.minggu||[]).length?{juz:p.juz,rehat:true,siap:true,belum:true}:{juz:p.juz,perlu:true,siap:false};
  const t=templat(w.a,w.p,p.n,hk(d));
  // Jadual sudah habis: jika masih ada muka surat yang belum direkod, ia jadi tugas sehingga juzuk lengkap.
  if(!t){const b=kini&&belumMs(p);return b?jadi({dari:b[0],ke:b[1],jenis:'tinggal',k:0}):{juz:p.juz,rehat:true,siap:true}}
  return jadi(t)}
const mingguIni=(s,d)=>{const m=isnin(d);return Array.from({length:7},(_,i)=>{const x=tambah(m,i);return {d:x,...(hafal(s,x)||{})}})};
// Anggaran siap: Jumaat minggu yang meliputi muka surat terakhir.
function anggarSiap(p,C){const L=p.minggu||[];if(!L.length)return null;const e=L[L.length-1],k=Math.max(0,Math.ceil((p.n-e.a+1)/e.p)-1);
  let m=e.m;for(let i=k;;m=tambah(m,7)){if(mingguLuput(C,m))continue;if(!i--)return tambah(m,4)}}
// Sasaran timeline: muka surat juzuk malap yang patut sudah dihafal hingga hujung hari d (ikut jadual mingguan dan hari yang diubah).
function sasaran(s,d){const p=s.plan;if(!p||!(p.minggu||[]).length)return null;let x=0;
  for(let e=p.minggu[0].m;e<=d;e=tambah(e,1)){const h=hafal(s,e);if(h&&h.ke)x=Math.max(x,h.ke)}
  return Math.min(x,p.n)}
// Susun atau ubah jadual mulai minggu m. Muka surat sebelum a dianggap sudah dihafal (isi=false: kekalkan rekod seadanya).
// Muka surat yang tertinggal di tengah rekod sedia ada tidak ditanda dihafal.
function susun(s,m,a,p,isi=true){
  const x=s.plan;if(!x)return;putus(s);m=isnin(m);
  x.minggu=(x.minggu||[]).filter(e=>e.m<m).concat({m,a,p});
  Object.keys(x.ubah||{}).forEach(d=>{if(d>=m)delete x.ubah[d]});
  const akhir=x.ms.length?x.ms[x.ms.length-1]:0;
  if(isi&&a-1>akhir){tandaMs(x,julatMs(akhir+1,a-1));if(separuhSiap(x)&&!s.gilir.includes(x.juz))s.gilir.push(x.juz)}}
function ubahHari(s,d,ab){const x=s.plan;if(!x)return;putus(s);x.ubah=x.ubah||{};if(ab)x.ubah[d]=ab;else delete x.ubah[d]}
/* ---- rancangan khusus: ulangan tambahan di luar jadual; giliran tidak berubah ---- */
let noR=0;
function khasBaru(s,x){s.rc=s.rc||[];const e={id:'r'+Date.now().toString(36)+(noR++).toString(36),d:x.d,juz:x.juz,dari:x.dari,ke:x.ke};s.rc.push(e);return e}
function khasUbah(s,id,x){const e=(s.rc||[]).find(y=>y.id===id);if(!e)return null;Object.assign(e,{d:x.d,juz:x.juz,dari:x.dari,ke:x.ke});return e}
function khasBuang(s,id){s.rc=(s.rc||[]).filter(y=>y.id!==id)}
// Rancangan dengan kemajuan: baca = muka surat terakhir yang sudah direkod (berturutan dari 'dari').
function khasInfo(s,e){const L=s.log.filter(l=>l.rc===e.id);
  const baca=L.slice().sort((a,b)=>a.dari-b.dari).reduce((m,l)=>l.dari<=m+1&&l.ke>m?Math.min(l.ke,e.ke):m,e.dari-1);
  return {...e,baca,siap:baca>=e.ke}}
const khasPada=(s,d)=>(s.rc||[]).filter(e=>e.d===d).map(e=>khasInfo(s,e));
// Rancangan mulai tarikh a (asal: semua), ikut tarikh.
const khasSemua=(s,a)=>(s.rc||[]).filter(e=>!a||e.d>=a).slice().sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:x.juz-y.juz).map(e=>khasInfo(s,e));
// Rekod rancangan khusus hingga muka surat ke (boleh sebahagian). Rekod sebagai bacaan lain yang terikat pada rancangan.
function rekodKhas(s,id,ke,hi,iso){
  const e=(s.rc||[]).find(y=>y.id===id);if(!e)return null;const x=khasInfo(s,e),dari=x.baca+1;
  if(ke<dari||ke>e.ke)return null;
  const lama=gambar(s);if(s.gilir.includes(e.juz))s.akhir[e.juz]={d:hi};
  return tolak(s,{jenis:'bebas',juz:e.juz,dari,ke,rc:id,lama},hi,iso)}
function hariIni(s,hi){
  const h=hafal(s,hi,true),b=h&&!h.rehat?h:null,u=ulangan(s,hi),k=khasPada(s,hi);
  return {cuti:cutiPada(s,hi),baru:b,hafal:h,ulang:u,khas:k,tinggal:[b].concat(u,k).filter(x=>x&&!x.siap&&!x.langkau).length,selesai:logHari(s,hi)}}
/* ---- rekod (setiap rekod simpan keadaan sebelum, supaya rekod terakhir boleh dibatalkan) ---- */
const MEDAN=['plan','gilir','ul','tunggak','akhir','agih'];
const gambar=s=>JSON.parse(JSON.stringify(Object.fromEntries(MEDAN.map(k=>[k,s[k]]))));
let no=0;
function tolak(s,e,hi,iso){e.id=Date.now().toString(36)+(no++).toString(36);e.d=hi;e.t=iso||new Date().toISOString();s.log.push(e);return e}
function rekodBaru(s,ke,hi,iso,dari0){
  const p=s.plan;if(!p||ke>p.n)return null;
  const dari=dari0||(belumMs(p)||[p.n+1])[0],baru=julatMs(dari,ke).filter(x=>!p.ms.includes(x));if(!baru.length)return null;
  const lama=gambar(s),juz=p.juz,dulu=separuhSiap(p);
  tandaMs(p,baru);const separuh=!dulu&&separuhSiap(p),tamat=p.siap===p.n;
  if(separuh||tamat){if(!s.gilir.includes(juz))s.gilir.push(juz)}
  if(tamat){s.plan=null;if(s.ul&&s.ul.juz===juz)s.ul.ke=nJ(juz)}
  return {e:tolak(s,{jenis:'baru',juz,dari,ke,...(baru.length<ke-dari+1?{nb:baru.length}:{}),lama},hi,iso),separuh:separuh&&!tamat,tamat}}
// Rekod tugas hafalan hari ini hingga muka surat ke (asal: habis). Boleh rekod sebahagian dahulu, bakinya kemudian.
// Muka surat yang belum pernah dihafal dikira hafalan baru; selainnya ulangan juzuk semasa.
function rekodHafal(s,hi,iso,ke){
  const h=hafal(s,hi,true);if(!h||h.rehat||h.perlu||h.siap)return null;
  const dari=h.baca+1;ke=ke||h.ke;if(ke<dari||ke>h.ke)return null;
  if(julatMs(dari,ke).some(x=>!s.plan.ms.includes(x)))return rekodBaru(s,ke,hi,iso,dari);
  return {e:tolak(s,{jenis:'dapat',juz:h.juz,dari,ke,lama:gambar(s)},hi,iso)}}
// Rekod bacaan lain pada tarikh hi (boleh tarikh lepas, contoh terlupa rekod semalam). kini = hari ini (asal: hi).
// Jika bacaan itu menyambung baki ulangan juzuk yang sama (bermula pada atau sebelum muka surat pertama baki, dan sampai ke dalamnya),
// ia dikira sebagai rekod ulangan untuk baki itu: baki ditutup atau dipendekkan, dan juzuk dikira habis diulang pada tarikh hi.
// Begitu juga bacaan hari ini yang menyambung tugas ulangan hari ini. Selain itu ia kekal bacaan bebas; giliran tidak berubah.
// 'akhir' hanya dikemas kini jika tarikh ini lebih baru.
function rekodBebas(s,juz,dari,ke,hi,iso,kini){kini=kini||hi;gulung(s,kini);const lama=gambar(s);
  if(s.gilir.includes(juz)&&!(s.akhir[juz]&&s.akhir[juz].d>hi))s.akhir[juz]={d:hi};
  const b=tutupBaki(s,juz,dari,ke),h=hi===kini&&!(s.ul&&s.ul.langkau)?tutupHari(s,juz,dari,ke,kini):{};
  if(b.kena||h.kena)return tolak(s,{jenis:'ulang',juz,dari,ke,lama,...(b.habis||h.habis?{habis:true}:{})},hi,iso);
  return tolak(s,{jenis:'bebas',juz,dari,ke,lama},hi,iso)}
function batal(s){const e=s.log[s.log.length-1];if(!e||!e.lama)return null;s.log.pop();Object.assign(s,e.lama);return e}
// Perubahan giliran secara manual: rekod lama tidak boleh dibatalkan merentasinya.
function putus(s){s.log.forEach(l=>{delete l.lama})}
function tandaDapat(s,juz){putus(s);if(s.plan&&s.plan.juz===juz)s.plan=null;if(!s.gilir.includes(juz))s.gilir.push(juz);s.sedia=true}
function buang(s,juz){putus(s);if(s.plan&&s.plan.juz===juz)s.plan=null;lupakan(s,juz)}

/* Bersihkan data import: hanya bentuk yang dikenali diterima. */
function bersih(o){
  if(!o||typeof o!=='object'||(o.v!==2&&o.v!==3))return null;
  const T=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(utc(x))?x:null,N=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const sep=x=>Array.isArray(x)?['a','b'].filter(h=>x.includes(h)):[];
  const s=kosong();s.sedia=!!o.sedia;
  s.gilir=[...new Set(Array.isArray(o.gilir)?o.gilir:[])].filter(j=>N(j,1,30));
  // Jadual lama (mula/tamat) tiada templat mingguan: minggu kosong, dan app minta ia disusun semula.
  const p=o.plan;if(p&&N(p.juz,1,30)&&N(p.n,18,24)&&N(p.siap,0,p.n-1)){
    const W=(Array.isArray(p.minggu)?p.minggu:[]).filter(e=>e&&T(e.m)&&hk(e.m)===0&&N(e.a,1,p.n)&&RENTAK.includes(e.p)).sort((x,y)=>x.m<y.m?-1:1).map(e=>({m:e.m,a:e.a,p:e.p}));
    const U={};Object.entries(p.ubah&&typeof p.ubah==='object'?p.ubah:{}).forEach(([d,v])=>{if(T(d)&&Array.isArray(v)&&(v[0]===0&&v[1]===0||N(v[0],1,p.n)&&N(v[1],v[0],p.n)))U[d]=[v[0],v[1]]});
    // Sebelum v32 hanya bilangan disimpan: anggap muka surat 1..siap sudah dihafal.
    const ms=Array.isArray(p.ms)?[...new Set(p.ms.filter(x=>N(x,1,p.n)))].sort((x,y)=>x-y):julatMs(1,p.siap);
    s.plan={juz:p.juz,n:p.n,siap:ms.length,ms,minggu:W,ubah:U}}
  // Versi 2 (baki separuh, belum lancar) tidak dibawa: giliran bersambung dari turutan yang sama.
  s.lk=[...new Set((Array.isArray(o.lk)?o.lk:[]).filter(T))];
  (Array.isArray(o.rc)?o.rc:[]).forEach(e=>{if(e&&typeof e.id==='string'&&/^[\w-]{1,40}$/.test(e.id)&&T(e.d)&&N(e.juz,1,30)&&N(e.dari,1,24)&&N(e.ke,e.dari,24)&&!s.rc.some(y=>y.id===e.id))s.rc.push({id:e.id,d:e.d,juz:e.juz,dari:e.dari,ke:e.ke})});
  s.gilir.forEach(j=>{const e=(o.akhir||{})[j];if(e&&T(e.d))s.akhir[j]={d:e.d}});
  const u=o.ul;if(u&&T(u.d)&&s.gilir.includes(u.juz)&&N(u.ke,1,24)&&N(u.dari,1,u.ke)&&N(u.baca,0,u.ke))s.ul={d:u.d,juz:u.juz,dari:u.dari,ke:u.ke,baca:u.baca,...(u.langkau===true&&u.baca<u.ke?{langkau:true}:{})};
  (Array.isArray(o.tunggak)?o.tunggak:[]).forEach(x=>{if(x&&s.gilir.includes(x.juz)&&N(x.ke,1,24)&&N(x.dari,1,x.ke)&&!s.tunggak.some(y=>y.juz===x.juz))s.tunggak.push({juz:x.juz,dari:x.dari,ke:x.ke})});
  const g=o.agih;if(g&&N(g.n,1,20)&&s.tunggak.length)s.agih={n:g.n,d:T(g.d)||'',L:(Array.isArray(g.L)?g.L:[]).filter(x=>x&&s.tunggak.some(y=>y.juz===x.juz)&&N(x.ke,1,24)&&N(x.dari,1,x.ke)).map(x=>({juz:x.juz,dari:x.dari,ke:x.ke}))};
  s.cuti=(Array.isArray(o.cuti)?o.cuti:[]).filter(e=>e&&T(e.dari)&&T(e.ke)&&e.ke>=e.dari&&beza(e.dari,e.ke)<=HAD_CUTI).map(e=>({dari:e.dari,ke:e.ke})).sort((x,y)=>x.dari<y.dari?-1:1);
  (Array.isArray(o.log)?o.log:[]).forEach((l,i)=>{if(!l||!['baru','dapat','ulang','bebas'].includes(l.jenis)||!N(l.juz,1,30)||!N(l.dari,1,24)||!N(l.ke,l.dari,24)||!T(l.d))return;
    const e={id:'i'+i,jenis:l.jenis,juz:l.juz,dari:l.dari,ke:l.ke,d:l.d,t:isNaN(new Date(l.t))?l.d+'T12:00:00':new Date(l.t).toISOString()};
    if(l.jenis==='ulang'&&N(l.r,0,1))e.r=l.r;if(l.jenis==='ulang'&&l.habis===true)e.habis=true;if(l.jenis==='baru'&&N(l.b,l.dari+1,l.ke))e.b=l.b;if(l.jenis==='baru'&&N(l.nb,1,l.ke-l.dari+1))e.nb=l.nb;if(l.jenis==='bebas'&&s.rc.some(y=>y.id===l.rc))e.rc=l.rc;
    s.log.push(e)});
  return s}

const J={AGIH,jumBaki,agihBaki,gugurBaki,cutiPada,cutiKini,selepasCuti,setCuti,tamatCuti,mingguLuput,belumMs,kosong,berturut,jejak,setN,gulung,rekodBaca,langkau,jumlahMs,kiraUlang,ulangJuz,jumlahBaru,ulangPada,hari,beza,tambah,hk,isnin,hujung,RENTAK,julat,status,porsi,mula,rancang,susun,ubahHari,minggu,templat,hafal,mingguIni,anggarSiap,sasaran,ulangan,seterusnya,hariIni,logHari,rekodBaru,rekodHafal,rekodBebas,khasBaru,khasUbah,khasBuang,khasPada,khasSemua,rekodKhas,batal,tandaDapat,buang,bersih};
if(typeof module!=='undefined'&&module.exports)module.exports=J;else root.Jadual=J;
})(this);
