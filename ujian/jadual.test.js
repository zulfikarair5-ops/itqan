// Jalankan: node --test ujian/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),J=require('../jadual.js');
const IS='2026-12-21',E=i=>J.tambah(IS,i);   // Isnin
const RC=(s,j,_T,_h,n)=>J.rancang(s,j,n,IS,1,10);
const H='2026-12-20',D=i=>J.tambah(H,i),S=(l=[1,2,3,4])=>J.mula(J.kosong(),l),AB=['a','b'];
// U: baca tugas juzuk hari ini hingga muka surat ke (asal: habis). Pulangkan juzuk hari itu.
const T=(s,i,k='hari')=>J.ulangan(s,D(i)).find(x=>x.k===k);
const U=(s,i,ke)=>{const u=T(s,i);J.rekodBaca(s,'hari',u.juz,ke||u.ke,D(i));return u.juz};
test('giliran sejuzuk sehari: 1, 2, 3, 4, 1',()=>{const s=S();A.deepEqual([0,1,2,3,4].map(i=>U(s,i)),[1,2,3,4,1])});
test('tugas siap selepas habis; hari sama tidak bergerak',()=>{const s=S();U(s,0);const u=T(s,0);A.deepEqual([u.juz,u.siap],[1,true]);A.equal(J.hariIni(s,H).tinggal,0);A.equal(T(s,0).juz,1);A.equal(T(s,1).juz,2)});
test('baca separuh jalan: baki dibawa esok, juzuk seterusnya tetap keluar',()=>{
  const s=S();U(s,0,12);const L=J.ulangan(s,D(1));A.deepEqual(L.map(x=>[x.k,x.juz,x.dari,x.ke]),[['baki',1,13,20],['hari',2,1,20]]);A.equal(J.hariIni(s,D(1)).tinggal,2);
  J.rekodBaca(s,'baki',1,15,D(1));A.deepEqual(J.ulangan(s,D(1))[0].dari,16);J.rekodBaca(s,'baki',1,20,D(1));A.deepEqual(J.ulangan(s,D(1)).map(x=>x.k),['hari'])});
test('baca sedikit demi sedikit pada hari sama',()=>{const s=S();U(s,0,5);A.equal(T(s,0).dari,6);U(s,0,9);A.equal(T(s,0).dari,10);A.equal(J.rekodBaca(s,'hari',1,8,H),null);U(s,0);A.equal(T(s,0).siap,true)});
test('tidak baca langsung: seluruh juzuk dibawa, tunggakan juzuk sama digabung',()=>{
  const s=S([1,2]);T(s,0);T(s,1);T(s,2);A.deepEqual(J.ulangan(s,D(2)).map(x=>[x.k,x.juz,x.dari,x.ke]),[['baki',1,1,20],['baki',2,1,20],['hari',1,1,20]]);
  T(s,3);A.deepEqual(s.tunggak,[{juz:1,dari:1,ke:20},{juz:2,dari:1,ke:20}])});
test('hari app tidak dibuka tidak dikira',()=>{const s=S();U(s,0);A.equal(T(s,10).juz,2);A.equal(J.ulangan(s,D(10)).length,1)});
test('30 juzuk = satu pusingan 30 hari',()=>{const s=S(Array.from({length:30},(_,i)=>i+1)),L=[];for(let i=0;i<60;i++)L.push(U(s,i));A.deepEqual(L.slice(0,30),L.slice(30));A.equal(new Set(L.slice(0,30)).size,30)});
test('senarai seterusnya',()=>{const s=S();A.deepEqual(J.seterusnya(s,H,5).map(x=>[x.juz,x.d]),[[2,D(1)],[3,D(2)],[4,D(3)],[1,D(4)]])});
test('statistik: jumlah muka surat diulang',()=>{const s=S();U(s,0,12);J.rekodBaca(s,'baki',1,20,D(1));U(s,1);J.rekodBebas(s,9,1,3,D(1));A.equal(J.jumlahMs(s,H,H),12);A.equal(J.jumlahMs(s,H,D(1)),43);A.equal(s.akhir[1].d,D(1));A.equal(s.akhir[9],undefined)});
test('rekod: juzuk cerah habis diulang dan hafalan baru dikira',()=>{const s=S();U(s,0,12);J.rekodBaca(s,'baki',1,20,D(1));U(s,1);U(s,2,3);
  A.deepEqual([J.kiraUlang(s,H,H),J.kiraUlang(s,H,D(2))],[0,2]);A.equal(J.bersih(JSON.parse(JSON.stringify(s))).log.filter(l=>l.habis).length,2);
  const t=J.rancang(S(),5,20,IS,1,10);J.rekodHafal(t,IS);J.rekodHafal(t,E(1));J.rekodHafal(t,E(2));A.equal(J.jumlahBaru(t,IS,E(6)),10)});
