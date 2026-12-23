// Penyusun jadual AI: hantar permintaan pengguna terus dari telefon ke Claude API, dan pulangkan cadangan jadual (JSON).
// Tiada DOM di sini, supaya boleh diuji dengan node. Cadangan ditapis oleh Jadual.semakAI dan hanya dipasang selepas pengguna setuju.
// Yang dihantar: permintaan pengguna, status juzuk, jadual hafalan dan BILANGAN catatan setiap juzuk. Teks catatan tidak dihantar.
// fetch digunakan terus (bukan SDK) kerana app ini fail statik tanpa langkah binaan.
(function(root){
const J=typeof module!=='undefined'&&module.exports?require('./jadual.js'):root.Jadual;
const URL_API='https://api.anthropic.com/v1/messages',MODEL='claude-opus-5-6';
const kunciSah=k=>/^sk-ant-[\w-]{20,300}$/.test(k);

const obj=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false}),int={type:'integer'},tarikh={type:'string',format:'date'};
const SKEMA=obj({
  jawapan:{type:'string'},
  hafalan:{anyOf:[obj({juz:int,sudah:int,hari:{type:'array',items:obj({tarikh,dari:int,ke:int})}}),{type:'null'}]},
  ulangan:{type:'array',items:obj({tarikh,juz:int,dari:int,ke:int})},
  tebuk:{type:'array',items:obj({tarikh,juz:int,bil:int})}});

const ARAHAN=`You plan Quran memorisation and revision schedules inside Itqan, a personal murajaah app. The user writes in Malay. You return a proposed schedule; the app shows it to the user, and nothing is saved until they approve it.

How the app works
- The mushaf has 30 juz. Page numbers are always counted within a juz, starting at 1. The page count of each juz is in the context.
- A juz is "cerah" (already memorised), "malap" (being memorised now; only one at a time) or "belum" (not memorised).
- The app already gives the user one cerah juz to revise every day, in rotation. That continues by itself. Do not add it to the schedule.

What you can schedule
- hafalan: the daily plan for the one juz being memorised. One entry per date with a page range in that juz. A range may repeat pages from earlier days, so days for revising the pages memorised so far in that juz are entries too. Dates without an entry are days without memorisation. "sudah" is the number of pages from page 1 that the user says they already know, or that the context lists as memorised; otherwise 0. This replaces the current memorisation plan. Use null when the request does not concern memorising a juz.
- ulangan: extra revision of pages of any other juz on a date, on top of the daily rotation.
- tebuk: quiz days. On those dates the app asks questions from the ayat the user recorded as mistakes in that juz. "bil" is the number of questions, 1 to 10; use 5 unless the user says otherwise. The app picks the ayat.

Planning
- Follow what the user asks, exactly, including which weekdays are for what. Take weekdays from the calendar in the context; do not work them out yourself.
- If the user gives no start date, start today. "Seminggu" means 7 days counting the start date. Every page of the juz must be covered by the deadline unless the user asks for less.
- On days the user keeps for revision, give no new pages: use a range of pages already covered. If two revision days follow each other and there are many pages, split the pages between them.
- Spread new pages evenly over the remaining days, in order.
- "Setiap tiga hari" means every third day: day 3, 6, 9 and so on, counting the start date as day 1, until the plan ends.
- Use dates from today up to 84 days ahead.
- If the juz the user wants to memorise is already cerah, schedule it as ulangan instead, unless they say they want to memorise it again.

jawapan
- Write to the user in casual Malay, at most three short sentences, plain text. Say what you assumed, such as the start date, and mention it if the daily load is heavy. The app lists the dates itself, so do not repeat them.
- If you cannot make a sensible schedule without one more fact, ask for it here and leave the schedule empty (hafalan null, both lists empty). Do the same when the request is not about a murajaah schedule, and say what you can help with. Never claim that something is saved.`;

