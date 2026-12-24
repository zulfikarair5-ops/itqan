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
// lk: tarikh hari yang dilangkau ("Langkau hari ini"). Disimpan sahaja; tidak dikira dalam streak (v40).
// rc: rancangan khusus, ulangan tambahan di luar giliran pada tarikh tertentu [{id, d, juz, dari, ke}].
//   Kemajuan dikira daripada rekod 'bebas' yang membawa rc = id, jadi batal rekod turut membatalkan kemajuannya.
// tt: juzuk giliran yang ditetapkan pada tarikh tertentu {tarikh: juzuk}, 0 = tiada juzuk giliran (hanya jika hari itu ada ulangan lain).
//   Tarikh lain diisi ikut turutan; juzuk yang ditetapkan pada tarikh akan datang tidak keluar sebelum tarikhnya.
// tanpa: hari ini, bila tt[hari ini] = 0 sudah dipakai.
// tb: hari tebuk, soalan daripada catatan ayat salah satu juzuk [{id, d, juz, bil, siap}]; siap = tarikh ia disiapkan. Yang terlepas dibawa ke hari berikutnya.
// agih: agihan baki {n, d, L}; n = muka surat baki sehari, L = bahagian baki untuk hari d [{juz, dari, ke}]. null = semua baki keluar sekali gus.
// tanya: ulangan semalam yang belum direkod {d, juz, dari, ke, alih}; lihat tanyaSemalam. null = tiada, atau sudah dijawab "Tak baca".
const kosong=()=>({v:3,sedia:false,plan:null,gilir:[],ul:null,tunggak:[],akhir:{},log:[],lk:[],rc:[],tb:[],tt:{},tanpa:null,agih:null,tanya:null});
// Pembahagian separuh: juzuk n muka surat -> [1..floor(n/2)], [floor(n/2)+1..n]
const julat=(n,h)=>{const m=Math.floor(n/2);return h==='a'?[1,m]:[m+1,n]};
const status=(s,j)=>s.plan&&s.plan.juz===j?'hafal':s.gilir.includes(j)?'dapat':'belum';
// Juzuk yang masih dihafal hanya ada separuh pertama dalam giliran.
const porsi=(s,j)=>s.plan&&s.plan.juz===j?['a']:['a','b'];
let nJ=()=>20;                       // bilangan muka surat setiap juzuk; app menetapkannya dengan setN
const setN=f=>{nJ=f};
const hadUlang=(s,j)=>porsi(s,j).length<2?Math.floor(nJ(j)/2):nJ(j);

function mula(s,list){s.gilir=list.slice().sort((a,b)=>a-b);s.sedia=true;return s}
function lupakan(s,j){s.gilir=s.gilir.filter(x=>x!==j);if(s.ul&&s.ul.juz===j)s.ul=null;s.tunggak=s.tunggak.filter(x=>x.juz!==j);delete s.akhir[j];Object.keys(s.tt||{}).forEach(d=>{if(s.tt[d]===j)delete s.tt[d]})}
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
// Juzuk yang keluar pada tarikh d daripada giliran q, atau null. lain = ada ulangan lain pada hari itu, jadi ia boleh tanpa juzuk giliran.
function pilihGilir(q,tt,d,lain){
  const p=tt[d];if(!q.length||p===0&&lain)return null;if(p&&q.includes(p))return p;
  const nanti=Object.keys(tt).filter(e=>e>d).map(e=>tt[e]);return q.find(j=>!nanti.includes(j))||q[0]}