test('ramalan juzuk ulangan minggu ini',()=>{const s=S();U(s,0,5);A.deepEqual([J.ulangPada(s,H,H),J.ulangPada(s,H,D(1)),J.ulangPada(s,H,D(4)),J.ulangPada(s,D(1),H)],[[1],[2],[1],[1]])});
test('juzuk yang sedang dihafal: separuh pertama sahaja dalam ulangan',()=>{const s=J.mula(J.kosong(),[]);J.rancang(s,5,20,IS,11,10);A.deepEqual(s.gilir,[5]);A.deepEqual([T(s,1).juz,T(s,1).ke],[5,10])});
test('batal memulihkan keadaan asal',()=>{const s=RC(S(),5,21,H,20);J.ulangan(s,H);const a=JSON.stringify(s);
  J.rekodBaca(s,'hari',1,7,H);J.rekodBaru(s,20,H);J.rekodBebas(s,9,1,2,H);J.batal(s);J.batal(s);J.batal(s);A.equal(JSON.stringify(s),a);A.equal(J.batal(s),null)});
test('tukar hafalan membuang juzuk separuh siap dari giliran',()=>{const s=RC(S(),5,21,H,20);J.rekodBaru(s,10,H);RC(s,6,21,H,20);A.deepEqual(s.gilir,[1,2,3,4])});
test('import menolak data rosak dan mengekalkan yang betul',()=>{
  A.equal(J.bersih(null),null);A.equal(J.bersih({v:1}),null);
  const b=J.bersih({v:2,gilir:[3,3,99,'<b>'],baki:{3:['b','x']},akhir:{3:{d:'<b>',r:1}},log:[{jenis:'x'},{jenis:'bebas',juz:3,dari:5,ke:2,d:H}],plan:{juz:5}});
  A.deepEqual([b.gilir,b.akhir,b.log,b.plan,b.tunggak,b.ul],[[3],{},[],null,[],null]);
  const s=S();U(s,0,12);U(s,1);const c=J.bersih(JSON.parse(JSON.stringify(s)));for(const k of ['gilir','ul','tunggak','akhir'])A.deepEqual(c[k],s[k]);A.equal(c.log.length,2);
  const v2=J.bersih({v:2,sedia:true,gilir:[2,3,4,1],baki:{2:['b']},semula:{2:H},akhir:{1:{d:H,r:1}},log:[{jenis:'ulang',juz:1,dari:1,ke:20,sep:AB,r:1,d:H}]});A.deepEqual([v2.gilir,v2.akhir,v2.log.length],[[2,3,4,1],{1:{d:H}},1])});

/* ---- hafalan baru: templat mingguan ---- */
const julatH=(s,i)=>{const h=J.hafal(s,E(i));return h.rehat?'-':`${h.dari}-${h.ke}`};
test('pertukaran bulan dan tahun',()=>{A.equal(J.tambah('2026-12-31',1),'2027-01-01');A.equal(J.tambah('2028-02-28',1),'2028-02-29');A.equal(J.beza('2026-12-31','2027-01-30'),30)});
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
  A.equal(s.plan,null);A.equal(J.status(s,5),'dapat');A.deepEqual(J.porsi(s,5),AB)});
test('hari ini: tugas hafalan dan ulangan dikira, hari tanpa jadual tidak',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);A.equal(J.hariIni(s,E(0)).tinggal,2);J.rekodHafal(s,E(0));A.equal(J.hariIni(s,E(0)).tinggal,1);
  A.equal(J.hariIni(s,E(-2)).tinggal,0);A.equal(J.hafal(s,E(-2)).belum,true)});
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
  const s=J.bersih(o);A.deepEqual(s.plan,{juz:5,n:20,siap:3,ms:[1,2,3],minggu:[],ubah:{}});const h=J.hafal(s,IS);A.equal(h.perlu,true);A.equal(J.hariIni(s,IS).tinggal,2);
  J.susun(s,IS,4,10);A.equal(julatH(s,0),'4-8')});
test('import jadual mingguan: data rosak dibuang',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);J.ubahHari(s,E(1),[3,7]);J.ubahHari(s,E(2),[0,0]);
  const b=J.bersih(JSON.parse(JSON.stringify(s)));A.deepEqual(b.plan,s.plan);
  const o=JSON.parse(JSON.stringify(s));o.plan.minggu.push({m:E(2),a:1,p:10},{m:E(7),a:1,p:20});o.plan.ubah[E(3)]=[9,2];o.plan.ubah['x']=[1,2];
  A.deepEqual(J.bersih(o).plan,s.plan)});
