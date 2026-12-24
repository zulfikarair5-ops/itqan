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
  tebuk:{type:'array',items:obj({tarikh,juz:int,bil:int})},
  giliran:{anyOf:[{type:'array',items:obj({tarikh,juz:int})},{type:'null'}]},
  buang:{type:'array',items:obj({jenis:{type:'string',enum:['ulangan','tebuk']},id:{type:'string'}})}});

const ARAHAN=`You plan and edit Quran memorisation and revision schedules inside Itqan, a personal murajaah app. The user writes in Malay. You return a proposed schedule; the app shows it to the user, and nothing is saved until they approve it.

How the app works
- The mushaf has 30 juz. Page numbers are always counted within a juz, starting at 1. The page count of each juz is in the context.
- A juz is "cerah" (already memorised), "malap" (being memorised now; only one at a time) or "belum" (not memorised).
- The app gives the user one cerah juz to revise every day, in rotation. "ramalan_giliran" in the context shows which juz comes on which date. That continues by itself, so never repeat it as ulangan.
- Pages the user did not finish carry over as "baki" and stay on the list until read. You cannot change baki.
- The user's rule: every day must have some revision, even a little.

Your reply holds changes to the saved schedule in the context. Whatever you leave out stays as it is.

What you can schedule or change
- hafalan: the daily plan for the one juz being memorised. One entry per date with a page range in that juz. A range may repeat pages from earlier days, so days for revising the pages memorised so far in that juz are entries too. Dates without an entry are days without memorisation. "sudah" is the number of pages from page 1 that the user says they already know, or that the context lists as memorised; otherwise 0. This replaces the current memorisation plan from today on. To change only some days of the malap juz, such as its revision days, return every entry of "hafalan_sekarang", altered only where the user asked, because an entry you leave out is lost. Use null when the request does not concern memorising a juz.
- giliran: moves juz in the daily rotation. It is the complete list of fixed dates: {"tarikh", "juz"} puts that cerah juz on that date, and the app fills every other date in the usual order. A juz fixed to a later date does not come out before it. "juz": 0 means no rotation juz on that date, and the rest of the rotation moves back a day; this works only on a date that has other revision (an ulangan entry, or baki for today). Include the entries of "giliran_tetap" you want to keep. Use null when the rotation does not change, and [] to clear all fixed dates.
- To take today's juz off today: if today has other revision, use juz 0 for today, and also fix the juz to the date the user names, if any. If today has no other revision, fix the juz to its new date; the next juz in order then takes today, so tell the user. A juz the user already started today cannot move.
- ulangan: extra revision of pages of any other juz on a date, on top of the daily rotation. Entries here are added to the saved ones.
- buang: removes saved ulangan or tebuk entries, by the "id" in the context. To change a saved ulangan, remove it here and add the new version in ulangan. Use [] when nothing is removed.
- tebuk: quiz days. On those dates the app asks questions from the ayat the user recorded as mistakes in that juz. "bil" is the number of questions, 1 to 10; use 5 unless the user says otherwise. The app picks the ayat. Entries for a juz replace all upcoming quiz days of that juz, so list every day that should remain. To remove quiz days without adding any, use buang.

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
- If you cannot make a sensible schedule without one more fact, ask for it here and leave the schedule empty (hafalan and giliran null, the lists empty). Do the same when the request is not about a murajaah schedule, and say what you can help with. Never claim that something is saved.`;

const HARI=['Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu','Ahad'];
// Keadaan app untuk AI. nMs(j) = bilangan muka surat juzuk; salah(j) = bilangan ayat bercatatan dalam juzuk.
function konteks(s,hi,nMs,salah){
  const p=s.plan,st=j=>({dapat:'cerah',hafal:'malap',belum:'belum'})[J.status(s,j)],ramalan=J.ramal(s,hi,31).map(e=>({tarikh:e.d,juz:e.juz||0})),u=s.ul&&s.ul.d===hi?s.ul:null;
  return JSON.stringify({
    hari_ini:hi,
    kalendar:Array.from({length:J.HAD_AI+1},(_,i)=>{const d=J.tambah(hi,i);return d+' '+HARI[J.hk(d)]}),
    juzuk:Array.from({length:30},(_,i)=>i+1).map(j=>({juz:j,muka_surat:nMs(j),status:st(j),ayat_salah:salah(j)})),
    hafalan_sekarang:p?{juz:p.juz,muka_surat_dihafal:p.ms,hari:Array.from({length:J.HAD_AI+1},(_,i)=>J.tambah(hi,i)).map(d=>[d,J.hafal(s,d)]).filter(([,h])=>h&&h.ke).map(([d,h])=>({tarikh:d,dari:h.dari,ke:h.ke}))}:null,
    giliran_hari_ini:u?{juz:u.juz,dari:u.dari,ke:u.ke,dibaca_hingga:u.baca,dilangkau:!!u.langkau}:null,
    baki:s.tunggak.map(e=>({juz:e.juz,dari:e.dari,ke:e.ke})),
    ramalan_giliran:ramalan,
    giliran_tetap:Object.entries(s.tt||{}).sort().map(([d,j])=>({tarikh:d,juz:j})),
    ulangan_tambahan:J.khasSemua(s,hi).filter(e=>!e.siap).map(e=>({id:e.id,tarikh:e.d,juz:e.juz,dari:e.dari,ke:e.ke,...(e.baca>=e.dari?{dibaca_hingga:e.baca}:{})})),
    tebuk:(s.tb||[]).filter(e=>!e.siap).map(e=>({id:e.id,tarikh:e.d,juz:e.juz,bil:e.bil}))})}
// Teks penuh untuk ditampal. sembang = [{minta, jawab}]: pusingan terdahulu, supaya teks ini cukup walaupun ditampal dalam perbualan baru.
function salinan(minta,kon,sembang=[]){
  const lalu=sembang.length?`<earlier_turns>\n${sembang.map(x=>JSON.stringify({user:x.minta,your_proposal:x.jawab})).join('\n')}\n</earlier_turns>\nThe user is now changing or answering your last proposal. None of the earlier proposals was saved. Return the complete new proposal, not only what differs from the last one.\n\n`:'';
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