const kehujung=(q,j)=>q.filter(x=>x!==j).concat(j);
// Giliran dengan juzuk tetapan sebelum tarikh d didahulukan, yang paling lama dahulu.
const dahulu=(q,tt,d)=>Object.keys(tt).filter(e=>e<d).sort().reverse().reduce((g,e)=>g.includes(tt[e])?[tt[e]].concat(g.filter(x=>x!==tt[e])):g,q);
function gulung(s,hi){
  const u=s.ul;if(u&&u.d>hi)return;
  if(u&&u.d<hi){s.ul=null;const dari=Math.max(u.dari,u.baca+1);
    // Dilangkau atau tidak, muka surat yang belum diulang jadi baki dan juzuk seterusnya tetap keluar.
    if(u.baca<u.ke)tambahTunggak(s,{juz:u.juz,dari,ke:u.ke})}
  // Juzuk yang sepatutnya keluar semalam jika app tidak dibuka, ikut tetapan tarikh (tt) juga.
  const tt=s.tt=s.tt||{},akh=u?u.d:s.tanpa,sem=tambah(hi,-1);
  if(akh&&akh<hi){s.tanya=null;
    if(akh<sem){const j=pilihGilir(dahulu(s.gilir,tt,sem),tt,sem,s.tunggak.length>0||khasPada(s,sem).length>0);
      if(j)s.tanya={d:sem,juz:j,dari:1,ke:hadUlang(s,j),alih:true,...(tt[hi]===j?{tetap:true}:{})}}
    else if(u&&!u.langkau&&u.baca<u.ke)s.tanya={d:sem,juz:u.juz,dari:Math.max(u.dari,u.baca+1),ke:u.ke}}
  // Tarikh tetapan yang terlepas (app tidak dibuka): juzuk itu didahulukan, bukan hilang.
  s.gilir=dahulu(s.gilir,tt,hi);Object.keys(tt).forEach(d=>{if(d<hi)delete tt[d]});
  if(!s.ul&&s.gilir.length&&s.tanpa!==hi){const j=pilihGilir(s.gilir,tt,hi,s.tunggak.length>0||khasPada(s,hi).length>0);delete tt[hi];
    if(j===null)s.tanpa=hi;else{s.tanpa=null;s.gilir=kehujung(s.gilir,j);s.ul={d:hi,juz:j,dari:1,ke:hadUlang(s,j),baca:0}}}
  if(s.agih&&!s.tunggak.length)s.agih=null;
  if(s.agih&&s.agih.d!==hi)s.agih={n:s.agih.n,d:hi,L:bahagi(s.tunggak,s.agih.n)}}

/* ---- tanya bacaan semalam ----
   Bila semalam tiada rekod ulangan dan tidak dilangkau, app tanya sama ada juzuk semalam sudah dibaca.
   Tugas semalam yang tercatat: juzuk itu sudah jadi baki, dan jawapan menutup atau memendekkannya.
   App tidak dibuka semalam (alih): juzuk itu masih tugas hari ini. Jika semalam sudah dibaca, giliran maju dan baki bacaannya dibawa.
   Jika hari ini ditetapkan pada juzuk lain (tt), tugas hari ini kekal dan juzuk semalam sahaja dipindah ke belakang giliran.
   tetap = juzuk itu juga ditetapkan untuk hari ini, jadi ia kekal hari ini walaupun semalam sudah dibaca. */
// Soalan yang masih perlu dijawab {d, juz, dari, ke}, atau null.
function tanyaSemalam(s,hi){gulung(s,hi);const q=s.tanya;
  if(!q||q.d!==tambah(hi,-1)||s.log.some(l=>l.d===q.d&&(l.jenis==='ulang'||l.jenis==='bebas')))return null;
  if(q.alih){const u=s.ul;return s.gilir.includes(q.juz)&&!(u&&u.juz===q.juz&&(u.baca||u.langkau))?q:null}
  const x=s.tunggak.find(y=>y.juz===q.juz);return x?{...q,dari:x.dari,ke:x.ke}:null}
// Jawapan: ke = muka surat terakhir yang dibaca semalam, 0 = tidak baca. Bacaan direkod pada tarikh semalam.
function jawabSemalam(s,ke,hi,iso){
  const q=tanyaSemalam(s,hi);if(!q)return null;if(!ke){s.tanya=null;return null}
  if(ke<q.dari||ke>q.ke)return null;if(!q.alih)return rekodBebas(s,q.juz,q.dari,ke,q.d,iso,hi);
  const lama=gambar(s);tutupBaki(s,q.juz,q.dari,ke);if(ke<q.ke)tambahTunggak(s,{juz:q.juz,dari:ke+1,ke:q.ke});
  if(!(s.akhir[q.juz]&&s.akhir[q.juz].d>q.d))s.akhir[q.juz]={d:q.d};
  const u=s.ul;
  if(u&&u.juz===q.juz){if(!q.tetap){s.ul=null;gulung(s,hi)}}
  else{s.gilir=kehujung(s.gilir,q.juz);if(u)s.gilir=kehujung(s.gilir,u.juz)}
  return tolak(s,{jenis:'ulang',juz:q.juz,dari:q.dari,ke,lama,...(ke===q.ke?{habis:true}:{})},q.d,iso)}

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

