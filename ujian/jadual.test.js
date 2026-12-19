// Jalankan: node --test ujian/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),J=require('../jadual.js');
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
  const s=J.rancang(S(),5,21,H,20);let i=0;
  while(s.plan&&i<40){const r=J.rekodBaru(s,s.plan.siap+J.baru(s,D(i)).sasar,D(i));
    if(r.e.ke===10){A.equal(r.separuh,true);A.deepEqual(s.gilir,[1,2,3,4,5]);A.deepEqual(J.perlu(s,5),['a']);A.equal(J.dapat(s,D(i+1)),null)}i++}
  A.ok(i<=21);A.deepEqual(J.perlu(s,5),AB);A.deepEqual(s.gilir,[1,2,3,4,5]);A.equal(J.status(s,5),'dapat')});
test('sasaran hafalan: 2 minggu, tertinggal, had 3',()=>{const s=J.rancang(J.kosong(),5,14,H,20);A.equal(J.baru(s,H).sasar,2);A.equal(J.baru(s,D(12)).sasar,3);A.equal(J.baru(s,D(40)).sasar,3);A.equal(J.baru(s,D(12)).lewat,true)});
const ikut=(s,henti=99,luput=()=>false)=>{const L=[];for(let i=0;s.plan&&i<henti;i++){const b=J.baru(s,D(i));L.push(b.sasar);if(b.sasar&&!luput(i))J.rekodBaru(s,s.plan.siap+b.sasar,D(i))}return L};
test('setiap tempoh 7-60 hari habis tepat pada tarikh sasaran, had 3 dipatuhi',()=>{
  for(let n=18;n<=24;n++)for(let T=7;T<=60;T++){if(n>3*T)continue;const s=J.rancang(S(),5,T,H,n),L=ikut(s),k=J.kadar(n,T);
    A.equal(s.plan,null,`${n}/${T}`);A.ok(L.length<=T);A.ok(Math.max(...L)<=3);A.equal(L.reduce((a,b)=>a+b),n);
    A.equal(Math.max(...L),k.max);A.equal(Math.min(...L.filter(x=>x)),k.min);A.equal(L.filter(x=>!x).length+T-L.length,k.rehat)}});
test('4 minggu benar-benar 4 minggu: 8 hari tanpa hafalan baru, berselang',()=>{
  const L=ikut(J.rancang(S(),5,28,H,20));A.ok(L.length>=27);A.ok(!/0,0/.test(L.join()));A.deepEqual(J.kadar(20,28),{min:1,max:1,rehat:8,ketat:false,lebih:false,hari:7})});
test('kadar 1, 2 dan 3 minggu',()=>{const k=T=>{const x=J.kadar(20,T);return [x.min,x.max,x.rehat,x.ketat]};A.deepEqual([7,14,21].map(k),[[2,3,0,true],[1,2,0,false],[1,1,1,false]]);A.equal(J.kadar(23,7).lebih,true)});
test('tertinggal seminggu dalam 4 minggu: masih siap pada tarikh sasaran',()=>{const s=J.rancang(S(),5,28,H,20),L=ikut(s,99,i=>i>=5&&i<12);A.equal(s.plan,null);A.ok(L.length<=28)});
test('hari tanpa hafalan baru: tidak dikira tugas, dan tahu bila bersambung',()=>{
  const s=J.rancang(S(),5,28,H,20);let i=0;while(J.baru(s,D(i)).sasar){J.rekodBaru(s,s.plan.siap+J.baru(s,D(i)).sasar,D(i));i++}
  const b=J.baru(s,D(i));A.equal(b.rehat,true);A.equal(b.siap,true);A.equal(b.sambung,D(i+1));A.ok(J.baru(s,D(i+1)).sasar>0);A.ok(J.dapat(s,D(i)));
  J.rekodBaru(s,s.plan.siap+1,D(i));A.equal(J.baru(s,D(i)).buat,1)});
test('tukar tempoh: kemajuan kekal, rentak bermula semula, batal tidak mengembalikan tempoh lama',()=>{
  const s=J.rancang(S(),5,14,H,20);J.rekodBaru(s,10,H);J.rekodBaru(s,11,D(1));J.ubahTempoh(s,20,D(1));
  A.deepEqual([s.plan.siap,s.plan.asal,s.plan.tamat],[11,10,D(20)]);A.equal(J.baru(s,D(1)).sasar,1);A.equal(J.baru(s,D(1)).siap,true);
  A.equal(J.bersih(JSON.parse(JSON.stringify(s))).plan.asal,10);J.batal(s);A.deepEqual([s.plan.siap,s.plan.tamat],[10,D(20)]);
  let i=1;while(s.plan&&i<40){const b=J.baru(s,D(i));if(b.sasar)J.rekodBaru(s,s.plan.siap+b.sasar,D(i));i++}A.ok(i<=21)});
test('jadual lama tanpa medan asal masih sah',()=>{const s=J.rancang(S(),5,21,H,20);delete s.plan.asal;A.equal(J.baru(s,H).sasar,1);A.ok(J.bersih(JSON.parse(JSON.stringify(s))).plan)});
test('baru dapat: sebelum hari ini sahaja, dalam separuh semasa',()=>{
  const s=J.rancang(J.kosong(),5,21,H,20);J.rekodBaru(s,2,H);A.equal(J.dapat(s,H),null);A.deepEqual(J.dapat(s,D(1)),{juz:5,dari:1,ke:2,siap:false});
  J.rekodDapat(s,D(1));A.equal(J.rekodDapat(s,D(1)),null);J.rekodBaru(s,12,D(1));A.deepEqual(J.dapat(s,D(2)),{juz:5,dari:11,ke:12,siap:false})});
test('batal memulihkan keadaan asal',()=>{const s=J.rancang(S(),5,21,H,20),a=JSON.stringify(s);
  J.rekodUlang(s,1,AB,0,21,H);J.rekodBaru(s,20,H);J.rekodBebas(s,9,1,2,H);J.batal(s);J.batal(s);J.batal(s);A.equal(JSON.stringify(s),a);A.equal(J.batal(s),null)});
test('tukar hafalan membuang juzuk separuh siap dari giliran',()=>{const s=J.rancang(S(),5,21,H,20);J.rekodBaru(s,10,H);J.rancang(s,6,21,H,20);A.deepEqual(s.gilir,[1,2,3,4])});
test('import menolak data rosak dan mengekalkan yang betul',()=>{
  A.equal(J.bersih(null),null);A.equal(J.bersih({v:1}),null);
  const b=J.bersih({v:2,gilir:[3,3,99,'<b>'],baki:{3:['b','x']},akhir:{3:{d:'<b>',r:1}},log:[{jenis:'x'},{jenis:'bebas',juz:3,dari:5,ke:2,d:H}],plan:{juz:5}});
  A.deepEqual([b.gilir,b.baki,b.akhir,b.log,b.plan],[[3],{3:['b']},{},[],null]);
  const s=S();U(s,0,1,['a']);U(s,1);U(s,2,0);const c=J.bersih(JSON.parse(JSON.stringify(s)));for(const k of ['gilir','baki','semula','akhir'])A.deepEqual(c[k],s[k]);A.equal(c.log.length,3)});
test('pertukaran bulan dan tahun',()=>{A.equal(J.tambah('2026-12-31',1),'2027-01-01');A.equal(J.tambah('2028-02-28',1),'2028-02-29');A.equal(J.beza('2026-12-31','2027-01-30'),30)});
