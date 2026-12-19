// Jalankan: node --test ujian/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),J=require('../jadual.js');
const RC=(s,j,T,h,n)=>J.rancang(s,j,T,h,n,false);  // ujian lama: tanpa hari ulang
const H='2026-12-20',D=i=>J.tambah(H,i),S=(l=[1,2,3,4])=>J.mula(J.kosong(),l),AB=['a','b'];
const U=(s,i,r=1,hs)=>{const u=J.ulangan(s,D(i));J.rekodUlang(s,u.juz,hs||u.sep,r,20,D(i));return u.juz};
test('contoh minggu pertama: 1, 2, 2, 3, 4, 1',()=>{const s=S();A.deepEqual([1,0,1,1,1,1].map((r,i)=>U(s,i,r)),[1,2,2,3,4,1])});
test('satu tugas sehari; giliran bergerak esok',()=>{const s=S();U(s,0);const u=J.ulangan(s,H);A.equal(u.siap,true);A.equal(u.juz,1);A.equal(J.hariIni(s,H).tinggal,0);A.equal(J.ulangan(s,D(1)).juz,2)});
test('belum lancar diulang sekali sahaja, kemudian giliran bersambung',()=>{const s=S();A.deepEqual([0,0,1].map((r,i)=>U(s,i,r)),[1,1,2]);A.equal(s.akhir[1].r,0);A.deepEqual(s.gilir,[3,4,1,2])});
test('dua kali belum lancar pada hari sama dikira sekali',()=>{const s=S();J.rekodUlang(s,1,AB,0,20,H);J.rekodUlang(s,1,AB,0,20,H);A.equal(J.ulangan(s,D(1)).juz,1)});
test('hari sibuk: separuh hari ini, separuh lagi esok, kemudian juzuk seterusnya',()=>{
  const s=S();U(s,0,1,['a']);A.deepEqual(J.ulangan(s,D(1)).sep,['b']);A.equal(U(s,1),1);A.equal(J.ulangan(s,D(2)).juz,2);A.deepEqual(J.ulangan(s,D(2)).sep,AB)});
test('separuh belum lancar: separuh itu diulang, separuh lagi masih menunggu',()=>{
  const s=S();U(s,0,0,['a']);A.deepEqual(J.ulangan(s,D(1)).sep,AB);U(s,1,1,['a']);A.deepEqual(J.ulangan(s,D(2)).sep,['b'])});
test('tertinggal sepuluh hari: giliran tunggu, satu tugas sahaja',()=>{const s=S();U(s,0);A.equal(J.ulangan(s,D(10)).juz,2);A.equal(J.hariIni(s,D(10)).tinggal,1)});
test('30 juzuk = satu pusingan 30 hari',()=>{const s=S(Array.from({length:30},(_,i)=>i+1)),L=[];for(let i=0;i<60;i++)L.push(U(s,i));A.deepEqual(L.slice(0,30),L.slice(30));A.equal(new Set(L.slice(0,30)).size,30)});
test('baca juzuk lain di luar giliran: lancar ke hujung, belum lancar ke depan',()=>{
  const s=S();J.rekodUlang(s,3,AB,1,20,H);A.deepEqual(s.gilir,[1,2,4,3]);J.rekodUlang(s,4,AB,0,20,D(1));A.deepEqual(s.gilir,[4,1,2,3])});
test('senarai seterusnya ikut sama ada hari ini sudah siap',()=>{
  const s=S();A.deepEqual(J.seterusnya(s,H,5).map(x=>[x.juz,x.d]),[[2,D(1)],[3,D(2)],[4,D(3)]]);U(s,0);A.deepEqual(J.seterusnya(s,H,2).map(x=>x.juz),[2,3])});
test('hafal Juzuk 5 dalam 3 minggu: separuh masuk giliran, kemudian penuh',()=>{
  const s=RC(S(),5,21,H,20);let i=0;
  while(s.plan&&i<40){const r=J.rekodBaru(s,s.plan.siap+J.baru(s,D(i)).sasar,D(i));
    if(r.e.ke===10){A.equal(r.separuh,true);A.deepEqual(s.gilir,[1,2,3,4,5]);A.deepEqual(J.perlu(s,5),['a']);A.equal(J.dapat(s,D(i+1)),null)}i++}
  A.ok(i<=21);A.deepEqual(J.perlu(s,5),AB);A.deepEqual(s.gilir,[1,2,3,4,5]);A.equal(J.status(s,5),'dapat')});