test('isnin dan hari dalam minggu',()=>{A.equal(J.isnin('2026-12-27'),IS);A.equal(J.isnin(IS),IS);A.equal(J.hk('2026-12-26'),5);A.equal(J.hujung('2026-12-27'),true)});

test('langkau: hari ini tidak dikira tugas, esok jadi baki bersama juzuk seterusnya', () => {
  J.setN(() => 20);
  const s = J.mula(J.kosong(), [1, 2, 3]);
  const d = '2026-12-21';
  J.gulung(s, d); A.equal(s.ul.juz, 1);
  J.rekodBaca(s, 'hari', 1, 6, d);
  A.ok(J.langkau(s, d, true));
  A.equal(J.hariIni(s, d).tinggal, 0);
  A.deepEqual(J.ulangPada(s, d, J.tambah(d, 1)), [2]);
  A.deepEqual(J.ulangPada(s, d, J.tambah(d, 2)), [3]);
  // Tutup dan buka semula app: masih dilangkau, dan esok sama sahaja.
  const k = J.bersih(JSON.parse(JSON.stringify(s)));
  A.equal(J.ulangan(k, d)[0].langkau, true); A.equal(J.hariIni(k, d).tinggal, 0);
  for (const x of [s, k]) A.deepEqual(J.ulangan(x, J.tambah(d, 1)).map(y => [y.k, y.juz, y.dari, y.ke]), [['baki', 1, 7, 20], ['hari', 2, 1, 20]]);
});

test('batal langkau: kembali jadi baki seperti biasa', () => {
  J.setN(() => 20);
  const s = J.mula(J.kosong(), [1, 2]);
  const d = '2026-12-21';
  J.gulung(s, d); J.langkau(s, d, true); J.langkau(s, d, false);
  J.gulung(s, J.tambah(d, 1));
  A.equal(s.ul.juz, 2); A.deepEqual(s.tunggak.map(x => x.juz), [1]);
});
test('hafalan baru: rekod sebahagian, baki boleh direkod kemudian; hari esok kira muka surat baru sahaja',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);const h0=J.hafal(s,IS);A.deepEqual([h0.dari,h0.ke,h0.baca,h0.siap],[1,5,0,false]);
  J.rekodHafal(s,IS,undefined,3);let h=J.hafal(s,IS);A.deepEqual([h.baca,h.siap,s.plan.siap],[3,false,3]);A.equal(J.hariIni(s,IS).tinggal,2);
  A.equal(J.rekodHafal(s,IS,undefined,2),null);A.equal(J.jumlahBaru(s,IS,IS),3);
  // Selasa ulang 1-5: ms 4-5 masih baru
  J.rekodHafal(s,E(1));A.equal(J.jumlahBaru(s,IS,E(1)),5);A.equal(J.hafal(s,E(1)).siap,true);
  const k=J.bersih(JSON.parse(JSON.stringify(s)));A.equal(J.jumlahBaru(k,IS,E(1)),5);
  J.batal(s);A.equal(J.hafal(s,E(1)).siap,false);A.equal(s.plan.siap,3)});
test('rekod: bilangan ulangan setiap juzuk cerah',()=>{const s=S([1,2,3]);U(s,0);U(s,1);U(s,2,5);U(s,3);J.rekodBaca(s,'baki',3,20,D(4));
  A.deepEqual(J.ulangJuz(s,H,D(4)),{1:2,2:1,3:1});A.deepEqual(J.ulangJuz(s,H,D(1)),{1:1,2:1});A.deepEqual(J.ulangJuz(s,D(9),D(9)),{})});
test('sasaran timeline juzuk malap: 2 minggu dan 4 minggu',()=>{
  const a=J.rancang(S(),5,20,IS,1,10);A.deepEqual([J.sasaran(a,E(-1)),J.sasaran(a,IS),E(1),J.sasaran(a,E(2)),J.sasaran(a,E(6)),J.sasaran(a,E(7)),J.sasaran(a,E(13))].filter(x=>typeof x!=='string'),[0,5,10,10,15,20]);
  const b=J.rancang(S(),5,20,IS,1,5);A.deepEqual([J.sasaran(b,IS),J.sasaran(b,E(4)),J.sasaran(b,E(6)),J.sasaran(b,E(7)),J.sasaran(b,E(30))],[1,5,5,6,20]);
  J.ubahHari(b,E(1),[2,4]);A.equal(J.sasaran(b,E(1)),4);A.equal(J.sasaran(S(),IS),null)});
