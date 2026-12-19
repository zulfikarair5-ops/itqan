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