const HARI=['Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu','Ahad'];
// Keadaan app untuk AI. nMs(j) = bilangan muka surat juzuk; salah(j) = bilangan ayat bercatatan dalam juzuk.
function konteks(s,hi,nMs,salah){
  const p=s.plan,st=j=>({dapat:'cerah',hafal:'malap',belum:'belum'})[J.status(s,j)],lepas=e=>e.d>=hi;
  return JSON.stringify({
    hari_ini:hi,
    kalendar:Array.from({length:J.HAD_AI+1},(_,i)=>{const d=J.tambah(hi,i);return d+' '+HARI[J.hk(d)]}),
    juzuk:Array.from({length:30},(_,i)=>i+1).map(j=>({juz:j,muka_surat:nMs(j),status:st(j),ayat_salah:salah(j)})),
    hafalan_sekarang:p?{juz:p.juz,muka_surat_dihafal:p.ms,hari:Array.from({length:28},(_,i)=>J.tambah(hi,i)).map(d=>[d,J.hafal(s,d)]).filter(([,h])=>h&&h.ke).map(([d,h])=>({tarikh:d,dari:h.dari,ke:h.ke}))}:null,
    ulangan_tambahan:(s.rc||[]).filter(lepas).map(e=>({tarikh:e.d,juz:e.juz,dari:e.dari,ke:e.ke})),
    tebuk:(s.tb||[]).filter(e=>lepas(e)&&!e.siap).map(e=>({tarikh:e.d,juz:e.juz,bil:e.bil}))})}
// sembang = [{minta, jawab}]: pusingan terdahulu, jawab = JSON cadangan AI. Setiap permintaan berdiri sendiri.
function badan(minta,kon,sembang=[]){
  const lalu=sembang.length?`<earlier_turns>\n${sembang.map(x=>JSON.stringify({user:x.minta,your_proposal:x.jawab})).join('\n')}\n</earlier_turns>\nThe user is now changing or answering your last proposal. Return the complete new schedule, not only the changes.\n\n`:'';
  return {model:MODEL,max_tokens:32000,stream:true,fallbacks:'default',system:ARAHAN,
    output_config:{effort:'medium',format:{type:'json_schema',schema:SKEMA}},
    messages:[{role:'user',content:`<context>\n${kon}\n</context>\n\n${lalu}<request>\n${minta}\n</request>`}]}}

const ralat=kod=>Object.assign(new Error(kod),{kod});
const kodRalat=(st,e={})=>st===401?'kunci':st===402||/credit balance/i.test(e.message||'')?'kredit':st===403?'izin':st===429?'had':st>=500||e.type==='overloaded_error'||e.type==='api_error'?'sibuk':'lain';
// Baca aliran SSE hingga tamat. Pulangkan {teks (blok teks terakhir), henti}.
async function baca(res){
  const r=res.body.getReader(),dc=new TextDecoder();let sisa='',teks='',henti=null,tamat=false;
  for(;;){const {done,value}=await r.read();sisa+=done?dc.decode():dc.decode(value,{stream:true});
    const B=sisa.split(/\r?\n\r?\n/);sisa=done?'':B.pop();
    for(const b of B){const d=b.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5)).join('\n');if(!d.trim())continue;const e=JSON.parse(d);
      if(e.type==='error')throw ralat(kodRalat(0,e.error));
      if(e.type==='content_block_start'&&e.content_block.type==='text')teks=e.content_block.text||'';
      else if(e.type==='content_block_delta'&&e.delta.type==='text_delta')teks+=e.delta.text;
      else if(e.type==='message_delta'&&e.delta.stop_reason)henti=e.delta.stop_reason;
      else if(e.type==='message_stop')tamat=true}
    if(done)break}
  if(!tamat)throw ralat('rangkaian');
  return {teks,henti}}
// Pulangkan objek cadangan, atau lempar ralat dengan .kod: kunci, kredit, izin, had, sibuk, rangkaian, tolak, rosak, lain, batal.
async function minta({kunci,badan,signal,ambil=root.fetch}){
  let res;
  try{res=await ambil.call(root,URL_API,{method:'POST',signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{'content-type':'application/json','x-api-key':kunci,'anthropic-version':'2026-10-21',
    'anthropic-beta':'server-side-fallback-2026-07-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(badan)})}
  catch(e){throw ralat(e&&e.name==='AbortError'?'batal':'rangkaian')}
  if(!res.ok){let e={};try{e=(await res.json()).error||{}}catch(_){}throw ralat(kodRalat(res.status,e))}
  let x;try{x=await baca(res)}catch(e){throw e.kod?e:ralat(e&&e.name==='AbortError'?'batal':'rangkaian')}
  if(x.henti==='refusal')throw ralat('tolak');
  if(x.henti!=='end_turn')throw ralat('rosak');
  try{const o=JSON.parse(x.teks);if(!o||typeof o.jawapan!=='string')throw 0;return o}catch(_){throw ralat('rosak')}}

const A={kunciSah,konteks,badan,minta,SKEMA,MODEL,URL_API};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.RancangAI=A;
})(typeof globalThis!=='undefined'?globalThis:this);