// Tugas ulangan hari ini: tunggakan dahulu, kemudian juzuk hari ini. {k:'baki'|'hari', juz, dari, ke, siap}
function ulangan(s,hi){
  gulung(s,hi);const L=bakiHari(s).map(x=>({k:'baki',juz:x.juz,dari:x.dari,ke:x.ke,siap:false}));
  const u=s.ul;if(u&&u.d===hi)L.push({k:'hari',juz:u.juz,dari:Math.min(u.ke,Math.max(u.dari,u.baca+1)),ke:u.ke,mula:u.dari,siap:u.baca>=u.ke,...(u.langkau?{langkau:true}:{})});
  return L}
// Giliran selepas hari ini: [{juz,d}]
const seterusnya=(s,hi,n)=>ramal(s,hi,n+1+Object.keys(s.tt||{}).length).slice(1).filter(x=>x.juz).slice(0,Math.min(n,s.gilir.length));
// Ramalan juzuk giliran n hari mulai hari ini: [{d, juz|null}].
function ramal(s,hi,n){gulung(s,hi);let q=s.gilir;const L=[{d:hi,juz:s.ul&&s.ul.d===hi?s.ul.juz:null}];
  for(let i=1;i<n;i++){const d=tambah(hi,i),j=pilihGilir(q,s.tt,d,khasPada(s,d).length>0);if(j)q=kehujung(q,j);L.push({d,juz:j})}
  return L}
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
// Langkau ulangan juzuk hari ini (ya=false untuk batal). Muka surat yang belum dibaca jadi baki esok, bersama juzuk seterusnya. Hari tanpa sebarang rekod memutuskan streak, dilangkau atau tidak.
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
  if(d>hi){const j=ramal(s,hi,beza(hi,d)+1).pop().juz;return j?[j]:[]}
  return [...new Set(s.log.filter(l=>l.d===d&&l.jenis==='ulang').map(l=>l.juz))]}
// Jumlah muka surat diulang (rekod ulangan dan bacaan lain) dari tarikh a hingga b.
const jumlahMs=(s,a,b)=>s.log.filter(l=>(l.jenis==='ulang'||l.jenis==='bebas')&&l.d>=a&&l.d<=b).reduce((t,l)=>t+l.ke-l.dari+1,0);

/* ---- hari berturut-turut ----
   Hari dijaga = ada sebarang rekod (ulangan, hafalan, bacaan lain). Langkau tanpa membaca apa-apa memutuskan kiraan.
   Hari ini yang belum direkod tidak memutuskan kiraan sehingga hari itu berlalu. */
function hariJaga(s){const o={};s.log.forEach(l=>{o[l.d]='ada'});return o}
function berturut(s,hi){
  const o=hariJaga(s);let d=o[hi]?hi:tambah(hi,-1),kini=0;while(o[d]){kini++;d=tambah(d,-1)}
  let lama=0,run=0,sblm=null;Object.keys(o).filter(x=>x<=hi).sort().forEach(x=>{run=sblm&&beza(sblm,x)===1?run+1:1;sblm=x;if(run>lama)lama=run});
  return {kini,terpanjang:Math.max(lama,kini),hariIni:!!o[hi]}}
// Status n hari terakhir hingga hi (lama ke baru): 'ada' | ''.
const jejak=(s,hi,n)=>{const o=hariJaga(s);return Array.from({length:n},(_,i)=>{const d=tambah(hi,i-n+1);return {d,v:o[d]||''}})};

/* ---- hafalan baru: templat mingguan ikut blok 5 muka surat ----
   plan = {juz, n, siap, minggu:[{m, a, p}], ubah:{tarikh:[dari,ke]}}
   m = Isnin minggu itu, a = muka surat baru pertama minggu itu, p = 5 / 10 / 20 muka surat baru seminggu.
   Minggu selepas entri terakhir menyambung dengan p yang sama. ubah = tugas hari yang ditukar sendiri ([0,0] = tiada hafalan).
   Corak 10: Isn-Sel blok 1, Rab-Kha blok 2, Jum gabung, Sab/Ahd ulang semua yang sudah dihafal.
   Corak 5: satu muka surat baru sehari Isn-Jum; Sab dan Ahd ulang semua yang sudah dihafal (1-5, 1-10, 1-15, 1-20). */
