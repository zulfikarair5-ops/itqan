// Penyusun jadual AI: tapisan cadangan, pemasangan, teks untuk Claude dan bacaan jawapannya.
const test=require('node:test'),A=require('node:assert/strict'),J=require('../jadual.js'),AI=require('../ai.js');
const H='2026-12-23',D=n=>J.tambah(H,n); // Rabu
J.setN(()=>20);
const S=()=>J.mula(J.kosong(),[1,2,3]);
// Contoh pengguna: juzuk 20 seminggu bermula Rabu, Sabtu/Ahad ulang, tebuk setiap tiga hari.
const CTH={jawapan:'ok',hafalan:{juz:20,sudah:0,hari:[[0,1,4],[1,5,8],[2,9,12],[3,1,6],[4,7,12],[5,13,16],[6,17,20]].map(([n,dari,ke])=>({tarikh:D(n),dari,ke}))},ulangan:[],tebuk:[{tarikh:D(2),juz:20,bil:5},{tarikh:D(5),juz:20,bil:5}]};

test('cadangan seminggu: dipasang ikut hari, hujung minggu ulang, juzuk cerah kekal bergilir',()=>{
  const s=S(),r=J.semakAI(s,CTH,H);A.deepEqual(r.amaran,[]);A.equal(s.plan,null,'semakan tidak mengubah apa-apa');J.gunaAI(s,r,H);
  A.deepEqual([0,1,2,3,4,5,6].map(n=>{const h=J.hafal(s,D(n));return h.dari+'-'+h.ke}),['1-4','5-8','9-12','1-6','7-12','13-16','17-20']);
  A.deepEqual([2,3,4,5].map(n=>J.hafal(s,D(n)).jenis),['ai','semula','semula','ai']);
  A.equal(J.anggarSiap(s.plan),D(6));A.deepEqual([J.sasaran(s,H),J.sasaran(s,D(4)),J.sasaran(s,D(9))],[4,12,20]);
  A.equal(J.hafal(s,D(-1)).rehat,true);A.deepEqual(s.gilir.slice().sort(),[1,2,3]);
  const k=J.bersih(JSON.parse(JSON.stringify(s)));A.deepEqual(k.plan,s.plan);A.deepEqual(k.tb,s.tb)});
test('selepas jadual AI habis: muka surat yang tertinggal jadi tugas; susun manual mengambil alih',()=>{
  const s=S();J.gunaAI(s,J.semakAI(s,CTH,H),H);J.rekodHafal(s,H);
  const h=J.hafal(s,D(10),true);A.deepEqual([h.jenis,h.dari,h.ke],['tinggal',5,20]);A.equal(J.hafal(s,D(10)).rehat,true);
  J.susun(s,D(12),5,10,false);A.equal(s.plan.ai,undefined);A.equal(J.hafal(s,D(12)).dari,5)});
test('juzuk malap sama: kemajuan kekal; juzuk lain atau cerah: ada amaran',()=>{
  let s=S();J.rancang(s,20,20,'2026-12-21',1,10);J.rekodHafal(s,H,undefined,8);A.deepEqual(s.plan.ms,[6,7,8]);
  let r=J.semakAI(s,CTH,H);A.deepEqual(r.amaran,[['tukar',20]]);J.gunaAI(s,r,H);A.deepEqual(s.plan.ms,[6,7,8]);
  s=S();J.rancang(s,5,20,'2026-12-21',1,10);A.deepEqual(J.semakAI(s,CTH,H).amaran,[['ganti',5,0]]);
  s=J.mula(J.kosong(),[1,20]);A.deepEqual(J.semakAI(s,CTH,H).amaran,[['cerah',20]])});
test('sudah hafal sebahagian: ditanda, separuh pertama masuk giliran',()=>{
  const s=S(),r=J.semakAI(s,{hafalan:{juz:20,sudah:10,hari:[{tarikh:H,dari:11,ke:20}]}},H);A.deepEqual(r.amaran,[]);J.gunaAI(s,r,H);A.equal(s.plan.siap,10);A.ok(s.gilir.includes(20))});
