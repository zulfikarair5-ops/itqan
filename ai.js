// Penyusun jadual AI: sediakan teks permintaan untuk ditampal dalam app Claude, dan baca semula jawapannya (JSON).
// Tiada permintaan rangkaian dari app ini: pengguna sendiri yang menyalin dan menampal, guna akaun Claude mereka.
// Tiada DOM di sini, supaya boleh diuji dengan node. Cadangan ditapis oleh Jadual.semakAI dan hanya dipasang selepas pengguna setuju.
// Yang masuk dalam teks: permintaan pengguna, status juzuk, jadual hafalan dan BILANGAN catatan setiap juzuk. Isi catatan tidak dimasukkan.
(function(root){
const J=typeof module!=='undefined'&&module.exports?require('./jadual.js'):root.Jadual;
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
// Teks penuh untuk ditampal. sembang = [{minta, jawab}]: pusingan terdahulu, supaya teks ini cukup walaupun ditampal dalam perbualan baru.
function salinan(minta,kon,sembang=[]){
  const lalu=sembang.length?`<earlier_turns>\n${sembang.map(x=>JSON.stringify({user:x.minta,your_proposal:x.jawab})).join('\n')}\n</earlier_turns>\nThe user is now changing or answering your last proposal. Return the complete new schedule, not only the changes.\n\n`:'';
  return `${ARAHAN}

Reply format
- Reply with one JSON code block that matches this JSON schema, and nothing before or after it. The user copies your whole reply back into the app, so do not create a file or an artifact.
${JSON.stringify(SKEMA)}

<context>
${kon}
</context>

${lalu}<request>
${minta}
</request>`}
// Cari objek jadual dalam teks yang ditampal, walaupun ada ayat lain atau pagar kod di sekelilingnya. null = tiada.
function urai(teks){
  teks=String(teks||'').slice(0,200000);
  for(let i=teks.indexOf('{'),cuba=0;i>=0&&cuba<50;i=teks.indexOf('{',i+1),cuba++){
    let aras=0,dlm=false;
    for(let k=i;k<teks.length;k++){const h=teks[k];
      if(dlm){if(h==='\\')k++;else if(h==='"')dlm=false;continue}
      if(h==='"')dlm=true;else if(h==='{')aras++;else if(h==='}'&&!--aras){try{const o=JSON.parse(teks.slice(i,k+1));if(sah(o))return o}catch(_){}break}}}
  return null}
const sah=o=>!!o&&typeof o==='object'&&typeof o.jawapan==='string'&&('hafalan' in o||'ulangan' in o||'tebuk' in o);

const A={konteks,salinan,urai,sah,SKEMA};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.RancangAI=A;
})(typeof globalThis!=='undefined'?globalThis:this);
