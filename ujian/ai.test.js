// Penyusun jadual AI: tapisan cadangan, pemasangan, dan permintaan ke Claude API (fetch palsu, tiada rangkaian).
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

const sse=(...E)=>E.map(e=>`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('');
const jawab=(teks,henti='end_turn')=>sse({type:'message_start',message:{}},{type:'content_block_start',index:0,content_block:{type:'thinking',thinking:''}},{type:'content_block_start',index:1,content_block:{type:'text',text:''}},
  ...teks.match(/[\s\S]{1,7}/g).map(x=>({type:'content_block_delta',index:1,delta:{type:'text_delta',text:x}})),{type:'message_delta',delta:{stop_reason:henti}},{type:'message_stop'});
// Hantar badan dalam cebisan 5 bait supaya aksara berbilang bait dan acara terbelah turut diuji.
const palsu=(isi,status=200)=>async()=>new Response(new ReadableStream({start(c){const b=new TextEncoder().encode(isi);for(let i=0;i<b.length;i+=5)c.enqueue(b.slice(i,i+5));c.close()}}),{status});
const minta=(isi,st)=>AI.minta({kunci:'k',badan:{},ambil:palsu(isi,st)});
test('aliran jawapan dibaca walaupun terbelah',async()=>A.deepEqual(await minta(jawab(JSON.stringify({...CTH,jawapan:'Boleh – إن شاء الله'}))),{...CTH,jawapan:'Boleh – إن شاء الله'}));
test('ralat dikenal pasti, jawapan tidak lengkap tidak digunakan',async()=>{
  const e=(type,message='')=>JSON.stringify({type:'error',error:{type,message}}),k=(p,kod)=>A.rejects(p,x=>x.kod===kod);
  await k(minta(e('authentication_error'),401),'kunci');await k(minta(e('billing_error'),402),'kredit');await k(minta(e('rate_limit_error'),429),'had');await k(minta(e('overloaded_error'),529),'sibuk');await k(minta('<html>',502),'sibuk');
  await k(minta(jawab('{"jawapan":"x"}','max_tokens')),'rosak');await k(minta(jawab('{"jawapan":"x"}','refusal')),'tolak');await k(minta(jawab('{"jawapan":"x"}','schema_enforcement_failed')),'rosak');
  await k(minta(jawab('{"jawapan":"x"}').replace(/event: message_stop[\s\S]*/,'')),'rangkaian');await k(minta(sse({type:'error',error:{type:'overloaded_error'}})),'sibuk');
  await k(AI.minta({kunci:'k',badan:{},ambil:async()=>{throw new TypeError('x')}}),'rangkaian')});
test('permintaan: kunci hanya dalam header, konteks tiada teks catatan, skema ketat',()=>{
  const s=S();J.rancang(s,20,20,'2026-12-21',1,10);const k=JSON.parse(AI.konteks(s,H,()=>20,j=>j===20?3:0));
  A.equal(k.kalendar[0],'2026-12-23 Rabu');A.equal(k.juzuk[19].status,'malap');A.equal(k.juzuk[19].ayat_salah,3);A.equal(k.juzuk[0].status,'cerah');
  const b=AI.badan('minta','{}',[{minta:'a',jawab:CTH}]);A.equal(b.messages.length,1);A.match(b.messages[0].content,/earlier_turns/);
  (function semak(x){if(x&&x.type==='object'){A.equal(x.additionalProperties,false);A.deepEqual(x.required,Object.keys(x.properties))}if(x&&typeof x==='object')Object.values(x).forEach(semak)})(AI.SKEMA);
  A.ok(AI.kunciSah('sk-ant-api03-'+'a'.repeat(40)));A.ok(!AI.kunciSah('sk-ant-<b>'+'a'.repeat(40)))});