test('hari berturut-turut: kiraan, hari ini belum rekod, langkau tanpa bacaan memutuskan, langkau selepas baca sikit tidak',()=>{
  const s=S();U(s,0);U(s,1);U(s,2);
  A.deepEqual(J.berturut(s,D(2)),{kini:3,terpanjang:3,hariIni:true});
  A.deepEqual(J.berturut(s,D(3)),{kini:3,terpanjang:3,hariIni:false});   // hari ini belum direkod: belum putus
  A.equal(J.berturut(s,D(4)).kini,0);                                    // semalam tiada rekod: putus
  J.ulangan(s,D(3));A.equal(J.langkau(s,D(3),true),true);U(s,4);
  A.deepEqual([J.berturut(s,D(4)).kini,J.berturut(s,D(4)).terpanjang],[1,3]);
  const r=S();U(r,0);U(r,1,3);J.langkau(r,D(1),true);U(r,2);A.equal(J.berturut(r,D(2)).kini,3)});
test('batal langkau pada hari sama memadam tarikh langkau',()=>{
  const s=S();U(s,0);J.ulangan(s,D(1));J.langkau(s,D(1),true);A.deepEqual([s.lk,J.berturut(s,D(1)).kini],[[D(1)],1]);
  J.langkau(s,D(1),false);A.deepEqual(s.lk,[]);A.deepEqual(J.berturut(s,D(1)),{kini:1,terpanjang:1,hariIni:false})});
test('jejak hari dan import tarikh langkau',()=>{
  const s=S();U(s,0);J.ulangan(s,D(1));J.langkau(s,D(1),true);
  A.deepEqual(J.jejak(s,D(2),4).map(x=>x.v),['','ada','','']);
  const b=J.bersih(JSON.parse(JSON.stringify({...s,lk:[D(1),'rosak',D(1)]})));A.deepEqual(b.lk,[D(1)]);A.equal(J.berturut(b,D(2)).kini,0)});
test('rancangan khusus: rekod sebahagian, giliran tidak berubah, batal dan import',()=>{
  const s=S([1,2,3]);J.ulangan(s,D(0));const g=s.gilir.slice();
  const e=J.khasBaru(s,{d:D(0),juz:3,dari:1,ke:10});J.khasBaru(s,{d:D(2),juz:1,dari:5,ke:6});
  A.equal(J.hariIni(s,D(0)).khas.length,1);A.equal(J.hariIni(s,D(0)).tinggal,2);
  A.equal(J.rekodKhas(s,e.id,0,D(0)),null);J.rekodKhas(s,e.id,4,D(0));
  let k=J.khasPada(s,D(0))[0];A.deepEqual([k.baca,k.siap],[4,false]);
  A.equal(J.rekodKhas(s,e.id,3,D(0)),null);J.rekodKhas(s,e.id,10,D(0));k=J.khasPada(s,D(0))[0];A.equal(k.siap,true);
  A.deepEqual(s.gilir,g);A.equal(J.hariIni(s,D(0)).tinggal,1);A.equal(J.jumlahMs(s,D(0),D(0)),10);
  const b=J.bersih(JSON.parse(JSON.stringify({...s,rc:s.rc.concat({id:'x',d:'rosak',juz:1,dari:1,ke:2})})));
  A.equal(b.rc.length,2);A.equal(J.khasPada(b,D(0))[0].siap,true);
  J.batal(s);A.equal(J.khasPada(s,D(0))[0].baca,4);
  A.deepEqual(J.khasSemua(s,D(1)).map(x=>x.juz),[1]);
  J.khasUbah(s,e.id,{d:D(1),juz:2,dari:1,ke:3});A.equal(J.khasPada(s,D(1))[0].juz,2);
  J.khasBuang(s,e.id);A.equal(J.khasSemua(s).length,1)});
test('rekod bacaan lain bertarikh semalam: streak bersambung, akhir tidak diundur',()=>{
  const s=S();J.rekodBebas(s,2,1,3,D(-2));A.equal(J.berturut(s,H).kini,0);
  J.rekodBebas(s,1,1,5,D(2));J.rekodBebas(s,1,1,5,D(1));A.equal(s.akhir[1].d,D(2));
  J.rekodBebas(s,2,1,3,D(-1));A.equal(J.berturut(s,H).kini,2);A.equal(J.jumlahMs(s,D(-1),D(-1)),3);
  A.equal(J.batal(s).d,D(-1));A.equal(J.berturut(s,H).kini,0)});