test('jawapan AI yang tidak sah dibuang dan dilaporkan',()=>{
  const s=S(),r=J.semakAI(s,{hafalan:{juz:20,sudah:99,hari:[{tarikh:D(-1),dari:1,ke:2},{tarikh:'2026-02-30',dari:1,ke:2},{tarikh:H,dari:5,ke:2},{tarikh:H,dari:1,ke:21},{tarikh:H,dari:1,ke:10},{tarikh:H,dari:2,ke:3},null]},
    ulangan:[{tarikh:H,juz:31,dari:1,ke:2},{tarikh:H,juz:2,dari:1,ke:'<b>'}],tebuk:[{tarikh:D(1),juz:20,bil:500},{tarikh:D(1),juz:20,bil:5},{tarikh:D(200),juz:20,bil:5}]},H);
  A.deepEqual(r.hafalan,{juz:20,n:20,sudah:0,hari:[{d:H,dari:1,ke:10}]});A.deepEqual(r.ulangan,[]);A.deepEqual(r.tebuk,[{d:D(1),juz:20,bil:5}]);
  A.deepEqual(r.amaran,[['tinggal',10,20],['buang',9]]);
  for(const x of [null,'x',[],{hafalan:{juz:20}},{tebuk:'x'}])A.equal(J.semakAI(s,x,H).kosong,true)});
test('hari tebuk: terlepas dibawa sekali sahaja, siap menutup semuanya, tiada catatan = bukan tugas',()=>{
  const s=S();J.gunaAI(s,J.semakAI(s,{tebuk:[0,3].map(n=>({tarikh:D(n),juz:20,bil:4}))},H),H);
  A.equal(J.tebukHari(s,D(1)).length,1);A.equal(J.tebukHari(s,D(4)).length,1);
  A.equal(J.hariIni(s,H).tinggal,2);J.setSoal(()=>false);A.equal(J.hariIni(s,H).tinggal,1);J.setSoal(()=>true);
  J.siapTebuk(s,20,D(4));A.deepEqual(J.tebukHari(s,D(4)).map(x=>x.siap),[true]);A.deepEqual(J.tebukHari(s,D(5)),[]);
  // Pasang semula: hari tebuk akan datang bagi juzuk sama diganti, yang siap kekal.
  J.gunaAI(s,J.semakAI(s,{tebuk:[{tarikh:D(8),juz:20,bil:4}]},D(5)),D(5));A.equal(s.tb.filter(e=>!e.siap).length,1);A.equal(s.tb.length,3)});

test('jawapan Claude dijumpai dalam teks yang ditampal',()=>{
  const j=JSON.stringify({...CTH,jawapan:'Boleh { "ya" } – إن شاء الله'},null,2),o=JSON.parse(j);
  for(const x of [j,'```json\n'+j+'\n```','Ini jadual {anda}:\n\n'+j+'\n\nSemoga membantu!'])A.deepEqual(AI.urai(x),o);
  for(const x of ['','Maaf, tak boleh.',j.slice(0,-5),'{"a":1}','{'.repeat(5000)])A.equal(AI.urai(x),null)});
test('teks permintaan: ada kalendar, status juzuk dan pusingan lepas; tiada isi catatan',()=>{
  const s=S();J.rancang(s,20,20,'2026-12-21',1,10);const kon=AI.konteks(s,H,()=>20,j=>j===20?3:0),k=JSON.parse(kon);
  A.equal(k.kalendar[0],'2026-12-23 Rabu');A.equal(k.juzuk[19].status,'malap');A.equal(k.juzuk[19].ayat_salah,3);A.equal(k.juzuk[0].status,'cerah');
  const x=AI.salinan('mula Isnin',kon);A.ok(x.includes(kon)&&x.includes('mula Isnin'));A.doesNotMatch(x,/<earlier_turns>/);A.match(AI.salinan('x',kon,[{minta:'a',jawab:CTH}]),/<earlier_turns>/)});

/* ---- ubah jadual semasa: giliran, buang rancangan dan hari tebuk ---- */
const R=(s,n,h=H)=>J.ramal(s,h,n).map(x=>x.juz),pakai=(s,o,h=H)=>{const r=J.semakAI(s,o,h);J.gunaAI(s,r,h);return r},g=(n,juz)=>({tarikh:D(n),juz});
const S5=()=>{const s=J.mula(J.kosong(),[1,2,3,4,5]);J.gulung(s,H);return s};
test('anjak juzuk hari ini ke tarikh lain: juzuk seterusnya mengganti, tiada hari kosong atau berganda',()=>{
  const s=S5();A.deepEqual(R(s,7),[1,2,3,4,5,1,2]);const r=J.semakAI(s,{giliran:[g(3,1)]},H);
  A.deepEqual(J.kesanGiliran(s,r,H).L.map(x=>[x.d,x.asal,x.juz]),[[D(0),1,2],[D(1),2,3],[D(2),3,4],[D(3),4,1]]);A.deepEqual(R(s,4),[1,2,3,4],'pratonton tidak mengubah apa-apa');
  J.gunaAI(s,r,H);A.deepEqual(R(s,8),[2,3,4,1,5,2,3,4]);A.deepEqual(s.tunggak,[]);
  // Hari sebenar mengikut ramalan, juga selepas simpan dan buka semula.
  let k=J.bersih(JSON.parse(JSON.stringify(s)));const jadi=[];for(let i=0;i<8;i++){J.gulung(k,D(i));jadi.push(k.ul.juz);J.rekodBaca(k,'hari',k.ul.juz,20,D(i));k=J.bersih(JSON.parse(JSON.stringify(k)))}
  A.deepEqual(jadi,[2,3,4,1,5,2,3,4]);A.deepEqual(k.tt,{})});