test('sasaran hafalan: 2 minggu, tertinggal, had 3',()=>{const s=RC(J.kosong(),5,14,H,20);A.equal(J.baru(s,H).sasar,2);A.equal(J.baru(s,D(12)).sasar,3);A.equal(J.baru(s,D(40)).sasar,3);A.equal(J.baru(s,D(12)).lewat,true)});
const ikut=(s,henti=99,luput=()=>false)=>{const L=[];for(let i=0;s.plan&&i<henti;i++){const b=J.baru(s,D(i));L.push(b.sasar);if(b.sasar&&!luput(i))J.rekodBaru(s,s.plan.siap+b.sasar,D(i))}return L};
test('setiap tempoh 7-60 hari habis tepat pada tarikh sasaran, had 3 dipatuhi',()=>{
  for(let n=18;n<=24;n++)for(let T=7;T<=60;T++){if(n>3*T)continue;const s=RC(S(),5,T,H,n),L=ikut(s),k=J.kadar(n,T);
    A.equal(s.plan,null,`${n}/${T}`);A.ok(L.length<=T);A.ok(Math.max(...L)<=3);A.equal(L.reduce((a,b)=>a+b),n);
    A.equal(Math.max(...L),k.max);A.equal(Math.min(...L.filter(x=>x)),k.min);A.equal(L.filter(x=>!x).length+T-L.length,k.rehat)}});
test('4 minggu benar-benar 4 minggu: 8 hari tanpa hafalan baru, berselang',()=>{
  const L=ikut(RC(S(),5,28,H,20));A.ok(L.length>=27);A.ok(!/0,0/.test(L.join()));A.deepEqual(J.kadar(20,28),{min:1,max:1,rehat:8,ketat:false,lebih:false,hari:7})});
test('kadar 1, 2 dan 3 minggu',()=>{const k=T=>{const x=J.kadar(20,T);return [x.min,x.max,x.rehat,x.ketat]};A.deepEqual([7,14,21].map(k),[[2,3,0,true],[1,2,0,false],[1,1,1,false]]);A.equal(J.kadar(23,7).lebih,true)});
test('tertinggal seminggu dalam 4 minggu: masih siap pada tarikh sasaran',()=>{const s=RC(S(),5,28,H,20),L=ikut(s,99,i=>i>=5&&i<12);A.equal(s.plan,null);A.ok(L.length<=28)});
test('hari tanpa hafalan baru: tidak dikira tugas, dan tahu bila bersambung',()=>{
  const s=RC(S(),5,28,H,20);let i=0;while(J.baru(s,D(i)).sasar){J.rekodBaru(s,s.plan.siap+J.baru(s,D(i)).sasar,D(i));i++}
  const b=J.baru(s,D(i));A.equal(b.rehat,true);A.equal(b.siap,true);A.equal(b.sambung,D(i+1));A.ok(J.baru(s,D(i+1)).sasar>0);A.ok(J.dapat(s,D(i)));
  J.rekodBaru(s,s.plan.siap+1,D(i));A.equal(J.baru(s,D(i)).buat,1)});
test('tukar tempoh: kemajuan kekal, rentak bermula semula, batal tidak mengembalikan tempoh lama',()=>{
  const s=RC(S(),5,14,H,20);J.rekodBaru(s,10,H);J.rekodBaru(s,11,D(1));J.ubahTempoh(s,20,D(1));
  A.deepEqual([s.plan.siap,s.plan.asal,s.plan.tamat],[11,10,D(20)]);A.equal(J.baru(s,D(1)).sasar,1);A.equal(J.baru(s,D(1)).siap,true);
  A.equal(J.bersih(JSON.parse(JSON.stringify(s))).plan.asal,10);J.batal(s);A.deepEqual([s.plan.siap,s.plan.tamat],[10,D(20)]);
  let i=1;while(s.plan&&i<40){const b=J.baru(s,D(i));if(b.sasar)J.rekodBaru(s,s.plan.siap+b.sasar,D(i));i++}A.ok(i<=21)});