test('bacaan lain semalam yang menyambung baki: baki ditutup, juzuk habis diulang semalam, giliran tak berubah',()=>{
  const s=S([1,2,3]);U(s,0,15);                       // semalam (H) juzuk 1 hanya ms 1–15
  const T1=D(1);A.deepEqual(J.ulangan(s,T1).map(x=>[x.k,x.juz,x.dari,x.ke]),[['baki',1,16,20],['hari',2,1,20]]);
  const e=J.rekodBebas(s,1,16,20,H,undefined,T1);
  A.equal(e.jenis,'ulang');A.equal(e.habis,true);A.equal(e.d,H);
  A.deepEqual(J.ulangan(s,T1).map(x=>[x.k,x.juz]),[['hari',2]]);A.equal(J.kiraUlang(s,H,H),1);A.equal(J.jumlahMs(s,H,H),20);
  J.batal(s);A.deepEqual(J.ulangan(s,T1).map(x=>[x.k,x.juz,x.dari]),[['baki',1,16],['hari',2,1]]);
  // Separuh baki: dipendekkan sahaja.
  J.rekodBebas(s,1,16,18,H,undefined,T1);A.deepEqual(J.ulangan(s,T1)[0],{k:'baki',juz:1,dari:19,ke:20,siap:false});
  // Tidak bertindih (mula selepas baki bermula) atau juzuk lain: kekal bacaan bebas.
  A.equal(J.rekodBebas(s,1,20,20,H,undefined,T1).jenis,'bebas');A.equal(J.rekodBebas(s,3,1,5,H,undefined,T1).jenis,'bebas');
  // Hari ini, menyambung tugas hari ini.
  const f=J.rekodBebas(s,2,1,20,T1);A.equal(f.jenis,'ulang');A.equal(J.ulangan(s,T1).find(x=>x.k==='hari').siap,true)});

/* ---- v32 ---- */
test('hafalan: hanya muka surat yang direkod dikira dihafal (2 minggu, tertinggal ms 1-5)',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);const r=J.rekodHafal(s,E(2));A.deepEqual([r.e.dari,r.e.ke,s.plan.siap,s.plan.ms],[6,10,5,[6,7,8,9,10]]);
  A.equal(s.gilir.includes(5),false);A.equal(J.jumlahBaru(s,IS,E(6)),5);A.equal(J.sasaran(s,E(2)),10);
  // Jadual tidak berubah: Jumaat gabung 1-10, dan ms 1-5 baru dikira apabila direkod.
  A.equal(julatH(s,4),'1-10');const f=J.rekodHafal(s,E(4));A.equal(f.e.nb,5);A.equal(f.separuh,true);A.equal(s.plan.siap,10);A.equal(J.jumlahBaru(s,IS,E(6)),10);A.ok(s.gilir.includes(5));
  const k=J.bersih(JSON.parse(JSON.stringify(s)));A.deepEqual(k.plan,s.plan);A.equal(J.jumlahBaru(k,IS,E(6)),10);
  J.batal(s);A.deepEqual(s.plan.ms,[6,7,8,9,10])});
test('hafalan: 4 minggu, ms 2 tertinggal lalu diulang hujung minggu',()=>{
  const s=J.rancang(S(),5,20,IS,1,5);J.rekodHafal(s,IS);J.rekodHafal(s,E(2));A.deepEqual(s.plan.ms,[1,3]);
  J.rekodHafal(s,E(5));A.deepEqual(s.plan.ms,[1,2,3,4,5])});
test('hafalan: juzuk tidak tamat selagi ada muka surat tertinggal; selepas jadual habis ia jadi tugas hari ini',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);J.rekodHafal(s,E(2));J.rekodHafal(s,E(7));const r=J.rekodHafal(s,E(9));A.equal(r.tamat,false);A.equal(s.plan.siap,15);
  A.equal(J.hafal(s,E(14)).rehat,true);const h=J.hariIni(s,E(14)).baru;A.deepEqual([h.dari,h.ke,h.jenis],[1,5,'tinggal']);
  J.rekodHafal(s,E(14),undefined,3);A.deepEqual(J.belumMs(s.plan),[4,5]);
  A.equal(J.rekodHafal(s,E(14)).tamat,true);A.equal(s.plan,null);A.equal(J.status(s,5),'dapat')});
test('susun semula tidak menanda muka surat tertinggal sebagai dihafal',()=>{
  const s=J.rancang(S(),5,20,IS,1,10);J.rekodHafal(s,E(2));J.susun(s,E(7),11,10);A.deepEqual(s.plan.ms,[6,7,8,9,10]);
  J.susun(s,E(7),14,10,false);A.equal(s.plan.siap,5);J.susun(s,E(7),13,10);A.deepEqual(s.plan.ms,[6,7,8,9,10,11,12])});