function minggu(p,d){
  const m=isnin(d),L=(p.minggu||[]).filter(x=>x.m<=m);if(!L.length)return null;
  const e=L[L.length-1],k=Math.round(beza(e.m,m)/7);return {m,a:e.a+k*e.p,p:e.p}}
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
function hafal(s,d,kini){
  const p=s.plan;if(!p)return null;
  // baca = muka surat terakhir tugas ini yang sudah direkod hari itu (boleh rekod sedikit demi sedikit).
  const L=logHari(s,d).filter(l=>(l.jenis==='baru'||l.jenis==='dapat')&&l.juz===p.juz);
  const jadi=x=>{const baca=L.reduce((m,l)=>l.dari<=Math.max(x.dari,m+1)&&l.ke>=x.dari?Math.max(m,Math.min(l.ke,x.ke)):m,x.dari-1);
    return {juz:p.juz,...x,baca,siap:baca>=x.ke}};
  const u=(p.ubah||{})[d];
  // Jadual daripada AI (p.ai): setiap hari disimpan dalam ubah; hari tanpa muka surat baru dilabel 'semula'.
  if(u&&u[0]&&p.ai)return jadi({dari:u[0],ke:u[1],jenis:Object.entries(p.ubah).some(([e,v])=>e<d&&v[1]>=u[1])?'semula':'ai',k:0,ubah:true});
  if(u){if(!u[0])return {juz:p.juz,rehat:true,siap:true,ubah:true};return jadi({dari:u[0],ke:u[1],jenis:'ubah',k:0,ubah:true})}
  const w=minggu(p,d);if(!w)return (p.minggu||[]).length?{juz:p.juz,rehat:true,siap:true,belum:true}:{juz:p.juz,perlu:true,siap:false};
  const t=templat(w.a,w.p,p.n,hk(d));
  // Jadual sudah habis: jika masih ada muka surat yang belum direkod, ia jadi tugas sehingga juzuk lengkap.
  if(!t){const b=kini&&belumMs(p);return b?jadi({dari:b[0],ke:b[1],jenis:'tinggal',k:0}):{juz:p.juz,rehat:true,siap:true}}
  return jadi(t)}
const mingguIni=(s,d)=>{const m=isnin(d);return Array.from({length:7},(_,i)=>{const x=tambah(m,i);return {d:x,...(hafal(s,x)||{})}})};
// Anggaran siap: Jumaat minggu yang meliputi muka surat terakhir.
function anggarSiap(p){if(p.ai)return p.ai;const L=p.minggu||[];if(!L.length)return null;const e=L[L.length-1],k=Math.max(0,Math.ceil((p.n-e.a+1)/e.p)-1);return tambah(e.m,k*7+4)}
// Sasaran timeline: muka surat juzuk malap yang patut sudah dihafal hingga hujung hari d (ikut jadual mingguan dan hari yang diubah).
function sasaran(s,d){const p=s.plan;if(!p||!(p.minggu||[]).length)return null;let x=0;
  for(let e=p.minggu[0].m;e<=d;e=tambah(e,1)){const h=hafal(s,e);if(h&&h.ke)x=Math.max(x,h.ke)}
  return Math.min(x,p.n)}