test('jadual lama tanpa medan asal masih sah',()=>{const s=RC(S(),5,21,H,20);delete s.plan.asal;A.equal(J.baru(s,H).sasar,1);A.ok(J.bersih(JSON.parse(JSON.stringify(s))).plan)});
test('baru dapat: sebelum hari ini sahaja, dalam separuh semasa',()=>{
  const s=RC(J.kosong(),5,21,H,20);J.rekodBaru(s,2,H);A.equal(J.dapat(s,H),null);A.deepEqual(J.dapat(s,D(1)),{juz:5,dari:1,ke:2,siap:false,ulangH:false});
  J.rekodDapat(s,D(1));A.equal(J.rekodDapat(s,D(1)),null);J.rekodBaru(s,12,D(1));A.deepEqual(J.dapat(s,D(2)),{juz:5,dari:11,ke:12,siap:false,ulangH:false})});
test('batal memulihkan keadaan asal',()=>{const s=RC(S(),5,21,H,20),a=JSON.stringify(s);
  J.rekodUlang(s,1,AB,0,21,H);J.rekodBaru(s,20,H);J.rekodBebas(s,9,1,2,H);J.batal(s);J.batal(s);J.batal(s);A.equal(JSON.stringify(s),a);A.equal(J.batal(s),null)});
test('tukar hafalan membuang juzuk separuh siap dari giliran',()=>{const s=RC(S(),5,21,H,20);J.rekodBaru(s,10,H);RC(s,6,21,H,20);A.deepEqual(s.gilir,[1,2,3,4])});
test('import menolak data rosak dan mengekalkan yang betul',()=>{
  A.equal(J.bersih(null),null);A.equal(J.bersih({v:1}),null);
  const b=J.bersih({v:2,gilir:[3,3,99,'<b>'],baki:{3:['b','x']},akhir:{3:{d:'<b>',r:1}},log:[{jenis:'x'},{jenis:'bebas',juz:3,dari:5,ke:2,d:H}],plan:{juz:5}});
  A.deepEqual([b.gilir,b.baki,b.akhir,b.log,b.plan],[[3],{3:['b']},{},[],null]);
  const s=S();U(s,0,1,['a']);U(s,1);U(s,2,0);const c=J.bersih(JSON.parse(JSON.stringify(s)));for(const k of ['gilir','baki','semula','akhir'])A.deepEqual(c[k],s[k]);A.equal(c.log.length,3)});
test('pertukaran bulan dan tahun',()=>{A.equal(J.tambah('2026-12-31',1),'2027-01-01');A.equal(J.tambah('2028-02-28',1),'2028-02-29');A.equal(J.beza('2026-12-31','2027-01-30'),30)});

/* ---- Sabtu & Ahad sebagai hari ulang (hu) ---- */
// 2026-12-21 = Isnin.
const IS='2026-12-21',E=i=>J.tambah(IS,i);
const ikutHU=(s,mula=IS)=>{const L=[];for(let i=0;s.plan&&i<80;i++){const d=J.tambah(mula,i),b=J.baru(s,d);L.push([d,b.sasar,b.ulangH]);if(b.sasar)J.rekodBaru(s,s.plan.siap+b.sasar,d)}return L};
test('hari ulang: Sabtu Ahad tiada hafalan baru, 2 minggu = 10 hari hafal',()=>{
  A.equal(J.hujung('2026-12-26'),true);A.equal(J.hujung('2026-12-27'),true);A.equal(J.hujung(IS),false);
  const s=J.rancang(S(),5,14,IS,20),L=ikutHU(s);A.equal(s.plan,null);
  L.forEach(([d,x,u])=>{if(J.hujung(d)){A.equal(x,0,d);A.equal(u,true)}else A.equal(x,2,d)});
  A.equal(L.filter(x=>x[1]).length,10);A.ok(L[L.length-1][0]<=E(13))});