test('juzuk sama sebagai baki dan tugas hari ini: rekod penuh menutup kedua-duanya',()=>{
  const mk=()=>{const s=S();for(let i=0;i<5;i++)J.gulung(s,D(i));return s};
  const j1=s=>J.ulangan(s,D(4)).filter(x=>x.juz===1).map(x=>[x.k,x.dari,x.ke,x.siap]);
  let s=mk();A.deepEqual(j1(s),[['baki',1,20,false],['hari',1,20,false]]);J.rekodBaca(s,'hari',1,20,D(4));A.deepEqual(j1(s).map(x=>[x[0],x[3]]),[['hari',true]]);
  A.deepEqual(J.ulangan(s,D(4)).filter(x=>x.k==='baki').map(x=>x.juz),[2,3,4]);J.batal(s);A.equal(j1(s).length,2);
  s=mk();J.rekodBaca(s,'baki',1,20,D(4));A.deepEqual(j1(s).map(x=>[x[0],x[3]]),[['hari',true]]);A.deepEqual(J.ulangJuz(s,D(4),D(4)),{1:1});
  s=mk();J.rekodBaca(s,'hari',1,12,D(4));A.deepEqual(j1(s),[['baki',13,20,false],['hari',13,20,false]]);
  s=mk();J.rekodBebas(s,1,1,20,D(4));A.deepEqual(j1(s).map(x=>[x[0],x[3]]),[['hari',true]])});

/* ---- susun semula baki ---- */
const BK=(s,d)=>J.ulangan(s,d).filter(x=>x.k==='baki').map(x=>[x.juz,x.dari,x.ke]);
const timbun=()=>{const s=S([1,2,3,4,5,6]);for(let i=0;i<4;i++)J.gulung(s,D(i));return s};   // hari D(3): baki juzuk 1, 2, 3
test('agih baki: 10 ms sehari, paling lama dahulu, juzuk harian tidak berubah, tamat sendiri',()=>{
  const s=timbun();A.equal(J.jumBaki(s),60);A.equal(BK(s,D(3)).length,3);
  A.ok(J.agihBaki(s,10,D(3)));A.deepEqual(BK(s,D(3)),[[1,1,10]]);A.equal(T(s,3).juz,4);
  // Rekod sebahagian, kemudian habis: tiada tugas baki tambahan hari itu.
  J.rekodBaca(s,'baki',1,4,D(3));A.deepEqual(BK(s,D(3)),[[1,5,10]]);J.rekodBaca(s,'baki',1,10,D(3));A.deepEqual(BK(s,D(3)),[]);
  U(s,3);A.equal(J.hariIni(s,D(3)).tinggal,0);A.equal(J.jumBaki(s),50);
  for(let i=4;i<9;i++){const L=BK(s,D(i));A.equal(L.reduce((t,x)=>t+x[2]-x[1]+1,0),10);L.forEach(x=>J.rekodBaca(s,'baki',x[0],x[2],D(i)));U(s,i)}
  J.gulung(s,D(9));A.deepEqual([s.tunggak,s.agih],[[],null]);A.equal(J.ulangJuz(s,D(3),D(9))[1],2)});   // baki + giliran juzuk 1
test('agih baki: kuota merentas juzuk, hari terlepas tidak menambah kuota, baki baru masuk agihan',()=>{
  const s=timbun();J.rekodBaca(s,'baki',1,17,D(3));J.agihBaki(s,7,D(3));A.deepEqual(BK(s,D(3)),[[1,18,20],[2,1,4]]);
  A.deepEqual(BK(s,D(4)),[[1,18,20],[2,1,4]]);A.equal(J.jumBaki(s),63);
  J.agihBaki(s,0,D(4));A.equal(BK(s,D(4)).length,4)});
test('agih baki: batal rekod terakhir memulihkan baki dan agihan; simpanan kekal',()=>{
  const s=S([1,2,3]);J.gulung(s,H);J.gulung(s,D(1));J.agihBaki(s,20,D(1));J.rekodBaca(s,'baki',1,20,D(1));J.gulung(s,D(1));A.equal(s.agih,null);
  J.batal(s);A.deepEqual(BK(s,D(1)),[[1,1,20]]);A.equal(s.agih.n,20);
  const k=J.bersih(JSON.parse(JSON.stringify(s)));A.deepEqual(k.agih,s.agih);A.equal(J.bersih({...s,agih:{n:'<b>',d:'x',L:3}}).agih,null)});