test('hari ini tanpa juzuk giliran: hanya jika ada ulangan lain, giliran beralih sehari dan tidak muncul semula',()=>{
  let s=S5(),r=pakai(s,{giliran:[g(0,0)]});A.deepEqual(r.amaran,[['mesti',H]]);A.equal(r.giliran,null);A.equal(s.ul.juz,1);
  s.tunggak=[{juz:4,dari:6,ke:20}];r=pakai(s,{giliran:[g(0,0)]});A.deepEqual(r.amaran,[]);A.deepEqual(R(s,4),[null,1,2,3]);
  A.deepEqual(J.ulangan(s,H).map(x=>x.k+x.juz),['baki4']);J.rekodBaca(s,'baki',4,20,H);
  s=J.bersih(JSON.parse(JSON.stringify(s)));A.equal(J.hariIni(s,H).tinggal,0);J.gulung(s,D(1));A.equal(s.ul.juz,1);
  // Berpindah hati: hari ini diisi semula.
  s=S5();s.tunggak=[{juz:4,dari:6,ke:20}];pakai(s,{giliran:[g(0,0),g(3,1)]});A.deepEqual(R(s,5),[null,2,3,1,4]);pakai(s,{giliran:[g(0,1)]});A.deepEqual(R(s,4),[1,2,3,4])});
test('hari akan datang tanpa giliran perlukan rancangan; bila rancangan dibuang, giliran kembali',()=>{
  const s=S5();A.deepEqual(J.semakAI(s,{giliran:[g(2,0)]},H).amaran,[['mesti',D(2)]]);
  pakai(s,{giliran:[g(2,0)],ulangan:[{tarikh:D(2),juz:9,dari:1,ke:5}]});A.deepEqual(R(s,4),[1,2,null,3]);
  J.khasBuang(s,s.rc[0].id);A.deepEqual(R(s,4),[1,2,3,4])});
test('juzuk yang sudah mula dibaca tidak dianjak; juzuk bukan cerah ditolak; tetapan sama = tiada perubahan',()=>{
  const s=S5();J.rekodBaca(s,'hari',1,5,H);let r=J.semakAI(s,{giliran:[g(0,3)]},H);A.deepEqual(r.amaran,[['mula',1]]);A.equal(r.kosong,true);
  r=J.semakAI(s,{giliran:[g(1,20),g(1,31),{tarikh:'x',juz:1}]},H);A.deepEqual(r.amaran,[['buang',3]]);A.equal(r.kosong,true);
  A.equal(J.semakAI(S5(),{giliran:[g(0,1)]},H).kosong,true);A.equal(J.semakAI(S5(),{giliran:[]},H).kosong,true);
  const k=S5();pakai(k,{giliran:[g(3,1)]});A.equal(J.semakAI(k,{giliran:[g(3,1)]},H).kosong,true);pakai(k,{giliran:[]});A.deepEqual(k.tt,{});
  pakai(k,{giliran:[g(3,4)]});J.lepasGilir(k,D(3));A.deepEqual(k.tt,{});pakai(k,{giliran:[g(3,4)]});J.buang(k,4);A.deepEqual(k.tt,{})});