test('hari ulang: ulang semua muka surat juzuk ini yang sudah dihafal, dan bersambung Isnin',()=>{
  const s=J.rancang(S(),5,21,IS,20);let i=0;for(;i<5;i++)J.rekodBaru(s,s.plan.siap+J.baru(s,E(i)).sasar,E(i));
  const sab=E(5),b=J.baru(s,sab),d=J.dapat(s,sab);
  A.deepEqual([b.sasar,b.rehat,b.ulangH,b.siap,b.sambung],[0,true,true,true,E(7)]);
  A.deepEqual([d.dari,d.ke,d.ulangH],[1,s.plan.siap,true]);A.equal(J.hariIni(s,sab).tinggal,2);
  J.rekodDapat(s,sab);A.equal(J.hariIni(s,sab).tinggal,1);A.equal(J.dapat(s,sab).siap,true);
  // Isnin: kembali ke separuh semasa sahaja
  for(;J.baru(s,E(i)).awal<10||J.hujung(E(i));i++){const x=J.baru(s,E(i));if(x.sasar)J.rekodBaru(s,s.plan.siap+x.sasar,E(i))}
  const dd=J.dapat(s,E(i+1));if(dd&&!J.hujung(E(i+1)))A.equal(dd.dari,11)});
test('hari ulang: kadar dikira ikut hari hafal sahaja',()=>{
  A.deepEqual([7,14,21,28].map(T=>J.hariHafal(true,IS,T)),[5,10,15,20]);A.equal(J.hariHafal(false,IS,14),14);
  A.equal(J.kadar(20,J.hariHafal(true,IS,14)).max,2);A.equal(J.kadar(20,J.hariHafal(true,IS,7)).lebih,true);
  A.equal(J.hariKe(true,'2026-12-25',2),'2026-12-28')});
test('hari ulang: mula pada Sabtu, tertinggal, dan tukar tempoh',()=>{
  const s=J.rancang(S(),5,14,'2026-12-26',20);A.equal(J.baru(s,'2026-12-26').sambung,'2026-12-28');A.equal(J.dapat(s,'2026-12-26'),null);
  const L=ikutHU(s,'2026-12-26');A.equal(s.plan,null);A.ok(L.every(([d,x])=>!J.hujung(d)||!x));
  const t=J.rancang(S(),5,21,IS,20);J.rekodBaru(t,2,IS);J.ubahTempoh(t,14,E(1),false);A.equal(t.plan.hu,false);A.equal(J.baru(t,E(5)).ulangH,false);
  J.ubahTempoh(t,14,E(1),true);const L2=ikutHU(t,E(1));A.equal(t.plan,null);A.ok(L2.every(([d,x])=>!J.hujung(d)||!x))});
test('hari ulang: jadual lama tanpa medan hu dianggap aktif, import kekalkan pilihan',()=>{
  const s=J.rancang(S(),5,21,IS,20);delete s.plan.hu;A.equal(J.baru(s,E(5)).ulangH,true);
  A.equal(J.bersih(JSON.parse(JSON.stringify(s))).plan.hu,true);
  const o=J.rancang(S(),5,21,IS,20,false);A.equal(J.bersih(JSON.parse(JSON.stringify(o))).plan.hu,false)});
test('hari ulang: setiap tempoh 7-60 hari siap pada tarikh sasaran bila tidak melebihi had',()=>{
  for(const n of [18,20,24])for(let T=7;T<=60;T++){const W=J.hariHafal(true,IS,T);if(n>3*W)continue;const s=J.rancang(S(),5,T,IS,n),L=ikutHU(s);
    A.equal(s.plan,null,`${n}/${T}`);A.ok(L.length<=T,`${n}/${T}`);A.ok(Math.max(...L.map(x=>x[1]))<=3)}});
test('hari ulang: tarikh siap sebenar ialah hari hafal terakhir',()=>{
  A.equal(J.siapPada(J.rancang(S(),5,14,IS,20).plan),'2027-01-01');A.equal(J.siapPada(J.rancang(S(),5,14,IS,20,false).plan),E(13));A.equal(J.akhirHafal(true,'2026-12-27'),'2026-12-25')});