// Susun atau ubah jadual mulai minggu m. Muka surat sebelum a dianggap sudah dihafal (isi=false: kekalkan rekod seadanya).
// Muka surat yang tertinggal di tengah rekod sedia ada tidak ditanda dihafal.
function susun(s,m,a,p,isi=true){
  const x=s.plan;if(!x)return;putus(s);m=isnin(m);delete x.ai;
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
/* ---- hari tebuk ----
   Satu kad setiap juzuk: tarikh yang terlepas digabung dengan yang terbaru, dan menyiapkannya menutup semuanya. */
let adaSoal=()=>true;                // ada catatan ayat salah dalam juzuk ini? app menetapkannya dengan setSoal
const setSoal=f=>{adaSoal=f};
function tebukBaru(s,x){s.tb=s.tb||[];const e={id:'t'+Date.now().toString(36)+(noR++).toString(36),d:x.d,juz:x.juz,bil:x.bil||5};s.tb.push(e);return e}
function tebukBuang(s,id,semua){const e=(s.tb||[]).find(y=>y.id===id);if(e)s.tb=s.tb.filter(y=>semua?y.siap||y.juz!==e.juz:y!==e)}
const tebukPada=(s,d)=>(s.tb||[]).filter(e=>e.d===d);
function tebukHari(s,hi){const o={};(s.tb||[]).filter(e=>e.d<=hi&&(!e.siap||e.siap===hi)).sort((a,b)=>a.d<b.d?-1:1).forEach(e=>{if(!o[e.juz]||!e.siap||o[e.juz].siap)o[e.juz]=e});
  return Object.values(o).map(e=>({...e,siap:!!e.siap,ada:adaSoal(e.juz)}))}
function siapTebuk(s,juz,hi){(s.tb||[]).forEach(e=>{if(e.juz===juz&&!e.siap&&e.d<=hi)e.siap=hi})}

/* ---- rancangan daripada AI ----
   semakAI menapis jawapan AI: hanya tarikh, juzuk dan muka surat yang sah diterima, dan apa yang dibuang dilaporkan dalam amaran.
   Tiada apa-apa berubah sehingga pengguna setuju dan gunaAI dipanggil.
   Hasil: {hafalan:{juz,n,sudah,hari:[{d,dari,ke}]}|null, ulangan:[{d,juz,dari,ke}], tebuk:[{d,juz,bil}], amaran:[[kod,...nilai]], kosong,
           giliran:{tarikh:juzuk|0}|null (null = tidak berubah; selainnya menggantikan semua tetapan), gugur:{ulangan:[],tebuk:[]} (yang akan dibuang)} */
const HAD_AI=84;                     // paling jauh 12 minggu ke depan
function semakAI(s,o,hi){
  const N=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,A=[],L=x=>Array.isArray(x)?x.filter(e=>e&&typeof e==='object'):[];let buang=0;
  const T=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(utc(x))&&tambah(x,0)===x&&x>=hi&&beza(hi,x)<=HAD_AI;
  const tapis=(X,f)=>L(X).filter(e=>{const ok=f(e);if(!ok)buang++;return ok}),ikut=(a,b)=>a.d<b.d?-1:a.d>b.d?1:a.juz-b.juz;
  o=o&&typeof o==='object'?o:{};let h=null;const f=o.hafalan;
  if(f&&N(f.juz,1,30)){const n=nJ(f.juz),ada=new Set();
    const H=tapis(f.hari,e=>{if(!T(e.tarikh)||ada.has(e.tarikh)||!N(e.dari,1,n)||!N(e.ke,e.dari,n))return false;ada.add(e.tarikh);return true}).map(e=>({d:e.tarikh,dari:e.dari,ke:e.ke})).sort((a,b)=>a.d<b.d?-1:1);
    if(H.length){const p=s.plan,sama=p&&p.juz===f.juz,sudah=N(f.sudah,1,n-1)?f.sudah:0;h={juz:f.juz,n,sudah,hari:H};
      const liput=new Set(julatMs(1,sudah).concat(sama?p.ms:[]));H.forEach(e=>julatMs(e.dari,e.ke).forEach(x=>liput.add(x)));
      const tinggal=julatMs(1,n).filter(x=>!liput.has(x));if(tinggal.length)A.push(['tinggal',tinggal.length,f.juz]);
      if(p&&!sama)A.push(['ganti',p.juz,p.siap]);if(sama&&(p.minggu||[]).length)A.push(['tukar',f.juz]);if(!sama&&s.gilir.includes(f.juz))A.push(['cerah',f.juz])}}
  const R=tapis(o.ulangan,e=>T(e.tarikh)&&N(e.juz,1,30)&&N(e.dari,1,nJ(e.juz))&&N(e.ke,e.dari,nJ(e.juz))).map(e=>({d:e.tarikh,juz:e.juz,dari:e.dari,ke:e.ke})).sort(ikut);
  const kt=new Set(),B=tapis(o.tebuk,e=>{const k=e.tarikh+'/'+e.juz;if(!T(e.tarikh)||!N(e.juz,1,30)||kt.has(k))return false;kt.add(k);return true}).map(e=>({d:e.tarikh,juz:e.juz,bil:N(e.bil,1,10)?e.bil:5})).sort(ikut);
  // Buang: hanya rancangan dan hari tebuk akan datang yang belum siap. Hari tebuk baru menggantikan yang lama bagi juzuk yang sama.
  const id=k=>tapis(L(o.buang).filter(e=>e.jenis===k),e=>k==='ulangan'?khasSemua(s,hi).some(y=>y.id===e.id&&!y.siap):(s.tb||[]).some(y=>y.id===e.id&&!y.siap)).map(e=>e.id);
  buang+=L(o.buang).filter(e=>e.jenis!=='ulangan'&&e.jenis!=='tebuk').length;
  const iU=id('ulangan'),iT=id('tebuk'),gU=(s.rc||[]).filter(e=>iU.includes(e.id)).sort(ikut);
  const gT=(s.tb||[]).filter(e=>!e.siap&&(iT.includes(e.id)||B.some(b=>b.juz===e.juz))).sort(ikut);
  // Giliran juzuk cerah. Setiap hari mesti ada ulangan: 0 hanya diterima jika hari itu ada rancangan, baki atau bacaan lain.
  let G=null;if(Array.isArray(o.giliran)){G={};const u=s.ul&&s.ul.d===hi?s.ul:null,cerah=j=>s.gilir.includes(j)&&!(h&&h.juz===j);
    tapis(o.giliran,e=>T(e.tarikh)&&!(e.tarikh in G)&&(e.juz===0||N(e.juz,1,30)&&cerah(e.juz))&&(G[e.tarikh]=e.juz,true));
    if(hi in G&&u&&u.baca>0){if(G[hi]!==u.juz)A.push(['mula',u.juz]);delete G[hi]}
    const lain=d=>R.some(e=>e.d===d)||khasPada(s,d).some(e=>!iU.includes(e.id))||d===hi&&(s.tunggak.length>0||s.log.some(l=>l.d===hi&&(l.jenis==='ulang'||l.jenis==='bebas')));
    Object.keys(G).sort().forEach(d=>{if(G[d]===0&&!lain(d)){delete G[d];A.push(['mesti',d])}});
    const sama=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
    if(sama(G,s.tt||{})||u&&!u.baca&&!Object.keys(s.tt||{}).length&&sama(G,{[hi]:u.juz}))G=null}
  if(buang)A.push(['buang',buang]);
  return {hafalan:h,ulangan:R,tebuk:B,giliran:G,gugur:{ulangan:gU,tebuk:gT},amaran:A,kosong:!h&&!R.length&&!B.length&&!G&&!gU.length&&!gT.length}}
// Kesan pada giliran, dikira pada salinan: tarikh yang berubah hingga sehari selepas tetapan terakhir [{d, asal, juz}], dan lagi = yang selepasnya turut beralih.
function kesanGiliran(s,r,hi){
  if(!r.giliran)return {L:[],lagi:false};
  const k=JSON.parse(JSON.stringify(s)),had=tambah(Object.keys(r.giliran).concat(Object.keys(s.tt||{}),hi).sort().pop(),1),n=beza(hi,had)+1+s.gilir.length;
  const a=ramal(s,hi,n),b=ramal(gunaAI(k,r,hi),hi,n),D=b.map((x,i)=>({d:x.d,asal:a[i].juz,juz:x.juz})).filter(x=>x.asal!==x.juz);
  return {L:D.filter(x=>x.d<=had),lagi:D.some(x=>x.d>had)}}
// Buang satu tetapan giliran akan datang; tarikh itu kembali ikut turutan.
function lepasGilir(s,d){putus(s);delete (s.tt||{})[d]}
// Pasang rancangan yang sudah disemak dan dipersetujui.
function gunaAI(s,r,hi){
  gulung(s,hi);putus(s);const h=r.hafalan;
  if(h){if(!s.plan||s.plan.juz!==h.juz)rancang(s,h.juz,h.n);const p=s.plan,H=h.hari,m=isnin(H[0].d),akhir=H[H.length-1].d;
    if(h.sudah){tandaMs(p,julatMs(1,h.sudah));if(separuhSiap(p)&&!s.gilir.includes(p.juz))s.gilir.push(p.juz)}
    // Templat dimatikan (a = n+1): setiap hari ditetapkan, hari kosong = tiada hafalan. Selepas hari terakhir, muka surat yang belum direkod keluar sebagai tugas.
    p.minggu=[{m,a:p.n+1,p:5}];p.ubah={};for(let d=m;d<=akhir;d=tambah(d,1))p.ubah[d]=[0,0];H.forEach(e=>{p.ubah[e.d]=[e.dari,e.ke]});
    // Anggaran siap = hari terakhir yang membawa muka surat baru.
    let mx=0;p.ai=akhir;H.forEach(e=>{if(e.ke>mx){mx=e.ke;p.ai=e.d}})}
  const gg=r.gugur||{ulangan:[],tebuk:[]},iB=new Set(gg.ulangan.concat(gg.tebuk).map(e=>e.id));s.rc=(s.rc||[]).filter(e=>!iB.has(e.id));
  r.ulangan.forEach(e=>{if(!(s.rc||[]).some(y=>y.d===e.d&&y.juz===e.juz&&y.dari===e.dari&&y.ke===e.ke))khasBaru(s,e)});
  s.tb=(s.tb||[]).filter(e=>!iB.has(e.id));r.tebuk.forEach(e=>tebukBaru(s,e));
  if(r.giliran){const G={...r.giliran},u=s.ul;
    // Tugas hari ini yang belum dimulakan dan terlibat dalam perubahan dikembalikan ke depan giliran, kemudian hari ini dipilih semula.
    if(u&&u.d===hi&&!u.baca&&(hi in G||Object.values(G).includes(u.juz))){s.gilir=[u.juz].concat(s.gilir.filter(x=>x!==u.juz));s.ul=null;s.lk=(s.lk||[]).filter(d=>d!==hi)}
    if(G[hi])s.tanpa=null;if(s.ul)delete G[hi];s.tt=G;
    // Hari ini boleh tanpa juzuk giliran jika baki atau bacaan lain sudah siap hari ini.
    if(!s.ul&&G[hi]===0){delete s.tt[hi];s.tanpa=hi}
    gulung(s,hi)}
  s.sedia=true;return s}
function hariIni(s,hi){
  const h=hafal(s,hi,true),b=h&&!h.rehat?h:null,u=ulangan(s,hi),k=khasPada(s,hi),tb=tebukHari(s,hi);
  return {baru:b,hafal:h,ulang:u,khas:k,tebuk:tb,tinggal:[b].concat(u,k,tb.filter(x=>x.ada)).filter(x=>x&&!x.siap&&!x.langkau).length,selesai:logHari(s,hi)}}
/* ---- rekod (setiap rekod simpan keadaan sebelum, supaya rekod terakhir boleh dibatalkan) ---- */
const MEDAN=['plan','gilir','ul','tunggak','akhir','agih','tt','tanpa'];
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
function buang(s,juz){putus(s);if(s.plan&&s.plan.juz===juz)s.plan=null;lupakan(s,juz);s.tb=(s.tb||[]).filter(e=>e.siap||e.juz!==juz)}

/* Bersihkan data import: hanya bentuk yang dikenali diterima. */
function bersih(o){
  if(!o||typeof o!=='object'||(o.v!==2&&o.v!==3))return null;
  const T=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(utc(x))?x:null,N=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const sep=x=>Array.isArray(x)?['a','b'].filter(h=>x.includes(h)):[];
  const s=kosong();s.sedia=!!o.sedia;
  s.gilir=[...new Set(Array.isArray(o.gilir)?o.gilir:[])].filter(j=>N(j,1,30));
  // Jadual lama (mula/tamat) tiada templat mingguan: minggu kosong, dan app minta ia disusun semula.
  const p=o.plan;if(p&&N(p.juz,1,30)&&N(p.n,18,24)&&N(p.siap,0,p.n-1)){
    const W=(Array.isArray(p.minggu)?p.minggu:[]).filter(e=>e&&T(e.m)&&hk(e.m)===0&&N(e.a,1,p.n+1)&&RENTAK.includes(e.p)).sort((x,y)=>x.m<y.m?-1:1).map(e=>({m:e.m,a:e.a,p:e.p}));
    const U={};Object.entries(p.ubah&&typeof p.ubah==='object'?p.ubah:{}).forEach(([d,v])=>{if(T(d)&&Array.isArray(v)&&(v[0]===0&&v[1]===0||N(v[0],1,p.n)&&N(v[1],v[0],p.n)))U[d]=[v[0],v[1]]});
    // Sebelum v32 hanya bilangan disimpan: anggap muka surat 1..siap sudah dihafal.
    const ms=Array.isArray(p.ms)?[...new Set(p.ms.filter(x=>N(x,1,p.n)))].sort((x,y)=>x-y):julatMs(1,p.siap);
    s.plan={juz:p.juz,n:p.n,siap:ms.length,ms,minggu:W,ubah:U,...(T(p.ai)&&W.length?{ai:p.ai}:{})}}
  // Versi 2 (baki separuh, belum lancar) tidak dibawa: giliran bersambung dari turutan yang sama.
  s.lk=[...new Set((Array.isArray(o.lk)?o.lk:[]).filter(T))];
  (Array.isArray(o.rc)?o.rc:[]).forEach(e=>{if(e&&typeof e.id==='string'&&/^[\w-]{1,40}$/.test(e.id)&&T(e.d)&&N(e.juz,1,30)&&N(e.dari,1,24)&&N(e.ke,e.dari,24)&&!s.rc.some(y=>y.id===e.id))s.rc.push({id:e.id,d:e.d,juz:e.juz,dari:e.dari,ke:e.ke})});
  Object.entries(o.tt&&typeof o.tt==='object'?o.tt:{}).forEach(([d,j])=>{if(T(d)&&(j===0||s.gilir.includes(j)))s.tt[d]=j});s.tanpa=T(o.tanpa);
  (Array.isArray(o.tb)?o.tb:[]).forEach(e=>{if(e&&typeof e.id==='string'&&/^[\w-]{1,40}$/.test(e.id)&&T(e.d)&&N(e.juz,1,30)&&!s.tb.some(y=>y.id===e.id))s.tb.push({id:e.id,d:e.d,juz:e.juz,bil:N(e.bil,1,10)?e.bil:5,...(T(e.siap)?{siap:e.siap}:{})})});
  s.gilir.forEach(j=>{const e=(o.akhir||{})[j];if(e&&T(e.d))s.akhir[j]={d:e.d}});
  const u=o.ul;if(u&&T(u.d)&&s.gilir.includes(u.juz)&&N(u.ke,1,24)&&N(u.dari,1,u.ke)&&N(u.baca,0,u.ke))s.ul={d:u.d,juz:u.juz,dari:u.dari,ke:u.ke,baca:u.baca,...(u.langkau===true&&u.baca<u.ke?{langkau:true}:{})};
  (Array.isArray(o.tunggak)?o.tunggak:[]).forEach(x=>{if(x&&s.gilir.includes(x.juz)&&N(x.ke,1,24)&&N(x.dari,1,x.ke)&&!s.tunggak.some(y=>y.juz===x.juz))s.tunggak.push({juz:x.juz,dari:x.dari,ke:x.ke})});
  const q=o.tanya;if(q&&T(q.d)&&s.gilir.includes(q.juz)&&N(q.ke,1,24)&&N(q.dari,1,q.ke))s.tanya={d:q.d,juz:q.juz,dari:q.dari,ke:q.ke,...(q.alih===true?{alih:true}:{}),...(q.tetap===true?{tetap:true}:{})};
  const g=o.agih;if(g&&N(g.n,1,20)&&s.tunggak.length)s.agih={n:g.n,d:T(g.d)||'',L:(Array.isArray(g.L)?g.L:[]).filter(x=>x&&s.tunggak.some(y=>y.juz===x.juz)&&N(x.ke,1,24)&&N(x.dari,1,x.ke)).map(x=>({juz:x.juz,dari:x.dari,ke:x.ke}))};
  (Array.isArray(o.log)?o.log:[]).forEach((l,i)=>{if(!l||!['baru','dapat','ulang','bebas'].includes(l.jenis)||!N(l.juz,1,30)||!N(l.dari,1,24)||!N(l.ke,l.dari,24)||!T(l.d))return;
    const e={id:'i'+i,jenis:l.jenis,juz:l.juz,dari:l.dari,ke:l.ke,d:l.d,t:isNaN(new Date(l.t))?l.d+'T12:00:00':new Date(l.t).toISOString()};
    if(l.jenis==='ulang'&&N(l.r,0,1))e.r=l.r;if(l.jenis==='ulang'&&l.habis===true)e.habis=true;if(l.jenis==='baru'&&N(l.b,l.dari+1,l.ke))e.b=l.b;if(l.jenis==='baru'&&N(l.nb,1,l.ke-l.dari+1))e.nb=l.nb;if(l.jenis==='bebas'&&s.rc.some(y=>y.id===l.rc))e.rc=l.rc;
    s.log.push(e)});
  return s}

const J={tanyaSemalam,jawabSemalam,AGIH,jumBaki,agihBaki,gugurBaki,belumMs,kosong,berturut,jejak,setN,gulung,rekodBaca,langkau,jumlahMs,kiraUlang,ulangJuz,jumlahBaru,ulangPada,hari,beza,tambah,hk,isnin,hujung,RENTAK,julat,status,porsi,mula,rancang,susun,ubahHari,minggu,templat,hafal,mingguIni,anggarSiap,sasaran,ulangan,seterusnya,hariIni,logHari,rekodBaru,rekodHafal,rekodBebas,khasBaru,khasUbah,khasBuang,khasPada,khasSemua,rekodKhas,setSoal,tebukBuang,tebukPada,tebukHari,siapTebuk,semakAI,gunaAI,ramal,kesanGiliran,lepasGilir,HAD_AI,batal,tandaDapat,buang,bersih};
if(typeof module!=='undefined'&&module.exports)module.exports=J;else root.Jadual=J;
})(this);