test('tarikh tetapan terlepas kerana app tidak dibuka: juzuk itu didahulukan',()=>{const s=S5();pakai(s,{giliran:[g(2,5)]});J.gulung(s,D(6));A.equal(s.ul.juz,5);A.deepEqual(s.tt,{});A.deepEqual(s.gilir.slice().sort(),[1,2,3,4,5])});
test('buang dan tukar rancangan khusus dan hari tebuk; yang siap atau tidak dikenali tidak disentuh',()=>{
  const s=S5();pakai(s,{ulangan:[1,2].map(n=>({tarikh:D(n),juz:4,dari:6,ke:20})),tebuk:[1,4].map(n=>({tarikh:D(n),juz:4,bil:5}))});const [a,b]=s.rc,[t1,t2]=s.tb;
  const r=J.semakAI(s,{buang:[{jenis:'ulangan',id:a.id},{jenis:'tebuk',id:t1.id},{jenis:'ulangan',id:'tiada'},{jenis:'x',id:b.id}],ulangan:[{tarikh:D(3),juz:4,dari:6,ke:20}]},H);
  A.deepEqual(r.amaran,[['buang',2]]);A.deepEqual(r.gugur,{ulangan:[a],tebuk:[t1]});A.equal(s.rc.length,2);
  J.gunaAI(s,r,H);A.deepEqual(s.rc.map(e=>e.d),[D(2),D(3)]);A.deepEqual(s.tb,[t2]);
  J.siapTebuk(s,4,D(4));A.equal(J.semakAI(s,{buang:[{jenis:'tebuk',id:t2.id}]},H).kosong,true)});
test('rawak: tiada juzuk hilang, setiap hari ada ulangan, ramalan sama dengan hari sebenar',()=>{
  let x=7;const n=m=>(x=(x*48271)%2147483647)%m;
  for(let i=0;i<300;i++){const s=J.mula(J.kosong(),Array.from({length:1+n(6)},(_,j)=>j+1));J.gulung(s,H);
    pakai(s,{giliran:Array.from({length:n(6)},()=>g(n(10),n(7))),ulangan:Array.from({length:n(3)},()=>({tarikh:D(n(10)),juz:9,dari:1,ke:2}))});
    const semua=s.gilir.slice().sort().join(),L=J.ramal(s,H,14);
    for(const e of L){J.gulung(s,e.d);A.equal(s.ul?s.ul.juz:null,e.juz);A.ok(e.juz||J.khasPada(s,e.d).length);if(s.ul)J.rekodBaca(s,'hari',s.ul.juz,s.ul.ke,e.d);A.equal(s.gilir.slice().sort().join(),semua)}}});
test('konteks: baki, giliran hari ini, ramalan, tetapan dan id untuk dibuang',()=>{
  const s=S5();s.tunggak=[{juz:4,dari:6,ke:20}];pakai(s,{giliran:[g(3,2)],ulangan:[{tarikh:D(1),juz:5,dari:6,ke:10}],tebuk:[{tarikh:D(1),juz:4,bil:5}]});const k=JSON.parse(AI.konteks(s,H,()=>20,()=>0));
  A.equal(k.giliran_hari_ini.juz,1);A.deepEqual(k.baki,[{juz:4,dari:6,ke:20}]);A.deepEqual(k.ramalan_giliran.slice(0,4).map(e=>e.juz),[1,3,4,2]);A.deepEqual(k.giliran_tetap,[{tarikh:D(3),juz:2}]);A.equal(k.ulangan_tambahan[0].id,s.rc[0].id);A.equal(k.tebuk[0].id,s.tb[0].id)});
test('ubah sikit jadual juzuk malap: konteks membawa seluruh jadual, dan hanya hari yang diubah berbeza',()=>{
  const s=S5(),L=Array.from({length:40},(_,i)=>({tarikh:D(i),dari:1+(i>>1),ke:1+(i>>1)}));pakai(s,{hafalan:{juz:20,sudah:0,hari:L}});
  const k=JSON.parse(AI.konteks(s,H,()=>20,()=>0)).hafalan_sekarang;A.deepEqual(k.hari,L);
  const baru=k.hari.map((e,i)=>i===5?{...e,dari:1,ke:3}:e),gilir=JSON.stringify([s.gilir,s.ul]);pakai(s,{hafalan:{juz:20,sudah:0,hari:baru}});
  A.deepEqual(JSON.parse(AI.konteks(s,H,()=>20,()=>0)).hafalan_sekarang.hari,baru);A.equal(JSON.stringify([s.gilir,s.ul]),gilir)});
test('konteks: jadual mingguan biasa juzuk malap turut membawa hari mengulang',()=>{
  const s=S5();J.rancang(s,20,20,H,1,5);const k=JSON.parse(AI.konteks(s,H,()=>20,()=>0)).hafalan_sekarang;
  A.ok(k.hari.length>5);k.hari.forEach(e=>{const h=J.hafal(s,e.tarikh);A.deepEqual([e.dari,e.ke],[h.dari,h.ke])});A.ok(k.hari.some((e,i)=>k.hari.slice(0,i).some(y=>y.ke>=e.ke)))});