test('gugurkan baki: baki kosong, giliran kekal',()=>{
  const s=timbun(),g=s.gilir.slice();A.ok(J.gugurBaki(s,D(3)));A.deepEqual(BK(s,D(3)),[]);A.deepEqual(s.gilir,g);A.equal(T(s,3).juz,4);A.equal(J.gugurBaki(s,D(3)),false)});

// Tanya bacaan semalam. TS: soalan pada hari ke-i, [juz, dari, ke] atau null.
const TS=(s,i)=>{const q=J.tanyaSemalam(s,D(i));return q&&[q.juz,q.dari,q.ke]},BR=(s,i)=>J.berturut(s,D(i)).kini;
test('tanya semalam: dah habis menutup baki dan menyambung streak; batal memulihkan soalan',()=>{
  const s=S();U(s,0);T(s,1);A.deepEqual(TS(s,2),[2,1,20]);A.equal(BR(s,2),0);
  const e=J.jawabSemalam(s,20,D(2));A.deepEqual([e.d,e.jenis,e.habis],[D(1),'ulang',true]);
  A.deepEqual(s.tunggak,[]);A.equal(T(s,2).juz,3);A.equal(BR(s,2),2);A.equal(TS(s,2),null);
  J.batal(s);A.deepEqual(s.tunggak,[{juz:2,dari:1,ke:20}]);A.deepEqual(TS(s,2),[2,1,20])});
test('tanya semalam: sebahagian memendekkan baki; tak baca mengekalkannya dan tidak ditanya lagi',()=>{
  const s=S();T(s,0);A.ok(TS(s,1));J.jawabSemalam(s,8,D(1));A.deepEqual(s.tunggak,[{juz:1,dari:9,ke:20}]);A.equal(BR(s,1),1);A.equal(TS(s,1),null);
  const k=S();T(k,0);TS(k,1);J.jawabSemalam(k,0,D(1));A.deepEqual(k.tunggak,[{juz:1,dari:1,ke:20}]);A.equal(k.log.length,0);
  A.equal(TS(k,1),null);A.equal(TS(J.bersih(JSON.parse(JSON.stringify(k))),1),null);A.deepEqual(TS(k,2),[2,1,20])});
test('tanya semalam: app tidak dibuka semalam, giliran maju hanya jika sudah dibaca',()=>{
  const mk=()=>{const s=S();U(s,0);return s};
  let s=mk();A.deepEqual(TS(s,2),[2,1,20]);J.jawabSemalam(s,20,D(2));A.equal(T(s,2).juz,3);A.deepEqual(s.tunggak,[]);A.equal(BR(s,2),2);A.equal(T(s,3).juz,4);
  J.batal(s);
  s=mk();TS(s,2);J.jawabSemalam(s,5,D(2));A.equal(T(s,2).juz,3);A.deepEqual(s.tunggak,[{juz:2,dari:6,ke:20}]);
  J.batal(s);A.equal(T(s,2).juz,2);A.deepEqual(s.tunggak,[]);A.deepEqual(TS(s,2),[2,1,20]);
  s=mk();TS(s,2);J.jawabSemalam(s,0,D(2));A.equal(T(s,2).juz,2);A.deepEqual(s.tunggak,[]);A.equal(BR(s,2),0);
  // Tugas hari ini sudah mula direkod: juzuk itu bacaan hari ini, jadi tidak ditanya.
  s=mk();U(s,2,5);A.equal(TS(s,2),null)});
test('tanya semalam: tidak ditanya jika ada rekod, dilangkau, baru mula, atau baki digugurkan',()=>{
  let s=S();A.equal(TS(s,0),null);U(s,0,3);A.equal(TS(s,1),null);
  s=S();T(s,0);J.langkau(s,H,true);A.equal(TS(s,1),null);
  s=S();T(s,0);T(s,1);J.rekodBebas(s,9,1,3,H,undefined,D(1));A.equal(TS(s,1),null);
  s=S();T(s,0);T(s,1);J.gugurBaki(s,D(1));A.equal(TS(s,1),null)});
test('tanya semalam: satu juzuk sahaja dalam giliran',()=>{
  const s=S([5]);T(s,0);TS(s,1);J.jawabSemalam(s,20,D(1));A.deepEqual(s.tunggak,[]);A.deepEqual([T(s,1).juz,T(s,1).dari],[5,1])});
test('tanya semalam: simpanan kekal, import rosak ditolak',()=>{
  const s=S();T(s,0);TS(s,1);A.deepEqual(J.bersih(JSON.parse(JSON.stringify(s))).tanya,s.tanya);
  A.equal(J.bersih({...s,tanya:{d:'x',juz:'<b>',dari:1,ke:3}}).tanya,null)});

