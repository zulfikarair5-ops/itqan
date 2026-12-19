// Jalankan: node --test ujian/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),J=require('../jadual.js');
const IS='2026-12-21',E=i=>J.tambah(IS,i);   // Isnin
const RC=(s,j,_T,_h,n)=>J.rancang(s,j,n,IS,1,10);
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
test('batal memulihkan keadaan asal',()=>{const s=RC(S(),5,21,H,20),a=JSON.stringify(s);
  J.rekodUlang(s,1,AB,0,21,H);J.rekodBaru(s,20,H);J.rekodBebas(s,9,1,2,H);J.batal(s);J.batal(s);J.batal(s);A.equal(JSON.stringify(s),a);A.equal(J.batal(s),null)});
test('tukar hafalan membuang juzuk separuh siap dari giliran',()=>{const s=RC(S(),5,21,H,20);J.rekodBaru(s,10,H);RC(s,6,21,H,20);A.deepEqual(s.gilir,[1,2,3,4])});
test('import menolak data rosak dan mengekalkan yang betul',()=>{
  A.equal(J.bersih(null),null);A.equal(J.bersih({v:1}),null);
  const b=J.bersih({v:2,gilir:[3,3,99,'<b>'],baki:{3:['b','x']},akhir:{3:{d:'<b>',r:1}},log:[{jenis:'x'},{jenis:'bebas',juz:3,dari:5,ke:2,d:H}],plan:{juz:5}});
  A.deepEqual([b.gilir,b.baki,b.akhir,b.log,b.plan],[[3],{3:['b']},{},[],null]);
  const s=S();U(s,0,1,['a']);U(s,1);U(s,2,0);const c=J.bersih(JSON.parse(JSON.stringify(s)));for(const k of ['gilir','baki','semula','akhir'])A.deepEqual(c[k],s[k]);A.equal(c.log.length,3)});
test('pertukaran bulan dan tahun',()=>{A.equal(J.tambah('2026-12-31',1),'2027-01-01');A.equal(J.tambah('2028-02-28',1),'2028-02-29');A.equal(J.beza('2026-12-31','2027-01-30'),30)});

/* ---- hafalan baru: templat mingguan ---- */
const julatH=(s,i)=>{const h=J.hafal(s,E(i));return h.rehat?'-':`${h.dari}-${h.ke}`};
test('Juzuk 5, 10 muka surat seminggu: sama dengan jadual pengguna',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);
  A.deepEqual(Array.from({length:14},(_,i)=>julatH(s,i)),['1-5','1-5','6-10','6-10','1-10','1-10','1-10','11-15','11-15','16-20','16-20','11-20','1-10','11-20']);
  A.deepEqual([0,1,2,3,4,5].map(i=>{const h=J.hafal(s,E(i));return [h.jenis,h.k]}),[['baru',1],['ulang',2],['baru',1],['ulang',2],['gabung',0],['hujung',0]]);
  A.equal(J.anggarSiap(s.plan),E(11));A.equal(J.hafal(s,E(14)).rehat,true)});
test('4 minggu (5 ms seminggu): satu muka surat sehari, hujung minggu ulang semua yang sudah dihafal',()=>{
  const a=J.rancang(S(),5,20,IS,1,5),W=k=>Array.from({length:7},(_,i)=>julatH(a,i+7*k));
  A.deepEqual([W(0),W(1),W(2),W(3)],[['1-1','2-2','3-3','4-4','5-5','1-5','1-5'],['6-6','7-7','8-8','9-9','10-10','1-10','1-10'],['11-11','12-12','13-13','14-14','15-15','1-15','1-15'],['16-16','17-17','18-18','19-19','20-20','1-20','1-20']]);
  A.equal(J.hafal(a,IS).jenis,'satu');A.equal(J.anggarSiap(a.plan),E(25));A.equal(J.hafal(a,E(28)).rehat,true)});
test('juzuk 21 muka surat: minggu akhir satu muka surat sahaja',()=>{
  const s=J.rancang(S(),5,21,IS,1,10);A.deepEqual(Array.from({length:7},(_,i)=>julatH(s,i+14)),['21-21','21-21','21-21','21-21','21-21','1-10','11-21'])});
test('tanda siap: blok baru masuk hafalan, separuh masuk giliran, juzuk tamat',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);
  for(let i=0;i<14;i++){const h=J.hafal(s,E(i));if(!h||h.rehat)continue;const r=J.rekodHafal(s,E(i));A.ok(r,E(i));if(s.plan){A.equal(J.hafal(s,E(i)).siap,true);A.equal(J.rekodHafal(s,E(i)),null)}
    if(i===0)A.deepEqual([r.e.jenis,r.e.dari,r.e.ke,s.plan.siap],['baru',1,5,5]);
    if(i===1)A.deepEqual([r.e.jenis,s.plan.siap],['dapat',5]);
    if(i===2){A.equal(r.separuh,true);A.deepEqual(s.gilir,[1,2,3,4,5])}
    if(i===9){A.equal(r.tamat,true);break}}
  A.equal(s.plan,null);A.equal(J.status(s,5),'dapat');A.deepEqual(J.perlu(s,5),AB)});
test('hari ini: tugas hafalan dan ulangan dikira, hari tanpa jadual tidak',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);A.equal(J.hariIni(s,E(0)).tinggal,2);J.rekodHafal(s,E(0));A.equal(J.hariIni(s,E(0)).tinggal,1);
  A.equal(J.hariIni(s,E(-2)).tinggal,1);A.equal(J.hafal(s,E(-2)).belum,true)});
test('ubah hari: tukar muka surat, tiada hafalan, kembali ikut templat',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);J.ubahHari(s,E(1),[3,7]);A.deepEqual([julatH(s,1),J.hafal(s,E(1)).jenis],['3-7','ubah']);
  J.ubahHari(s,E(2),[0,0]);A.equal(julatH(s,2),'-');A.equal(J.hariIni(s,E(2)).baru,null);J.ubahHari(s,E(2),null);A.equal(julatH(s,2),'6-10')});
test('susun semula minggu depan: 5 muka surat dari ms 11, minggu lama kekal',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);J.ubahHari(s,E(9),[1,2]);J.susun(s,E(8),11,5);
  A.deepEqual(Array.from({length:7},(_,i)=>julatH(s,i)),['1-5','1-5','6-10','6-10','1-10','1-10','1-10']);
  A.deepEqual(Array.from({length:7},(_,i)=>julatH(s,i+7)),['11-11','12-12','13-13','14-14','15-15','1-15','1-15']);
  A.equal(s.plan.siap,10);A.deepEqual(s.gilir,[1,2,3,4,5])});
test('mula di tengah juzuk: muka surat sebelumnya dianggap sudah dihafal',()=>{
  const s=J.rancang(S(),5,20,IS,11,10);A.equal(s.plan.siap,10);A.deepEqual(s.gilir,[1,2,3,4,5]);A.equal(julatH(s,0),'11-15');A.equal(julatH(s,5),'1-10')});
test('jadual lama tanpa templat: minta disusun semula, kemajuan kekal',()=>{
  const o={v:2,sedia:true,gilir:[1,2,3,4],plan:{juz:5,mula:'2026-12-19',tamat:'2027-01-08',siap:3,n:20,hu:true},log:[]};
  const s=J.bersih(o);A.deepEqual(s.plan,{juz:5,n:20,siap:3,minggu:[],ubah:{}});const h=J.hafal(s,IS);A.equal(h.perlu,true);A.equal(J.hariIni(s,IS).tinggal,2);
  J.susun(s,IS,4,10);A.equal(julatH(s,0),'4-8')});
test('import jadual mingguan: data rosak dibuang',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);J.ubahHari(s,E(1),[3,7]);J.ubahHari(s,E(2),[0,0]);
  const b=J.bersih(JSON.parse(JSON.stringify(s)));A.deepEqual(b.plan,s.plan);
  const o=JSON.parse(JSON.stringify(s));o.plan.minggu.push({m:E(2),a:1,p:10},{m:E(7),a:1,p:20});o.plan.ubah[E(3)]=[9,2];o.plan.ubah['x']=[1,2];
  A.deepEqual(J.bersih(o).plan,s.plan)});
test('isnin dan hari dalam minggu',()=>{A.equal(J.isnin('2026-12-27'),IS);A.equal(J.isnin(IS),IS);A.equal(J.hk('2026-12-26'),5);A.equal(J.hujung('2026-12-27'),true)});