test('tanya semalam: juzuk semalam ikut tarikh yang ditetapkan (tt), app tidak dibuka semalam',()=>{
  const mk=(tt,l)=>{const s=S(l);U(s,0);s.tt=tt;return s};   // giliran selepas hari 0: 2,3,4,1
  // Semalam ditetapkan Juzuk 4: ditanya Juzuk 4; dibaca = hari ini kembali ke turutan.
  let s=mk({[D(1)]:4});A.deepEqual(TS(s,2),[4,1,20]);A.equal(T(s,2).juz,4);J.jawabSemalam(s,20,D(2));A.equal(T(s,2).juz,2);A.deepEqual(s.gilir,[3,1,4,2]);A.equal(BR(s,2),2);
  J.batal(s);A.equal(T(s,2).juz,4);A.deepEqual(TS(s,2),[4,1,20]);
  // Hari ini ditetapkan Juzuk 4: ditanya Juzuk 2; tugas hari ini kekal, Juzuk 2 ke belakang, bakinya dibawa.
  s=mk({[D(2)]:4});A.deepEqual(TS(s,2),[2,1,20]);J.jawabSemalam(s,5,D(2));A.equal(T(s,2).juz,4);A.deepEqual(s.gilir,[3,1,2,4]);A.deepEqual(s.tunggak,[{juz:2,dari:6,ke:20}]);
  J.batal(s);A.deepEqual(s.gilir,[2,3,1,4]);
  s=mk({[D(2)]:4});TS(s,2);J.jawabSemalam(s,0,D(2));A.equal(T(s,2).juz,4);A.equal(T(s,3).juz,2);
  // Semalam dan hari ini ditetapkan berlainan; semalam dan hari ini juzuk yang sama.
  s=mk({[D(1)]:3,[D(2)]:4});A.deepEqual(TS(s,2),[3,1,20]);J.jawabSemalam(s,20,D(2));A.equal(T(s,2).juz,4);A.equal(T(s,3).juz,2);
  s=mk({[D(1)]:4,[D(2)]:4});A.ok(TS(s,2));J.jawabSemalam(s,20,D(2));A.equal(T(s,2).juz,4);A.equal(T(s,2).siap,false);
  // Juzuk yang ditetapkan pada tarikh akan datang tidak ditanya sebagai juzuk semalam.
  s=mk({[D(5)]:2});A.deepEqual(TS(s,2),[3,1,20])});
test('tanya semalam: hari tanpa juzuk giliran tidak ditanya; hari selepasnya yang terlepas ditanya',()=>{
  const k=d=>({d,juz:1,dari:1,ke:3});
  let s=S();U(s,0);J.khasBaru(s,k(D(1)));s.tt={[D(1)]:0};A.equal(TS(s,2),null);          // tidak dibuka
  s=S();U(s,0);J.khasBaru(s,k(D(1)));s.tt={[D(1)]:0};J.gulung(s,D(1));A.equal(s.tanpa,D(1));A.equal(TS(s,2),null);   // dibuka
  s=S();U(s,0);J.khasBaru(s,k(D(1)));s.tt={[D(1)]:0};J.gulung(s,D(1));A.deepEqual(TS(s,3),[2,1,20]);
  J.jawabSemalam(s,20,D(3));A.equal(T(s,3).juz,3);J.batal(s);A.deepEqual(TS(s,3),[2,1,20]);
  // Hari ini tanpa juzuk giliran: kekal begitu selepas dijawab.
  s=S();U(s,0);J.khasBaru(s,k(D(2)));s.tt={[D(2)]:0};A.deepEqual(TS(s,2),[2,1,20]);J.jawabSemalam(s,20,D(2));A.equal(T(s,2),undefined);A.equal(T(s,3).juz,3)});
test('tanya semalam: jadual dianjak melalui gunaAI',()=>{
  const s=S();U(s,0);const r=J.semakAI(s,{giliran:[{tarikh:D(1),juz:4}]},H);A.ok(!r.kosong);J.gunaAI(s,r,H);
  A.deepEqual(TS(s,2),[4,1,20]);J.jawabSemalam(s,20,D(2));A.equal(T(s,2).juz,2);
  const k=S();U(k,0);J.gunaAI(k,J.semakAI(k,{giliran:[{tarikh:D(1),juz:4}]},H),H);J.gulung(k,D(1));A.deepEqual(TS(k,2),[4,1,20]);J.jawabSemalam(k,20,D(2));A.deepEqual(k.tunggak,[])});
