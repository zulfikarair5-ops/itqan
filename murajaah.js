// Tab Murajaah: skrin sahaja. Logik jadual dalam jadual.js; dipanggil oleh app.js melalui window.Murajaah(ctx).
(function(){
const TX={
ms:{stkN:n=>`${n} hari berturut-turut`,stkPanjang:n=>`Rekod terpanjang ${n} hari`,stkSambung:n=>`Rekod hari ini untuk jadikan ${n} hari`,stkMula:'Mula semula hari ini',stkMinggu:'Minggu ini',stkMgS:'Streak minggu ini',stkAda:'direkod',stkTiada:'tiada rekod',stkHari:'hari berturut',konT:'Konsistensi murajaah',konKini:'hari berturut-turut',konPanjang:'rekod terpanjang',konS:'30 hari lepas · hijau = ada rekod',tabMj:'Murajaah',mjHari:'Jadual',mjPeta:'Peta juzuk',mjKal:'Rekod',mjJHT:'Jadual hari ini',mjJMT:'Jadual minggu ini',mjJDT:'Jadual minggu depan',mjHafalL:'Hafalan',mjUlangL:'Ulangan',mjTiadaJ:'Tiada jadual',mjRkUl:'Ulangan juzuk cerah',mjRkMg:'Minggu',mjRkBl:'Bulan',mjRkMgL:'Minggu lepas',mjRkBlL:'Bulan lepas',mjRkJum:n=>`jumlah ${n} kali`,mjRkTiadaM:'Tiada juzuk malap sekarang',mjRkSas:(p,n)=>`Sasaran hari ini ${p}% (${n} ms)`,mjRkLewat:n=>`Lewat ${n} ms`,mjRkAwal:n=>`Awal ${n} ms`,mjRkIkut:'Ikut jadual',mjRkPerlu:'Jadual belum disusun',mjRkUlS:'Juzuk cerah yang habis diulang',mjRkBaru:'Hafalan juzuk malap',mjRkBaruS:'Muka surat baru yang dihafal',mjKali:n=>`${n} kali`,mjMsN:n=>`${n} ms`,mjHarianT:'Rekod harian',mjRekodJ:'Rekod',mjUbahL:'Ubah',mjPapar:'Paparan murajaah',
 mjSetT:'Susun jadual anda',mjSetS:'Tandakan juzuk cerah. Ulang sejuzuk sehari ikut turutan.',mjBelum:'belum',mjDapat:'cerah',
 mjSedang:'Juzuk yang sedang dihafal',mjTiada:'Tiada buat masa ini',mjTempoh:'Siapkan dalam',mjMinggu:n=>n+' minggu',mjHariN:n=>n+' hari',mjKurangH:'Kurang sehari',mjTambahH:'Tambah sehari',
 mjKadar:(a,b,r)=>`${a===b?a:a+'–'+b} muka surat sehari${r?`, ${r} hari tanpa hafalan baru`:''}`,mjKetat:'Ketat: kalau tertinggal sehari, tarikh siap akan terlajak.',mjSimpanT:'Simpan tempoh',mjTempohOK:'Tempoh ditukar',
 mjSlide:'Slide hingga muka surat terakhir yang anda ulang',mjBilMs:n=>`${n} muka surat`,mjTk:'Tambah Catatan',mjTkS1:'Tekan ayat pada mushaf.',mjTkS:'Pilih muka surat, kemudian tekan ayat pada mushaf.',mjTkLain:'Catatan lain (pilihan)',mjTkLainP:'Tulis catatan sendiri',mjTkSimpan:n=>n?`Simpan ${n} catatan`:'Belum ada ayat dipilih',mjTkOK:n=>`${n} ayat disimpan ke Catatan`,mjTkBuang:n=>`${n} catatan belum disimpan. Tutup sekali lagi untuk buang.`,mjBakiT:'Baki ulangan',mjMalapT:j=>`Peta juzuk malap · Juzuk ${j}`,mjMalapS:(a,n)=>`${a} daripada ${n} muka surat sudah dihafal`,mjMalapK:['Dihafal','Hari ini','Belum'],mjCerahT:j=>`Peta juzuk cerah · Juzuk ${j}`,mjCerahS:(k,m,n)=>k?`${k} kesalahan dalam ${m} daripada ${n} muka surat`:`Tiada kesalahan dicatat dalam ${n} muka surat`,mjCerahK:['1 titik = 1 kesalahan'],mjCerahPil:'Pilih juzuk cerah',mjCerahHI:'hari ini',mjSalahN:n=>n?`${n} kesalahan`:'Tiada kesalahan',mjTiadaSalah:'Tiada kesalahan dicatat untuk muka surat ini.',mjLk:'Langkau hari ini',mjLkT:'Dilangkau',mjLkB:'Batal langkau',mjStatT:'Statistik keseluruhan',mjStatMg:'Minggu ini',mjStatBl:'Bulan ini',mjStatPr:'Purata sehari',mjStatS:'Dalam muka surat. Purata dikira daripada 30 hari lepas.',mjBacaS:'Rekod bacaan',
 mjRentak:'Siapkan juzuk dalam',mjRentakN:n=>n===10?'2 minggu':'4 minggu',mjRentakS:n=>n===10?'10 ms seminggu':'5 ms seminggu',mjMgMula:'Mula pada',mjMgIni:d=>`Minggu ini · ${d}`,mjMgDepan:d=>`Minggu depan · ${d}`,mjDariMs:'Mula dari muka surat',
 mjSusun:'Susun jadual hafalan',mjSusunS:'Belum ada jadual mingguan untuk juzuk ini.',mjSusunB:'Susun',mjSimpanJ:'Simpan jadual',mjJadualOK:'Jadual disimpan',mjUbahJ:'Ubah jadual',mjMgT:'Hafalan minggu ini',mjMgDT:'Hafalan minggu depan',mjPratonton:'Jadual minggu pertama',
 mjJn:{baru:'Hari pertama untuk blok ini',ulang:k=>k>1?`Hari ${['','pertama','kedua','ketiga','keempat','kelima'][k]||'ke-'+k} untuk blok ini`:'Ulang blok ini',gabung:'Gabung muka surat minggu ini',satu:'Muka surat baru hari ini',hujung:'Ulang hujung minggu',ubah:'Diubah sendiri',tinggal:'Muka surat yang belum direkod',semula:'Ulang yang sudah dihafal'},
 mjTiadaH:'Tiada hafalan',mjTiadaHari:'Tiada hafalan hari ini',mjIkutAsal:'Ikut jadual asal',mjAnggar:d=>`Anggaran siap ${d}`,mjHariSiap:'Siap',mjUbahHari:'Ubah hari ini',mjHariOK:'Hari ditukar',mjSimpanH:'Simpan',
 mjHU:'Sabtu & Ahad hari ulang',mjHUS:'Tiada hafalan baru pada hujung minggu. Ulang semua muka surat juzuk ini yang sudah dihafal.',mjHUT:'hari ulang',mjHURehat:d=>`Tiada hafalan baru. Hafalan baru bersambung ${d}.`,mjBdH:'Hari ulang',
 mjRehat:'tiada hafalan baru',mjRehatS:d=>`Ulang yang baru dapat sahaja. Bersambung ${d}.`,mjMula:'Mula jadual',
 mjKira:d=>d?`${d} juzuk dalam giliran. Satu pusingan ${d} hari.`:'Belum ada juzuk ditandakan.',
 mjBaru:'Hafalan baru',mjBd:'Baru dapat',mjUl:'Ulangan',ms:(a,b)=>a===b?`ms ${a}`:`ms ${a}–${b}`,mushaf:(a,b)=>a===b?`mushaf ${a}`:`mushaf ${a}–${b}`,
 mjPenuh:'sejuzuk',mjSep:{a:'separuh pertama',b:'separuh kedua'},mjSepT:{a:'Separuh pertama',b:'Separuh kedua'},mjRekod:'Rekod',mjSiap:'Siap',mjTanda:'Tanda siap',
 mjLemahN:n=>`${n} ayat lemah`,
 mjHabis:'Selesai untuk hari ini',mjTiadaT:'Tiada tugas hari ini',mjNext:(j,d)=>`Seterusnya: Juzuk ${j}, ${d}.`,mjTinggal:n=>`${n} tugas belum siap`,
 mjLama:n=>`Kali terakhir murajaah ${n} hari lepas.`,mjLain:'Rekod bacaan lain',mjLainS:'Bacaan di luar jadual',
 mjSudah:'Direkod hari ini',mjBatal:'Batalkan',mjBatalT:'Rekod dibatalkan',mjDatang:'Akan datang',mjDatangT:'Giliran seterusnya',
 mjNilai:['Belum lancar','Lancar'],mjNilaiS:['ulang esok','giliran bergerak','separuh lagi esok'],mjBagaimana:'Bagaimana bacaan anda?',mjBerapa:'Berapa banyak dibaca?',mjP1:'Sejuzuk',mjP2:'Separuh',mjSepHint:'Separuh lagi disambung esok.',mjSemula:'Ulang semula, belum lancar',mjSambung:'Sambung separuh kedua',mjSambungS:'Kalau sempat hari ini',
 mjSimpan:'Simpan rekod',mjTutup:'Tutup',mjSampai:'Hafal sampai muka surat',mjKurang:'Kurangkan',mjTambah:'Tambah',mjTersimpan:'Rekod disimpan',
 mjMasuk:'Separuh pertama masuk giliran',mjTamat:j=>`Juzuk ${j} selesai dihafal, alhamdulillah`,
 mjPilih:'Pilih juzuk seterusnya',mjPilihS:'Tiada hafalan baru sedang berjalan.',mjLewat:d=>`Dihadkan 3 muka surat sehari. Pada kadar ini, siap sekitar ${d}.`,mjSasar:(n,d)=>`Sasaran ${n} muka surat hari ini, siap ${d}`,
 mjDari:'Dari muka surat',mjKe:'Hingga',mjLog:'Direkod dalam kalendar dan statistik. Giliran tidak berubah.',
 mjAkhir:d=>`Terakhir dibaca ${d}`,mjBelumU:'Belum dibaca dalam app',mjGil:n=>n===1?'Giliran seterusnya':`Giliran ke-${n}`,mjLalu:n=>n===0?'hari ini':n===1?'semalam':`${n} hari lalu`,mjProg:(a,b)=>`${a}/${b} ms`,mjTamatP:d=>`Sasaran siap ${d}`,
 mjUlangS:'Rekod bacaan',mjMulaH:'Mula hafal juzuk ini',mjGanti:j=>`Ini menggantikan hafalan Juzuk ${j} yang sedang berjalan. Kemajuannya akan hilang.`,mjTandaD:'Tanda juzuk cerah',mjTukarT:'Tukar tempoh',mjBuang:'Buang dari giliran',mjBuangY:'Tekan lagi untuk buang',
 mjPetaS:'Bila kali terakhir setiap juzuk dibaca.',mjKalS:(a,b)=>`${a} daripada ${b} hari ada murajaah`,mjLepas:'Bulan sebelum',mjDepan:'Bulan selepas',mjTiadaR:'Tiada rekod pada hari ini.',mjBebas:'Bacaan lain',
 mjSandar:'Simpan sandaran',mjSandarS:'Catatan, jadual dan skor dalam satu fail',mjHomeS:'Tanda juzuk yang sudah dapat, app susun sejuzuk sehari.',mjBuka:'Lihat jadual',mjAda:'ada murajaah',mjEsok:'esok',
 mjGantiImp:'Fail ini mengandungi jadual murajaah. Gantikan jadual dalam telefon ini?',
 mjJp:'Paparan jadual',mjJpHari:'Hari ini',mjJpMg:'Minggu ini',mjJpBl:'Bulan ini',mjJBT:b=>`Jadual ${b}`,mjTanda3:['Hafalan','Ulangan','Rancangan'],
 mjRkDone:'Rekod ulangan yang dah buat',mjRkKos:'Belum ada rekod dalam tempoh ni.',
 mjKhasT:'Rancang jadual',mjKhasS:'Ulangan tambahan di luar jadual. Giliran juzuk tak berubah.',mjKhasL:'Rancangan khusus',mjKhasTambah:'Tambah rancangan',mjKhasTambahS:'Pilih tarikh, juzuk dan muka surat',
 mjKhasUbah:'Ubah rancangan',mjKhasOK:'Rancangan disimpan',mjKhasSimpan:'Simpan rancangan',mjKhasBuang:'Padam rancangan',mjKhasBuangY:'Tekan lagi untuk padam',mjKhasBuangOK:'Rancangan dipadam',mjKhasKos:'Tiada rancangan akan datang.',mjTarikh:'Tarikh',mjSambungU:j=>`Disimpan sebagai ulangan Juzuk ${j}`,mjTarikhB:'Tarikh bacaan',mjTersimpanP:d=>`Rekod disimpan untuk ${d}`,rdHari:'Hari',rdBulan:'Bulan',rdTahun:'Tahun',mjLegP:['Cerah','Malap (sedang dihafal)','Belum'],mjCerahN:n=>`${n} daripada 30 juzuk cerah`,mjBelumSiap:'Belum siap',mjTgN:n=>`${n} tugasan belum siap`,mjSelN:n=>`${n} tugasan selesai`,mjSemuaT:'Semua selesai!',mjSemuaS:'Murajaah hari ini telah lengkap.',mjTiadaJS:'Tiada tugasan murajaah dijadualkan hari ini.',mjTiadaRc:'Tiada jadual pada tarikh ini.',mjRcN:n=>`${n} rancangan akan datang`,mjJLT:'Jadual minggu lepas',mjMgSblm:'Minggu sebelum',mjMgSlps:'Minggu selepas',mjSejarahT:'Sejarah bacaan',mjLagiL:'Lihat lagi',mjBatalR:'Batalkan rekod ini',mjLagi:n=>`${n} ms lagi`,
 smQ:j=>`Semalam dah baca Juzuk ${j}?`,smT:'Semalam',smHabis:'Dah habis',smSep:'Sebahagian',smTak:'Tak baca',
 bkT:'Baki bertimbun',bkS:(n,j)=>`${n} ms daripada ${j} juzuk`,bkAct:'Susun semula',bkAT:n=>`Baki diagih ${n} ms sehari`,bkAS:(n,d)=>`${n} ms lagi, habis ${d}`,bkH:'Susun semula baki',bkSub:'Agihkan baki sedikit demi sedikit. Juzuk harian tetap keluar seperti biasa.',bkQ:'Baki sehari',bkHari:n=>`${n} hari`,
 bkMula:x=>`Hari ini: ${x}. Baki baru juga masuk agihan ini.`,bkOK:n=>`Baki diagih ${n} ms sehari`,bkSimpan:'Agihkan baki',bkHenti:'Keluarkan semua baki sekali gus',bkHentiOK:'Agihan dihentikan',bkGugur:'Gugurkan semua baki',bkGugurY:n=>`Tekan lagi untuk gugurkan ${n} ms`,bkGugurS:'Juzuk yang digugurkan keluar semula bila tiba gilirannya.',bkGugurOK:'Baki digugurkan',
 tbT:'Tebuk',tbN:n=>`${n} soalan`,tbSub:'Daripada catatan ayat salah',tbTiada:'Belum ada catatan ayat salah',tbMula:'Mula',tbH:'Hari tebuk',tbBuang:'Padam hari tebuk ini',tbBuangS:j=>`Padam semua tebuk Juzuk ${j}`,tbBuangOK:'Hari tebuk dipadam',
 aiT:'Susun dengan AI',aiS:'Susun atau ubah jadual, semak dahulu',aiQ:'Apa yang anda mahu susun atau ubah?',aiCth:'Contoh: Nak hafal juzuk 20 dalam seminggu. Sabtu dan Ahad ulang muka surat yang dah hafal. Setiap tiga hari ada tebuk ayat salah. Atau: anjakkan juzuk 1 ke hari Sabtu.',aiHantar:'Salin permintaan',
 aiCad:'Cadangan jadual',aiBelum:'Belum disimpan. Semak dahulu.',aiSetuju:'Setuju dan pasang',aiUbah:'Ubah atau jawab',aiUbahP:'Contoh: mula hari Isnin, kurangkan muka surat hari Jumaat',aiUbahB:'Salin permintaan baru',aiSemula:'Mula semula',aiOK:'Jadual dipasang',aiH:'Hafal',aiHS:'Ulang',aiR:'Tambahan',aiG:'Giliran',aiX:'Buang',aiGk:'Tiada juzuk giliran',aiGa:j=>`asal Juzuk ${j}`,aiGn:'Giliran selepas itu turut beralih ikut turutan.',
 gtT:'Giliran ditetapkan',gtB:'Kembali ikut turutan biasa',gtOK:'Giliran kembali ikut turutan',aiSudah:(j,n)=>`Juzuk ${j} ms 1–${n} ditanda sudah dihafal.`,
 aiAm:{tinggal:(n,j)=>`${n} muka surat Juzuk ${j} belum masuk jadual ini.`,ganti:(j,n)=>`Ini menggantikan hafalan Juzuk ${j}.${n?` Kemajuan ${n} muka surat akan hilang.`:''}`,tukar:j=>`Jadual hafalan Juzuk ${j} sekarang akan diganti. Muka surat yang sudah direkod kekal.`,cerah:j=>`Juzuk ${j} sudah cerah. Ia akan jadi juzuk malap semula.`,mula:j=>`Juzuk ${j} sudah mula dibaca hari ini, jadi ia kekal hari ini.`,mesti:d=>`${d} tiada ulangan lain, jadi juzuk giliran kekal ada pada hari itu.`,buang:n=>`${n} baris daripada AI tidak sah dan dibuang.`},
 aiPriv:'Teks yang disalin mengandungi permintaan ini, status juzuk, jadual dan bilangan catatan. Isi catatan tidak disertakan.',
 aiL1:'Tampal dalam Claude',aiL1S:'Permintaan sudah disalin. Buka Claude, tampal dan hantar.',aiL1G:'Tekan "Salin semula", kemudian tampal dalam Claude.',aiBuka:'Buka Claude',aiSalin:'Salin semula',aiSalinOK:'Permintaan disalin',aiSalinG:'Tidak dapat menyalin. Cuba lagi.',
 aiL2:'Tampal jawapan Claude di sini',aiL2S:'Salin seluruh jawapan Claude, kemudian kembali ke Itqan.',aiL2P:'Tampal di sini',aiSemak:'Semak jawapan',aiTukar:'Tukar permintaan',aiRosak:'Jadual tidak dijumpai dalam teks ini. Salin seluruh jawapan Claude dan tampal semula.',
 ltT:'Latih ayat lemah',ltS:n=>`${n} ayat daripada bacaan hari ini`,ltLagi:(d,n)=>`${d} sudah dilatih · ${n} lagi`,ltMula:'Mula',ltSiap:(a,n)=>`${a} daripada ${n} ayat dapat`,ltN:(i,n)=>`Ayat ${i} daripada ${n}`,
 ltQ:'Sambung selepas ayat ini',ltQ1:'Baca ayat pertama surah ini',ltB:'Baca dari ingatan dahulu',ltB2:'Tekan untuk semak',ltDapat:'Dapat',ltBelum:'Belum',ltCt:'Catatan anda',ltUl:n=>`${n}/5 ulangan`,ltArk:'5/5 ulangan, dipindah ke Arkib',ltEsok:'Akan ditanya lagi',ltNota:'"Dapat" menanda satu ulangan pada catatan ayat itu.',ltTamat:'Selesai'},
en:{tabMj:'Revision',mjHari:'Schedule',mjPeta:'Juz map',mjKal:'Records',mjJHT:'Today',mjJMT:'This week',mjJDT:'Next week',mjHafalL:'Memorise',mjUlangL:'Revise',mjTiadaJ:'Nothing scheduled',mjRkUl:'Clear juz revised',mjRkMg:'Week',mjRkBl:'Month',mjRkMgL:'Past week',mjRkBlL:'Past month',mjRkJum:n=>`${n} in total`,mjRkTiadaM:'No juz in progress',mjRkSas:(p,n)=>`Today's target ${p}% (${n} pp.)`,mjRkLewat:n=>`${n} pp. behind`,mjRkAwal:n=>`${n} pp. ahead`,mjRkIkut:'On track',mjRkPerlu:'Plan not set yet',mjRkUlS:'Clear juz revised to the end',mjRkBaru:'Faint juz memorised',mjRkBaruS:'New pages memorised',mjKali:n=>`${n} time${n===1?'':'s'}`,mjMsN:n=>`${n} pp.`,mjHarianT:'Daily records',mjRekodJ:'Record',mjUbahL:'Edit',mjPapar:'Revision views',
 mjSetT:'Set up your schedule',mjSetS:'Mark your clear juz. Revise one juz a day, in order.',mjBelum:'not yet',mjDapat:'clear',
 mjSedang:'Juz being memorised',mjTiada:'None for now',mjTempoh:'Finish within',mjMinggu:n=>n+(n===1?' week':' weeks'),mjHariN:n=>n+(n===1?' day':' days'),mjKurangH:'One day less',mjTambahH:'One day more',
 mjKadar:(a,b,r)=>`${a===b?a:a+'–'+b} page${b>1?'s':''} a day${r?`, ${r} day${r>1?'s':''} with nothing new`:''}`,mjKetat:'Tight: miss one day and the finish date will slip.',mjSimpanT:'Save duration',mjTempohOK:'Duration changed',
 mjSlide:'Slide to the last page you revised',mjBilMs:n=>`${n} page${n>1?'s':''}`,mjTk:'Add Note',mjTkS1:'Tap an ayah on the mushaf.',mjTkS:'Pick a page, then tap an ayah on the mushaf.',mjTkLain:'Other note (optional)',mjTkLainP:'Write your own note',mjTkSimpan:n=>n?`Save ${n}`:'No ayah selected',mjTkOK:n=>`${n} saved to Notes`,mjTkBuang:n=>`${n} not saved yet. Close again to discard.`,mjBakiT:'Carried over',mjMalapT:j=>`Juz in progress · Juz ${j}`,mjMalapS:(a,n)=>`${a} of ${n} pages memorised`,mjMalapK:['Memorised','Today','Not yet'],mjCerahT:j=>`Clear juz map · Juz ${j}`,mjCerahS:(k,m,n)=>k?`${k} mistake${k>1?'s':''} on ${m} of ${n} pages`:`No mistakes noted on ${n} pages`,mjCerahK:['1 dot = 1 mistake'],mjCerahPil:'Choose a clear juz',mjCerahHI:'today',mjSalahN:n=>n?`${n} mistake${n>1?'s':''}`:'No mistakes',mjTiadaSalah:'No mistakes noted on this page.',mjLk:'Skip today',mjLkT:'Skipped',mjLkB:'Undo skip',mjStatT:'Revision stats',mjStatMg:'This week',mjStatBl:'This month',mjStatPr:'Daily average',mjStatS:'In pages. The average covers the last 30 days.',mjBacaS:'Record reading',
 mjRentak:'Finish the juz in',mjRentakN:n=>n===10?'2 weeks':'4 weeks',mjRentakS:n=>n===10?'10 pp. a week':'5 pp. a week',mjMgMula:'Start',mjMgIni:d=>`This week · ${d}`,mjMgDepan:d=>`Next week · ${d}`,mjDariMs:'Start from page',
 mjSusun:'Set up memorisation plan',mjSusunS:'This juz has no weekly plan yet.',mjSusunB:'Set up',mjSimpanJ:'Save plan',mjJadualOK:'Plan saved',mjUbahJ:'Edit plan',mjMgT:'This week',mjMgDT:'Next week',mjPratonton:'First week',
 mjJn:{baru:'First day for this block',ulang:k=>k>1?`Day ${k} for this block`:'Repeat this block',gabung:'Combine this week\'s pages',satu:'New page today',hujung:'Weekend review',ubah:'Changed by you',tinggal:'Pages not recorded yet'},
 mjTiadaH:'Nothing new',mjTiadaHari:'No memorisation today',mjIkutAsal:'Follow the plan',mjAnggar:d=>`Expected finish ${d}`,mjHariSiap:'Done',mjUbahHari:'Edit this day',mjHariOK:'Day changed',mjSimpanH:'Save',
 mjHU:'Saturday & Sunday for review',mjHUS:'No new pages at the weekend. Review every page of this juz you have memorised.',mjHUT:'review day',mjHURehat:d=>`Nothing new today. New pages continue ${d}.`,mjBdH:'Review day',
 mjRehat:'nothing new today',mjRehatS:d=>`Just review what you recently learned. Continues ${d}.`,mjMula:'Start schedule',
 mjKira:d=>d?`${d} juz in rotation. One round takes ${d} day${d>1?'s':''}.`:'No juz marked yet.',
 mjBaru:'New',mjBd:'Recently learned',mjUl:'Revision',ms:(a,b)=>a===b?`p. ${a}`:`pp. ${a}–${b}`,mushaf:(a,b)=>a===b?`mushaf ${a}`:`mushaf ${a}–${b}`,
 mjPenuh:'full juz',mjSep:{a:'first half',b:'second half'},mjSepT:{a:'First half',b:'Second half'},mjRekod:'Record',mjSiap:'Done',mjTanda:'Mark done',
 mjLemahN:n=>`${n} weak ayah${n>1?'s':''}`,
 mjHabis:'Done for today',mjTiadaT:'Nothing due today',mjNext:(j,d)=>`Next: Juz ${j}, ${d}.`,mjTinggal:n=>`${n} task${n>1?'s':''} left`,
 mjLama:n=>`Last revision was ${n} days ago.`,mjLain:'Record other reading',mjLainS:'Reading outside the schedule',
 mjSudah:'Recorded today',mjBatal:'Undo',mjBatalT:'Record undone',mjDatang:'Coming up',mjDatangT:'Next in rotation',
 mjNilai:['Not yet fluent','Fluent'],mjNilaiS:['again tomorrow','rotation moves on','other half tomorrow'],mjBagaimana:'How was your recitation?',mjBerapa:'How much did you read?',mjP1:'Full juz',mjP2:'Half',mjSepHint:'The other half continues tomorrow.',mjSemula:'Repeat, not yet fluent',mjSambung:'Continue the second half',mjSambungS:'If you have time today',
 mjSimpan:'Save record',mjTutup:'Close',mjSampai:'Memorised up to page',mjKurang:'Less',mjTambah:'More',mjTersimpan:'Record saved',
 mjMasuk:'First half joins the rotation',mjTamat:j=>`Juz ${j} memorised, alhamdulillah`,
 mjPilih:'Choose the next juz',mjPilihS:'No juz is being memorised.',mjLewat:d=>`Capped at 3 pages a day. At this pace you finish around ${d}.`,mjSasar:(n,d)=>`Target ${n} page${n>1?'s':''} today, finish ${d}`,
 mjDari:'From page',mjKe:'To',mjLog:'Saved to the calendar and stats. The rotation does not change.',
 mjAkhir:d=>`Last read ${d}`,mjBelumU:'Not read in the app yet',mjGil:n=>n===1?'Next in rotation':`Number ${n} in rotation`,mjLalu:n=>n===0?'today':n===1?'1 day ago':`${n} days ago`,mjProg:(a,b)=>`${a}/${b} pp.`,mjTamatP:d=>`Target finish ${d}`,
 mjUlangS:'Record reading',mjMulaH:'Start memorising this juz',mjGanti:j=>`This replaces Juz ${j}, now in progress. Its progress will be lost.`,mjTandaD:'Mark as clear',mjTukarT:'Change duration',mjBuang:'Remove from rotation',mjBuangY:'Tap again to remove',
 mjPetaS:'When each juz was last read.',mjKalS:(a,b)=>`Revised on ${a} of ${b} days`,mjLepas:'Previous month',mjDepan:'Next month',mjTiadaR:'No records on this day.',mjBebas:'Other reading',
 mjSandar:'Save a backup',mjSandarS:'Notes, schedule and scores in one file',mjHomeS:'Mark the juz you know and the app gives you one a day.',mjBuka:'View schedule',mjAda:'revised',mjEsok:'tomorrow',
 mjGantiImp:'This file contains a revision schedule. Replace the schedule on this phone?'}};

window.Murajaah=function(c){
const J=window.Jadual,{V,R,t,go,toast,esc,store,bindOpen}=c;
Object.assign(c.TX.ms,TX.ms);Object.assign(c.TX.en,TX.en);c.TABOF.murajaah='murajaah';
let s=J.bersih(store.get('mj',null))||J.kosong();
// bersih() membuang keadaan untuk batal; ambil semula untuk rekod yang dibuat hari ini (termasuk rekod bertarikh semalam yang dimasukkan hari ini).
const dibuatHariIni=l=>l.d===J.hari()||!!l.t&&J.hari(new Date(l.t))===J.hari();
{const o=store.get('mj',null);if(o&&Array.isArray(o.log)&&o.log.length===s.log.length)o.log.forEach((l,i)=>{if(l.lama&&dibuatHariIni(l))s.log[i].lama=l.lama})}
let pap='hari',jp='hari',blM=null,blP=null,kal=null,pilih=null,st=null,petaJ=null,rkM='mg',rkO=0;
const hi=()=>J.hari();
function simpan(){s.log.forEach(l=>{if(!dibuatHariIni(l))delete l.lama});store.set('mj',s);lencana()}

/* ---- muka surat & surah ---- */
const Q=()=>c.Q();
const p0=j=>c.pageOf(Q().js[j-1]);
// Juzuk 7 dan 26 bermula di tengah muka surat; muka surat itu milik kedua-dua juzuk.
const p1=j=>j===30?604:c.pageOf(Q().js[j]-1);
const nMs=j=>p1(j)-p0(j)+1;
J.setN(j=>nMs(j));
J.setSoal(j=>lemah(j,1,nMs(j)).length>0);
function surahAsal(j,a,b){const q=Q(),w0=Math.max(q.js[j-1],q.ps[p0(j)+a-2]),pe=p0(j)+b,w1=Math.min(j<30?q.js[j]:q.w.length,pe<=604?q.ps[pe-1]:q.w.length)-1;
  const n=w=>c.ub(q.ss,w),x=n(w0),y=n(w1);return x===y?c.sName(x):`${c.sName(x)} – ${c.sName(y)}`}
// Sempang tak putus supaya nama seperti Al-Baqarah tidak terpotong di hujung baris.
const surah=(...x)=>surahAsal(...x).replace(/-/g,'\u2011');
const mush=(j,a,b)=>t('mushaf',p0(j)+a-1,p0(j)+b-1);
// Ikut kedudukan ayat dalam mushaf.
const lemah=(j,a,b)=>c.live().filter(n=>{const w=Q().as[c.gIdx(n.surah,n.ayah)],p=c.pageOf(w)-p0(j)+1;return c.juzOf(w)===j&&p>=a&&p<=b}).sort((x,y)=>c.gIdx(x.surah,x.ayah)-c.gIdx(y.surah,y.ayah));
function tk(d,pendek){const h=hi(),b=J.beza(h,d);if(b===0)return t('today').toLowerCase();if(b===1)return t('mjEsok');const [,m,x]=d.split('-').map(Number),w=new Date(d+'T12:00:00').getDay();return `${pendek?'':t('days')[w]+' '}${x} ${t('mon')[m-1]}`}

/* ---- helaian bawah ---- */
let dlg=null;
function tutup(){if(dlg){const d=dlg;dlg=null;d.close();d.remove()}}
function helai(tajuk,isi){tutup();dlg=document.createElement('dialog');dlg.className='hl';dlg.setAttribute('aria-label',tajuk);
  dlg.innerHTML=`<div class="hl-in"><div class="hl-t"><h2>${esc(tajuk)}</h2><button class="hl-x" aria-label="${t('mjTutup')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${isi}</div>`;
  document.body.appendChild(dlg);const d=dlg;d.querySelector('.hl-x').onclick=tutup;d.onclick=e=>{if(e.target===d)tutup()};d.oncancel=e=>{e.preventDefault();tutup()};d.showModal();return d}
// Dua catatan pada ayat yang sama dikira satu ayat lemah.
const nAyat=L=>new Set(L.map(n=>n.surah+':'+n.ayah)).size;
// Tiga perkataan pertama ayat, supaya ayat dikenali tanpa membuka catatan.
const awalAyat=n=>`<span class="aw dn-a" dir="rtl" lang="ar">${c.ayHead(c.gIdx(n.surah,n.ayah),3)}</span>`;
function notaHTML(L){return L.length?`<div class="sect">${t('mjLemahN',nAyat(L))}</div><div class="group">${L.slice(0,12).map(n=>`<button class="dn" data-nota="${esc(n.id)}"><span><b>${esc(c.sName(n.surah))} : ${n.ayah}${c.kaliHTML(n)}</b>${awalAyat(n)}<small class="dn-s" dir="auto">${esc(n.perkataan||c.katName(n.kategori))}</small></span><em class="chev" aria-hidden="true">›</em></button>`).join('')}</div>`:''}
// balik: fungsi untuk buka semula helai ini bila pengguna tekan kembali dari catatan.
const kembali=f=>({r:'murajaah',l:t('tabMj'),f});
function ikatNota(d,balik){d.querySelectorAll('[data-nota]').forEach(b=>b.onclick=()=>{const id=b.dataset.nota;tutup();c.bukaNota(id,balik&&kembali(balik))})}
// ks = apa yang baru berlaku, untuk gerakan selepas skrin dilukis semula (lihat gerak()).
const lepas=(m,ks)=>{const s0=stk0,f0=fHari;if(ks&&ks.peta)pap='peta';simpan();tutup();toast(m||t('mjTersimpan'));c.render(!(ks&&ks.peta));ks&&gerak(ks,s0,f0)};

/* ---- pengukur muka surat: bar meninggi, slide hingga muka surat terakhir yang diulang ---- */
// v = muka surat terakhir yang dipilih (dari-1 = belum pilih). ubah(v) dipanggil setiap kali berubah.
function palang(el,juz,dari,ke,ubah,v0){
  const n=ke-dari+1,w=el.querySelector('.pb'),bar=w.querySelector('.pb-b');let v=v0>=dari&&v0<=ke?v0:dari-1;
  bar.innerHTML=Array.from({length:n},(_,i)=>'<i></i>').join('');
  w.querySelector('.pb-k').innerHTML=`<span>${dari}</span><span>${ke}</span>`;
  const lukis=()=>{bar.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',dari+i<=v));
    w.setAttribute('aria-valuenow',Math.max(v,dari-1));w.setAttribute('aria-valuetext',v<dari?t('mjSlide'):t('ms',dari,v));ubah(v)};
  const dariX=x=>{const r=bar.getBoundingClientRect(),i=Math.floor((x-r.left)/r.width*n);return dari+Math.max(-1,Math.min(n-1,i))};
  let tekan=false;
  w.onpointerdown=e=>{tekan=true;w.setPointerCapture(e.pointerId);v=dariX(e.clientX);lukis()};
  w.onpointermove=e=>{if(tekan){const x=dariX(e.clientX);if(x!==v){v=x;lukis()}}};
  w.onpointerup=w.onpointercancel=()=>{tekan=false};
  w.onkeydown=e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){v=Math.max(dari-1,Math.min(ke,v+k))}else if(e.key==='Home')v=dari-1;else if(e.key==='End')v=ke;else return;e.preventDefault();lukis()};
  lukis()}
const palangHTML=(dari,ke)=>`<div class="pb" role="slider" tabindex="0" aria-label="${t('mjSlide')}" aria-valuemin="${dari-1}" aria-valuemax="${ke}"><div class="pb-b"></div><div class="pb-k"></div></div>`;
// Rekod ulangan (juzuk cerah) atau hafalan (juzuk malap, k='baru'): x = tugas {k, juz, dari, ke}
function hBaca(x,v0){
  const j=x.juz;let v=x.dari-1;
  const d=helai(`${t(x.k==='semalam'?'smT':x.k==='baru'?'mjBaru':x.k==='baki'?'mjBakiT':x.k==='khas'?'mjKhasL':'mjUl')} · ${t('juzN',j)}`,`<p class="pb-t" aria-live="polite"><b></b><small></small></p>${palangHTML(x.dari,x.ke)}
    <button class="btn" id="hl-ok" disabled>${t('mjSimpan')}</button><button class="btn ghost" id="hl-tk" style="margin-top:10px">${t('mjTk')}</button><div id="hl-n"></div>`);
  const g=i=>d.querySelector('#'+i);
  palang(d,j,x.dari,x.ke,y=>{v=y;const ada=v>=x.dari;g('hl-ok').disabled=!ada;
    d.querySelector('.pb-t b').textContent=ada?t('ms',x.dari,v):t('ms',x.dari,x.ke);
    d.querySelector('.pb-t small').textContent=ada?`${t('mjBilMs',v-x.dari+1)} · ${mush(j,x.dari,v)} · ${surah(j,x.dari,v)}`:t('mjSlide');
    g('hl-n').innerHTML=notaHTML(lemah(j,x.dari,ada?v:x.ke));ikatNota(d,()=>hBaca(x,v))},v0);
  g('hl-ok').onclick=()=>{if(x.k==='semalam'){if(J.jawabSemalam(s,v,hi()))lepas('',{});return}const ks=kesanRekod(x,v);if(x.k==='khas'){if(J.rekodKhas(s,x.id,v,hi()))lepas('',ks);return}if(x.k!=='baru'){if(J.rekodBaca(s,x.k,j,v,hi()))lepas('',ks);return}
    const r=J.rekodHafal(s,hi(),undefined,v);if(r)lepas(r.tamat?t('mjTamat',j):r.separuh?t('mjMasuk'):'',r.tamat?{peta:j,asal:'hafal'}:ks)};
  g('hl-tk').onclick=()=>{const v1=v;hTanda(j,x.dari,v>=x.dari?v:x.ke,()=>hBaca(x,v1))}}
// Tambah Catatan selepas membaca mushaf sendiri: pilih muka surat, tekan ayat pada mushaf, pilih jenis atau tulis catatan sendiri,
// kemudian simpan sekali gus. balik() membuka semula helaian rekod.
function hTanda(j,dari,ke,balik){
  const T=new Map(),teks=new Map();let m=dari,kini=null,amaran=0; // T: ayat ditanda → jenis; teks: ayat → catatan lain
  const d=helai(`${t('mjTk')} · ${t('juzN',j)}${ke>dari?'':` · ${t('ms',dari,dari)}`}`,`<p class="sub">${t(ke>dari?'mjTkS':'mjTkS1')}</p><div class="tk-p"${ke>dari?'':' hidden'} role="group">${Array.from({length:ke-dari+1},(_,i)=>`<button data-m="${dari+i}">${dari+i}<i></i></button>`).join('')}</div>
    <div id="tk-i"></div><div class="tk-f"><p id="tk-w" role="alert"></p><div id="tk-k"></div><button class="btn" id="tk-ok"></button></div>`);
  d.classList.add('tk');const g=i=>d.querySelector('#'+i),ps=x=>p0(j)+x-1;
  const ayat=x=>{const A=Q().as,a=Q().ps[ps(x)-1],b=ps(x)<604?Q().ps[ps(x)]:Infinity;return A.map((_,i)=>i).filter(i=>A[i]<b&&(i+1<A.length?A[i+1]:Infinity)>a)};
  // Ayat yang sudah bercatatan: tunjuk catatan itu; jenis dan teksnya kekal, jadi tiada pilihan jenis.
  const jenis=i=>{const n=c.adaNota(i);return n?`<div class="ada-n"><span dir="auto">${esc([c.katName(n.kategori),n.perkataan].filter(Boolean).join(' · '))}</span><small>${t('adaS',c.kaliN(n)+1)}</small></div>`
    :`<div class="tk-c" role="group">${c.KAT.map(k=>`<button data-k="${esc(k)}" data-g="${i}" aria-pressed="${T.get(i)===k}">${esc(c.katName(k))}</button>`).join('')}</div>`};
  const tekan=i=>{if(T.has(i)&&kini===i){T.delete(i);kini=null}else{if(!T.has(i))T.set(i,'Perkataan');kini=i}segar();
    // Panel bawah membesar bila ayat dipilih: pastikan ayat itu tidak terlindung di belakangnya.
    const L=[...d.querySelectorAll('.tk-m .kini')].map(e=>e.getBoundingClientRect()),f=d.querySelector('.tk-f').getBoundingClientRect().top,y=L.length?Math.max(...L.map(r=>r.bottom)):0;if(y>f-8)d.scrollTop+=y-f+8};
  function segar(){
    d.querySelectorAll('[data-m]').forEach(b=>{const x=+b.dataset.m;b.setAttribute('aria-pressed',x===m);b.classList.toggle('ada',ayat(x).some(i=>T.has(i)))});
    g('tk-i').querySelectorAll('span[data-g]').forEach(e=>{const i=+e.dataset.g;e.classList.toggle('slh',T.has(i));e.classList.toggle('kini',i===kini);e.classList.toggle('pnh',!!c.adaNota(i))});
    g('tk-k').innerHTML=kini!==null&&T.has(kini)?`<b>${esc(c.sName(c.surOf(kini)))} : ${c.ayNo(kini)}</b>${jenis(kini)}<label class="f" for="tk-t">${t('mjTkLain')}</label><textarea id="tk-t" class="nta" dir="auto" rows="1" placeholder="${t('mjTkLainP')}">${esc(teks.get(kini)||'')}</textarea>`:'';
    const w=g('tk-t');if(w){const i=kini;w.oninput=()=>{teks.set(i,w.value);c.grow(w)};if(w.value)c.grow(w)}
    g('tk-w').textContent='';amaran=0;g('tk-ok').disabled=!T.size;g('tk-ok').textContent=t('mjTkSimpan',T.size)}
  async function buka(){kini=null;d.scrollTop=0;g('tk-i').innerHTML='<div class="tk-m"></div>';segar();await c.showPage(g('tk-i').firstChild,ps(m),-1);segar()}
  d.addEventListener('click',e=>{const b=e.target.closest('button,span[data-g]');if(!b||!d.contains(b))return;const w=b.dataset;
    if(w.m){m=+w.m;buka()}else if(w.k){T.set(+w.g,w.k);segar()}else if(w.g)tekan(+w.g)});
  g('tk-ok').onclick=()=>{const n=T.size;c.tandaNota([...T].map(([gi,kat])=>({gi,kat,kata:(teks.get(gi)||'').trim()})));balik();
    // Toast tersorok di belakang helaian, jadi pengesahan ditulis pada butang.
    const b=dlg&&dlg.querySelector('#hl-tk');b&&(b.textContent='✓ '+t('mjTkOK',n))};
  // Tutup = kembali ke helaian rekod. Tanda yang belum disimpan tidak dibuang tanpa amaran.
  const tutupTk=()=>{if(T.size&&amaran!==T.size){amaran=T.size;g('tk-w').textContent=t('mjTkBuang',T.size);return}balik()};
  d.querySelector('.hl-x').onclick=tutupTk;d.onclick=e=>{if(e.target===d)tutupTk()};d.oncancel=e=>{e.preventDefault();tutupTk()};
  buka()}
function hLain(j0){
  let j=j0||s.gilir[0]||(s.plan?s.plan.juz:1),a=1,b=1,tr=hi();
  // Tarikh bacaan: hari ini atau hari sebelumnya (contoh terlupa rekod semalam). Hari terlepas dikira semula dalam streak.
  const d=helai(t('mjLain'),`<p class="f">${t('mjTarikhB')}</p><div id="ldr"></div><div id="lb"></div>`);
  rodaTarikh(d.querySelector('#ldr'),tr,J.tambah(hi(),-60),hi(),x=>{tr=x});
  const lukis=()=>{const n=nMs(j);a=Math.min(a,n);b=Math.min(Math.max(a,b),n);const pil=(x,y,v)=>Array.from({length:y-x+1},(_,i)=>`<option${v===x+i?' selected':''}>${x+i}</option>`).join('');
    d.querySelector('#lb').innerHTML=`<label class="f" for="lj">${t('juz')}</label><select id="lj">${pil(1,30,j)}</select><div class="row"><div><label class="f" for="la">${t('mjDari')}</label><select id="la">${pil(1,n,a)}</select></div><div><label class="f" for="lk">${t('mjKe')}</label><select id="lk">${pil(a,n,b)}</select></div></div>
    <p class="sub stp-s">${mush(j,a,b)} · ${esc(surah(j,a,b))}</p><button class="btn" id="hl-ok">${t('mjSimpan')}</button>`;
    const g=i=>d.querySelector('#'+i);g('lj').onchange=e=>{j=+e.target.value;a=1;b=1;lukis()};g('la').onchange=e=>{a=+e.target.value;lukis()};g('lk').onchange=e=>{b=+e.target.value;lukis()};
    g('hl-ok').onclick=()=>{const r=J.rekodBebas(s,j,a,b,tr,undefined,hi());lepas(r&&r.jenis==='ulang'?t('mjSambungU',j):tr===hi()?'':t('mjTersimpanP',tk(tr)),{})}};
  lukis()}
/* ---- jadual hafalan mingguan ---- */
// Label hanya untuk hari gabung, hujung minggu dan hari yang diubah; hari blok biasa tiada label.
const jnTxt=h=>['gabung','hujung','ubah','tinggal','semula'].includes(h.jenis)?t('mjJn')[h.jenis]:'';
const tkPenuh=d=>{const [,m,x]=d.split('-').map(Number),w=new Date(d+'T12:00:00').getDay();return `${t('days')[w]} ${x} ${t('mon')[m-1]}`};
const pilihan=(x,y,v)=>Array.from({length:y-x+1},(_,i)=>`<option value="${x+i}"${v===x+i?' selected':''}>${x+i}</option>`).join('');
// Borang susun: rentak 5/10/20, minggu mula, muka surat mula, dan pratonton minggu pertama. o = {j, n, m, a, p}
const susunHTML=()=>`<div class="sj"><p class="nl-q">${t('mjRentak')}</p><div class="seg tp" role="group" aria-label="${t('mjRentak')}">${J.RENTAK.map(p=>`<button type="button" data-rt="${p}">${t('mjRentakN',p)}<small>${t('mjRentakS',p)}</small></button>`).join('')}</div>
  <div class="row"><div><label class="f" for="sjm">${t('mjMgMula')}</label><select id="sjm"></select></div><div><label class="f" for="sja">${t('mjDariMs')}</label><select id="sja"></select></div></div>
  <p class="sect">${t('mjPratonton')}</p><div class="group sjp"></div></div>`;
// o.hj = muka surat Sabtu (5) / Ahad (6) yang ditetapkan sendiri untuk minggu pertama; kosong = ikut templat.
function ikatSusun(el,o,ubah){
  const e=el.querySelector('.sj'),h=hi(),m0=J.isnin(h),m1=J.tambah(m0,7),mm=e.querySelector('#sjm'),aa=e.querySelector('#sja');o.hj=o.hj||{};
  mm.innerHTML=[[m0,'mjMgIni'],[m1,'mjMgDepan']].map(([m,k])=>`<option value="${m}"${o.m===m?' selected':''}>${t(k,tk(m,1))}</option>`).join('');
  const lukis=()=>{e.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rt===o.p));aa.innerHTML=pilihan(1,o.n,o.a);
    e.querySelector('.sjp').innerHTML=Array.from({length:7},(_,i)=>{const x=J.templat(o.a,o.p,o.n,i),d=J.tambah(o.m,i),j=o.hj[i];
      if(i>4&&x){const [a,b]=j||[x.dari,x.ke];return `<div class="lg sjh"><span><b>${tkPenuh(d)}</b><small>${t('mjJn').hujung}${j?' · '+t('mjJn').ubah.toLowerCase():''}</small></span>
        <div class="row"><div><label class="f" for="h${i}a">${t('mjDari')}</label><select id="h${i}a" data-hj="${i}" data-x="0">${pilihan(1,o.n,a)}</select></div><div><label class="f" for="h${i}b">${t('mjKe')}</label><select id="h${i}b" data-hj="${i}" data-x="1">${pilihan(a,o.n,Math.max(a,b))}</select></div></div></div>`}
      const lbl=x?jnTxt(x):'';return `<div class="lg"><span><b>${tkPenuh(d)}</b><small>${x?t('juzN',o.j)+' · '+t('ms',x.dari,x.ke):t('mjTiadaH')}</small></span>${lbl?`<em class="lt">${lbl}</em>`:''}</div>`}).join('');
    e.querySelectorAll('[data-hj]').forEach(sl=>sl.onchange=()=>{const i=+sl.dataset.hj,x=J.templat(o.a,o.p,o.n,i),v=(o.hj[i]||[x.dari,x.ke]).slice();v[+sl.dataset.x]=+sl.value;v[1]=Math.max(v[0],v[1]);
      o.hj[i]=v[0]===x.dari&&v[1]===x.ke?undefined:v;if(!o.hj[i])delete o.hj[i];lukis();e.querySelector('#'+sl.id).focus()});ubah(o)};
  e.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{o.p=+b.dataset.rt;o.hj={};lukis()});
  mm.onchange=()=>{o.m=mm.value;lukis()};aa.onchange=()=>{o.a=+aa.value;o.hj={};lukis()};lukis()}
// Simpan muka surat hujung minggu yang ditetapkan sendiri sebagai hari yang diubah.
const simpanHujung=o=>Object.entries(o.hj||{}).forEach(([i,v])=>J.ubahHari(s,J.tambah(o.m,+i),v));
// Minggu mula asal: minggu ini pada Isnin-Khamis, minggu depan pada Jumaat-Ahad.
const mingguAsal=()=>{const h=hi();return J.tambah(J.isnin(h),J.hk(h)>=4?7:0)};
function hSusun(j){
  const p=s.plan,sama=p&&p.juz===j,n=nMs(j),m=mingguAsal(),w=sama?J.minggu(p,m):null;
  const o={j,n,m,p:w?w.p:(sama&&p.minggu.length?p.minggu[p.minggu.length-1].p:10),a:w&&w.a<=n?w.a:sama?(J.belumMs(p)||[n])[0]:1},a0=o.a;
  const d=helai(`${t('juzN',j)} · ${t(sama?'mjUbahJ':'mjMulaH')}`,`${p&&!sama&&p.siap?`<p class="fine warn">${t('mjGanti',p.juz)}</p>`:''}${susunHTML()}<button class="btn" id="hl-ok">${t(sama?'mjSimpanJ':'mjMulaH')}</button>`);
  ikatSusun(d,o,()=>{});
  d.querySelector('#hl-ok').onclick=()=>{if(sama)J.susun(s,o.m,o.a,o.p,o.a!==a0);else J.rancang(s,j,n,o.m,o.a,o.p);simpanHujung(o);pap='hari';lepas(t('mjJadualOK'))}}
// Ubah satu hari: muka surat lain, atau tiada hafalan.
function hHari(dt){
  const p=s.plan,n=p.n,h=J.hafal(s,dt,dt===hi())||{},u=(p.ubah||{})[dt];let a=h.dari||Math.max(1,p.siap),b=h.ke||a;
  const d=helai(`${tkPenuh(dt)} · ${t('juzN',p.juz)}`,'<div id="hh"></div>');
  const lukis=()=>{b=Math.max(a,b);d.querySelector('#hh').innerHTML=`<div class="row"><div><label class="f" for="ha">${t('mjDari')}</label><select id="ha">${pilihan(1,n,a)}</select></div><div><label class="f" for="hb">${t('mjKe')}</label><select id="hb">${pilihan(a,n,b)}</select></div></div>
    <p class="sub stp-s">${mush(p.juz,a,b)} · ${esc(surah(p.juz,a,b))}</p><button class="btn" id="hl-ok">${t('mjSimpanH')}</button>
    <button class="btn ghost" id="h0" style="margin-top:10px">${t('mjTiadaHari')}</button>${u&&!p.ai?`<button class="link" id="hx" style="margin-top:12px">${t('mjIkutAsal')}</button>`:''}`;
    const g=i=>d.querySelector('#'+i);g('ha').onchange=e=>{a=+e.target.value;lukis()};g('hb').onchange=e=>{b=+e.target.value;lukis()};
    g('hl-ok').onclick=()=>{J.ubahHari(s,dt,[a,b]);lepas(t('mjHariOK'))};g('h0').onclick=()=>{J.ubahHari(s,dt,[0,0]);lepas(t('mjHariOK'))};g('hx')&&(g('hx').onclick=()=>{J.ubahHari(s,dt,null);lepas(t('mjHariOK'))})};
  lukis()}
// Butiran satu hari (minggu & bulan): hafalan, ulangan giliran dan rancangan khusus, setiap satu dengan titik jenisnya.
function hariRows(d){
  const p=s.plan,h=hi(),x={d,...(J.hafal(s,d,d===h)||{})},rows=[];
  if(p){const isi=x.rehat||x.perlu?t(x.perlu?'mjSusunS':'mjTiadaH'):[`${t('juzN',p.juz)} · ${t('ms',x.dari,x.ke)}`,jnTxt(x)].filter(Boolean).join(' · ');
    rows.push(`<button class="jr2 hd" data-hd="${d}"><i class="t-h" aria-hidden="true"></i><span><small>${t('mjBaru')}</small><b>${isi}</b></span>${!x.rehat&&x.siap?`<i class="jr2-ok" role="img" aria-label="${t('mjSiap')}">${CK}</i>`:`<em class="lt">${t('mjUbahL')}</em>`}</button>`)}
  // Tarikh akan datang yang gilirannya ditetapkan: boleh dikembalikan ikut turutan.
  const gt=d>h&&d in(s.tt||{}),UL=J.ulangPada(s,h,d);
  if(gt)rows.push(`<button class="jr2 hd" data-gt="${d}"><i class="t-u" aria-hidden="true"></i><span><small>${t('gtT')}</small><b>${UL.length?t('juzN',UL[0])+' · '+t('ms',1,J.status(s,UL[0])==='hafal'?Math.floor(nMs(UL[0])/2):nMs(UL[0])):t('aiGk')}</b></span><em class="lt">${t('mjUbahL')}</em></button>`);
  else UL.forEach(j=>{const L=s.log.filter(l=>l.d===d&&l.jenis==='ulang'&&l.juz===j),isi=L.length?L.map(l=>t('ms',l.dari,l.ke)).join(', '):t('ms',1,J.status(s,j)==='hafal'?Math.floor(nMs(j)/2):nMs(j));
    rows.push(`<div class="jr2"><i class="t-u" aria-hidden="true"></i><span><small>${t('mjUlangL')}</small><b>${t('juzN',j)} · ${isi}</b></span>${L.some(l=>l.habis)?`<i class="jr2-ok" role="img" aria-label="${t('mjSiap')}">${CK}</i>`:''}</div>`)});
  J.khasPada(s,d).forEach(k=>rows.push(khasRow(k,1)));
  J.tebukPada(s,d).forEach(e=>rows.push(`<button class="jr2 hd" data-tb="${esc(e.id)}"><i class="t-b" aria-hidden="true"></i><span><small>${t('tbT')}</small><b>${t('juzN',e.juz)} · ${t('tbN',e.bil)}</b></span>${e.siap?`<i class="jr2-ok" role="img" aria-label="${t('mjSiap')}">${CK}</i>`:`<em class="lt">${t('mjUbahL')}</em>`}</button>`));
  return rows.join('')||`<p class="jk0">${IKAL}<span>${t('mjTiadaRc')}</span></p>`}
// Titik penanda hari: hafalan (hijau), ulangan (emas), rancangan khusus (biru), dan tanda siap.
function tandaHari(d){const p=s.plan,h=hi(),y=J.hafal(s,d,d===h)||{},ada=p&&!y.rehat&&!y.perlu,ul=J.ulangPada(s,h,d).length,kh=J.khasPada(s,d).length,tb=J.tebukPada(s,d).length,sudah=d<=h&&J.logHari(s,d).length;
  return `<span class="wk-t">${ada?'<i class="t-h"></i>':''}${ul?'<i class="t-u"></i>':''}${kh?'<i class="t-k"></i>':''}${tb?'<i class="t-b"></i>':''}${sudah?`<i class="t-ok">${CK}</i>`:''}</span>`}
const tandaLeg=()=>`<div class="jleg">${['t-h','t-u','t-k'].map((k,i)=>`<span><i class="${k}"></i>${t('mjTanda3')[i]}</span>`).join('')}${(s.tb||[]).length?`<span><i class="t-b"></i>${t('tbT')}</span>`:''}<span><i class="t-ok">${CK}</i>${t('stkAda')}</span></div>`;
// Tarikh penuh dengan koma: "Isnin, 21 Dis".
const tgl=d=>{const [,m,x]=d.split('-').map(Number),w=new Date(d+'T12:00:00').getDay();return `${t('days')[w]}, ${x} ${t('mon')[m-1]}`};
// Tindakan di bawah kalendar minggu & bulan: tambah rancangan, dan senarai rancangan akan datang (ubah/padam).
function aksiRancang(){const n=J.khasSemua(s,hi()).length;
  return `<button class="addq ak" data-mj="khas"><i aria-hidden="true">${c.IC.book}</i><span><b>${t('mjKhasTambah')}</b><small>${t('mjKhasTambahS')}</small></span><em aria-hidden="true">+</em></button>
  ${aiKad()}
  ${n?`<button class="jmore" data-mj="rcs">${t('mjRcN',n)}<em class="chev" aria-hidden="true">›</em></button>`:''}`}
function hRancangan(){const L=J.khasSemua(s,hi());
  const d=helai(t('mjKhasT'),`<p class="sub">${t('mjKhasS')}</p>${L.length?`<div class="group">${L.map(k=>khasRow(k)).join('')}</div>`:`<p class="kos">${t('mjKhasKos')}</p>`}`);
  d.querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>hKhas(b.dataset.rk))}
// Jadual minggu: kalendar tujuh hari yang padat (boleh undur/maju minggu), dan tugas hari yang dipilih sahaja.
let pilihM=null,mgO=0;
function mingguHTML(){
  const p=s.plan,h=hi(),m0=J.isnin(h),depan=p&&p.minggu.length&&!J.minggu(p,h)&&p.minggu[0].m>h,m=J.tambah(depan?p.minggu[0].m:m0,7*mgO);
  if(!pilihM||J.isnin(pilihM)!==m)pilihM=m===m0?h:m;
  const H=Array.from({length:7},(_,i)=>J.tambah(m,i)),[,ma,da]=m.split('-').map(Number),[,mb,db]=H[6].split('-').map(Number),M=t('mon');
  const jul=ma===mb?`${da}–${db} ${M[mb-1]}`:`${da} ${M[ma-1]} – ${db} ${M[mb-1]}`,b=J.beza(m0,m)/7;
  const tj=b===0?t('mjJMT'):b===1?t('mjJDT'):b===-1?t('mjJLT'):t('mjJBT',jul);
  const hari=H.map(d=>{const [,,dd]=d.split('-').map(Number);
    return `<button class="wk-d${d===h?' kini':''}${d<h?' lalu':''}" data-wd="${d}" aria-pressed="${d===pilihM}" aria-label="${tkPenuh(d)}"><small>${t('dayS')[(J.hk(d)+1)%7]}</small><b>${dd}</b>${tandaHari(d)}</button>`}).join('');
  return `<div class="jh row"><h2>${tj}</h2>${p&&p.minggu.length?`<button class="link" data-mj="susun">${t('mjUbahJ')}</button>`:''}</div>
  <div class="jcal"><div class="jnav"><button class="iconbtn" data-mgn="-1" aria-label="${t('mjMgSblm')}">‹</button><b>${jul}</b><button class="iconbtn" data-mgn="1" aria-label="${t('mjMgSlps')}">›</button></div>
  <div class="wk-r">${hari}</div></div>${tandaLeg()}
  <div class="jday"><p class="jday-h">${tgl(pilihM)}</p>${hariRows(pilihM)}</div>${aksiRancang()}`}
// Jadual sebulan (Isnin dahulu): tekan tarikh untuk butiran hari itu di bawah kalendar.
function bulanHTML(){
  const h=hi();if(!blM)blM=h.slice(0,7);if(!blP||blP.slice(0,7)!==blM)blP=blM===h.slice(0,7)?h:blM+'-01';
  const [y,m]=blM.split('-').map(Number),n=new Date(y,m,0).getDate(),w0=J.hk(blM+'-01'),p=s.plan;
  const ds=Array.from({length:n},(_,i)=>`${blM}-${String(i+1).padStart(2,'0')}`);
  return `<div class="jh row"><h2>${t('mjJBT',`${t('mon')[m-1]} ${y}`)}</h2>${p&&p.minggu.length?`<button class="link" data-mj="susun">${t('mjUbahJ')}</button>`:''}</div>
  <div class="jcal"><div class="jnav"><button class="iconbtn" data-bln="-1" aria-label="${t('mjLepas')}">‹</button><b>${t('mon')[m-1]} ${y}</b><button class="iconbtn" data-bln="1" aria-label="${t('mjDepan')}">›</button></div>
  <div class="wk-r bl">${[1,2,3,4,5,6,0].map(i=>`<span class="kh">${t('dayS')[i]}</span>`).join('')}${'<span></span>'.repeat(w0)}${ds.map((d,i)=>`<button class="wk-d bl-d${d===h?' kini':''}${d<h?' lalu':''}" data-bd="${d}" aria-pressed="${d===blP}" aria-label="${tkPenuh(d)}"><b>${i+1}</b>${tandaHari(d)}</button>`).join('')}</div></div>${tandaLeg()}
  <div class="jday"><p class="jday-h">${tgl(blP)}</p>${hariRows(blP)}</div>${aksiRancang()}`}
// Rancangan khusus: satu baris dengan titik biru. hari=1 bila dalam butiran hari (tanpa tarikh).
function khasRow(k,hari){const tj=`${t('juzN',k.juz)} · ${t('ms',k.dari,k.ke)}`,pr=k.baca>=k.dari&&!k.siap?' · '+t('mjLagi',k.ke-k.baca):'';
  return `<button class="jr2 hd" data-rk="${esc(k.id)}"><i class="t-k" aria-hidden="true"></i><span><small>${hari?t('mjKhasL'):tkPenuh(k.d)}${pr}</small><b>${tj}</b></span>${k.siap?`<i class="jr2-ok" role="img" aria-label="${t('mjSiap')}">${CK}</i>`:`<em class="lt">${t('mjUbahL')}</em>`}</button>`}
function hGilir(d){const k=helai(t('gtT'),`<p class="sub">${tkPenuh(d)} · ${s.tt[d]?t('juzN',s.tt[d]):t('aiGk')}</p><button class="btn ghost" id="gt-x">${t('gtB')}</button>`);
  k.querySelector('#gt-x').onclick=()=>{J.lepasGilir(s,d);lepas(t('gtOK'))}}
function hTebuk(id){const e=(s.tb||[]).find(y=>y.id===id);if(!e)return;const lagi=s.tb.filter(y=>y.juz===e.juz&&!y.siap).length;
  const d=helai(t('tbH'),`<p class="sub">${tkPenuh(e.d)} · ${t('juzN',e.juz)} · ${t('tbN',e.bil)}</p>${e.siap?'':`<button class="btn ghost" id="tb-x">${t('tbBuang')}</button>${lagi>1?`<button class="link del" id="tb-s" style="margin-top:12px">${t('tbBuangS',e.juz)}</button>`:''}`}`);
  [['#tb-x',0],['#tb-s',1]].forEach(([q,semua])=>{const b=d.querySelector(q);b&&(b.onclick=()=>{J.tebukBuang(s,id,semua);lepas(t('tbBuangOK'))})})}
// Roda tarikh gaya iOS: tiga lajur (hari, bulan, tahun) yang di-scroll dan berhenti tepat pada satu pilihan.
// Tarikh dihadkan antara min dan max ('YYYY-MM-DD'); ubah(d) dipanggil setiap kali pilihan berubah.
function rodaTarikh(el,d0,min,max,ubah){
  const H=40,y0=+min.slice(0,4),y1=+max.slice(0,4),M=t('mon'),pad=n=>String(n).padStart(2,'0');
  let [y,m,dd]=d0.split('-').map(Number);
  el.innerHTML=`<div class="rd" role="group" aria-label="${t('mjTarikh')}"><i class="rd-p" aria-hidden="true"></i>${[['d','rdHari'],['m','rdBulan'],['y','rdTahun']].map(([k,l])=>`<div class="rd-c"><div class="rd-w" data-k="${k}" tabindex="0" role="spinbutton" aria-label="${t(l)}"></div><small>${t(l)}</small></div>`).join('')}</div><p class="rd-t" aria-live="polite"></p>`;
  const W={},L={};el.querySelectorAll('.rd-w').forEach(w=>W[w.dataset.k]=w);
  const nH=()=>new Date(y,m,0).getDate();
  // Hanya pilihan yang sah dipaparkan (contoh: tiada hari esok bila max = hari ini), jadi roda tidak perlu melantun balik.
  const [,m0,d0x]=min.split('-').map(Number),[,m1,d1x]=max.split('-').map(Number),jl=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const senarai=k=>k==='d'?jl(y===y0&&m===m0?d0x:1,y===y1&&m===m1?Math.min(d1x,nH()):nH()):k==='m'?jl(y===y0?m0:1,y===y1?m1:12):jl(y0,y1);
  const nilai=k=>k==='d'?dd:k==='m'?m:y,teks=(k,v)=>k==='m'?M[v-1].toUpperCase():v;
  // Tanda pilihan tengah: hanya bila indeks berubah, sekali setiap bingkai (elak kerja berat semasa scroll).
  const S={},tanda=k=>{const i=Math.round(W[k].scrollTop/H);if(S[k]===i)return;const B=W[k].children;if(B[S[k]])B[S[k]].classList.remove('on');if(B[i])B[i].classList.add('on');S[k]=i};
  const isi=k=>{L[k]=senarai(k);S[k]=-1;W[k].innerHTML=L[k].map((v,i)=>`<button type="button" tabindex="-1" data-i="${i}">${teks(k,v)}</button>`).join('');
    W[k].querySelectorAll('button').forEach(b=>b.onclick=()=>W[k].scrollTo({top:+b.dataset.i*H,behavior:'smooth'}))};
  const letak=(k,licin)=>{const i=Math.max(0,L[k].indexOf(nilai(k)));W[k].scrollTo({top:i*H,behavior:licin?'smooth':'auto'});
    W[k].setAttribute('aria-valuetext',teks(k,nilai(k)));tanda(k)};
  const papar=()=>{const x=`${y}-${pad(m)}-${pad(dd)}`,w=new Date(x+'T12:00:00').getDay();el.querySelector('.rd-t').textContent=`${t('days')[w]}, ${dd} ${M[m-1]} ${y}${x===hi()?' · '+t('today').toLowerCase():''}`;ubah(x)};
  // Selepas satu lajur berhenti: betulkan hari dalam bulan, hadkan kepada min..max, dan selaraskan lajur lain.
  const tetap=k=>{const i=Math.round(W[k].scrollTop/H),v=L[k][Math.max(0,Math.min(L[k].length-1,i))];
    if(k==='d')dd=v;else if(k==='m')m=v;else y=v;
    if(dd>nH())dd=nH();
    let x=`${y}-${pad(m)}-${pad(dd)}`;if(x<min)x=min;if(x>max)x=max;[y,m,dd]=x.split('-').map(Number);
    // Bina semula lajur bulan/hari jika julat sahnya berubah, dan letak terus (tanpa animasi) pada nilai semasa.
    ['m','d'].forEach(q=>{if(q!==k&&senarai(q).join()!==L[q].join()){isi(q);letak(q,false)}});
    ['d','m','y'].forEach(q=>{if(L[q][Math.round(W[q].scrollTop/H)]!==nilai(q))letak(q,q!==k);else{W[q].setAttribute('aria-valuetext',teks(q,nilai(q)));tanda(q)}});papar()};
  ['d','m','y'].forEach(k=>{isi(k);let tm=0;
    let rf=0;const akhir=()=>{clearTimeout(tm);tm=0;tetap(k)};
    W[k].addEventListener('scroll',()=>{if(!rf)rf=requestAnimationFrame(()=>{rf=0;tanda(k)});
      // Tunggu roda betul-betul berhenti (termasuk momentum iOS) sebelum membaca nilai.
      if(!('onscrollend' in window)){clearTimeout(tm);tm=setTimeout(akhir,220)}},{passive:true});
    if('onscrollend' in window)W[k].addEventListener('scrollend',akhir);
    W[k].onkeydown=e=>{const a={ArrowUp:-1,ArrowDown:1}[e.key];if(!a)return;e.preventDefault();W[k].scrollTo({top:W[k].scrollTop+a*H,behavior:'smooth'})}});
  requestAnimationFrame(()=>{['d','m','y'].forEach(k=>letak(k));papar()})}
// Tambah (id kosong) atau ubah rancangan khusus.
function hKhas(id){
  const e=id&&(s.rc||[]).find(y=>y.id===id),h=hi();let d0=e?e.d:h,j=e?e.juz:(s.gilir[0]||(s.plan?s.plan.juz:1)),a=e?e.dari:1,b=e?e.ke:nMs(j),yakin=false;
  const d=helai(t(e?'mjKhasUbah':'mjKhasTambah'),`<p class="f">${t('mjTarikh')}</p><div id="kdr"></div><div id="kb"></div>`);
  rodaTarikh(d.querySelector('#kdr'),d0,d0<h?d0:h,J.tambah(h,365),x=>{d0=x});
  const lukis=()=>{const n=nMs(j);a=Math.min(a,n);b=Math.min(Math.max(a,b),n);
    d.querySelector('#kb').innerHTML=`<label class="f" for="kj">${t('juz')}</label><select id="kj">${pilihan(1,30,j)}</select>
    <div class="row"><div><label class="f" for="ka">${t('mjDari')}</label><select id="ka">${pilihan(1,n,a)}</select></div><div><label class="f" for="kk">${t('mjKe')}</label><select id="kk">${pilihan(a,n,b)}</select></div></div>
    <p class="sub stp-s">${t('mjBilMs',b-a+1)} · ${mush(j,a,b)} · ${esc(surah(j,a,b))}</p><button class="btn" id="hl-ok">${t('mjKhasSimpan')}</button>
    ${e?`<button class="link del" id="kx" style="margin-top:12px">${t(yakin?'mjKhasBuangY':'mjKhasBuang')}</button>`:''}`;
    const g=i=>d.querySelector('#'+i);
    g('kj').onchange=x=>{j=+x.target.value;a=1;b=nMs(j);lukis();g('kj').focus()};
    g('ka').onchange=x=>{a=+x.target.value;lukis();g('ka').focus()};g('kk').onchange=x=>{b=+x.target.value;lukis();g('kk').focus()};
    g('hl-ok').onclick=()=>{const v={d:d0,juz:j,dari:a,ke:b};if(e)J.khasUbah(s,e.id,v);else J.khasBaru(s,v);lepas(t('mjKhasOK'))};
    g('kx')&&(g('kx').onclick=()=>{if(!yakin){yakin=true;lukis();d.querySelector('#kx').focus();return}J.khasBuang(s,e.id);lepas(t('mjKhasBuangOK'))})};
  lukis()}
// Tab Rekod: sejarah bacaan terbaru dahulu, dikumpul ikut tarikh. Rekod terakhir hari ini boleh dibatalkan di barisnya.
let sjN=8;
function sejarahHTML(){
  const akhir=s.log[s.log.length-1],bt=akhir&&akhir.lama&&dibuatHariIni(akhir),R=s.log.map((l,i)=>[l,i]).sort((x,y)=>x[0].d<y[0].d?1:x[0].d>y[0].d?-1:y[1]-x[1]).slice(0,sjN).map(x=>x[0]),tarikh=[...new Set(R.map(l=>l.d))];
  const isi=tarikh.map(d=>`<p class="wk-h">${tgl(d)}</p>${R.filter(l=>l.d===d).map(l=>logTxt(l)+(bt&&l===akhir?`<button class="link" data-mj="batal">${t('mjBatal')}</button>`:'')+'</div>').join('')}`).join('');
  return `<div class="sect">${t('mjSejarahT')}</div><div class="group rkd">${isi||`<p class="kos">${t('mjRkKos')}</p>`}</div>
  ${s.log.length>sjN?`<button class="jmore" data-mj="lagi">${t('mjLagiL')}<em class="chev" aria-hidden="true">›</em></button>`:''}`}
// Statistik keseluruhan: muka surat dibaca (ulangan, bacaan lain dan hafalan baru) minggu ini, bulan ini dan purata 30 hari.
function statHTML(h){const ms=(a,b)=>J.jumlahMs(s,a,b)+J.jumlahBaru(s,a,b),pr=ms(J.tambah(h,-29),h)/30;
  const x=[[t('mjStatMg'),ms(J.isnin(h),h)],[t('mjStatBl'),ms(h.slice(0,8)+'01',h)],[t('mjStatPr'),pr<10?Math.round(pr*10)/10:Math.round(pr)]];
  return `<div class="sect">${t('mjStatT')}</div><div class="rst">${x.map(([l,v])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div><p class="rst-s">${t('mjStatS')}</p>`}
function hPilih(){const d=helai(t('mjPilih'),`<div class="pt">${Array.from({length:30},(_,i)=>i+1).map(j=>`<button data-pj="${j}"${J.status(s,j)!=='belum'?' disabled':''}><b>${j}</b></button>`).join('')}</div>`);d.querySelectorAll('[data-pj]').forEach(b=>b.onclick=()=>hSusun(+b.dataset.pj))}
function hJuz(j){
  const x=J.status(s,j),n=nMs(j),e=s.akhir[j],no=s.gilir.includes(j)?J.seterusnya(s,hi(),90).findIndex(y=>y.juz===j)+1||s.gilir.indexOf(j)+1:0;
  const baris=no?`<div class="jr"><b>${t('mjGil',no)}${x==='hafal'?' · '+t('mjSep').a:''}</b><small>${e?t('mjAkhir',tk(e.d,1)):t('mjBelumU')}</small></div>`:'';
  const bt=(id,k,cl='ghost')=>`<button class="btn ${cl}" id="${id}">${t(k)}</button>`;
  const d=helai(t('juzN',j),`<p class="sub">${mush(j,1,n)} · ${esc(surah(j,1,n))}</p>${x==='hafal'?`<div class="jr"><b>${t('mjBaru')}</b><span>${t('mjProg',s.plan.siap,n)}</span><small>${J.anggarSiap(s.plan)?t('mjAnggar',tk(J.anggarSiap(s.plan))):t('mjSusunS')}</small></div>`:''}${baris}
  <div class="jb">${no?bt('ju','mjUlangS',''):''}${x==='hafal'?bt('jm','mjUbahJ'):''}${x==='belum'?bt('jm','mjMulaH',''):''}${x!=='dapat'?bt('jd','mjTandaD'):''}${x!=='belum'?`<button class="link del" id="jx">${t('mjBuang')}</button>`:''}</div>${notaHTML(lemah(j,1,n))}`);
  const on=(i,f)=>{const b=d.querySelector('#'+i);b&&(b.onclick=f)};ikatNota(d,()=>hJuz(j));
  on('ju',()=>{const u=J.ulangan(s,hi()).find(y=>y.juz===j&&!y.siap);u?hBaca(u):hLain(j)});on('jm',()=>hSusun(j));on('jd',()=>{J.tandaDapat(s,j);lepas('',{peta:j,asal:x})});
  let yakin=false;on('jx',e=>{if(!yakin){yakin=true;e.currentTarget.textContent=t('mjBuangY');return}J.buang(s,j);lepas()})}

/* ---- tanya bacaan semalam: di atas Utama dan Jadual hari ini sehingga dijawab ---- */
function semalamHTML(){const q=J.tanyaSemalam(s,hi());if(!q)return '';
  return `<section class="panel smq" aria-labelledby="smq-t"><b id="smq-t">${t('smQ',q.juz)}</b><div>${[['habis','smHabis',''],['sep','smSep',' ghost'],['tak','smTak',' ghost']].map(x=>`<button class="btn${x[2]}" data-sm="${x[0]}">${t(x[1])}</button>`).join('')}</div></section>`}
V.addEventListener('click',e=>{const b=e.target.closest('[data-sm]');if(!b)return;
  const q=J.tanyaSemalam(s,hi());if(!q)return c.render(true);
  if(b.dataset.sm==='sep')return hBaca({k:'semalam',juz:q.juz,dari:q.dari,ke:q.ke});
  if(b.dataset.sm==='habis'){if(J.jawabSemalam(s,q.ke,hi()))lepas('',{});return}
  J.jawabSemalam(s,0,hi());simpan();c.render(true)});
/* ---- susun semula baki ---- */
// Kad ringkas: baki bertimbun (lebih 10 ms atau lebih satu juzuk) di atas tugas; bila sudah diagih, kemajuan agihan di bawah tugas.
const bakiHabis=n=>{const kini=J.ulangan(s,hi()).filter(x=>x.k==='baki').reduce((q,x)=>q+x.ke-x.dari+1,0);return tk(J.tambah(hi(),Math.ceil((J.jumBaki(s)-kini)/n)),1)};
function bakiAk(){const T=s.tunggak,n=J.jumBaki(s),g=s.agih;if(!g&&n<=10&&T.length<2)return '';
  return `<button class="addq ak lt-k bk${g?'':' atas'}" data-mj="baki"><i aria-hidden="true">${IBK}</i><span><b>${g?t('bkAT',g.n):t('bkT')}</b><small>${g?t('bkAS',n,bakiHabis(g.n)):t('bkS',n,T.length)}</small></span><em class="lt-m">${t(g?'mjUbahL':'bkAct')}</em></button>`}
const IBK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l8 4-8 4-8-4zM4 12.5l8 4 8-4M4 17l8 4 8-4"/></svg>';
function hBaki(){
  const T=s.tunggak,jum=J.jumBaki(s);let n=s.agih?s.agih.n:10,yakin=false;if(!T.length)return;
  const d=helai(t('bkH'),`<p class="sub">${t('bkSub')}</p><div class="group">${T.map(x=>`<div class="lg"><span><b>${t('juzN',x.juz)} · ${t('ms',x.dari,x.ke)}</b><small>${esc(surah(x.juz,x.dari,x.ke))}</small></span><em class="lt">${t('mjMsN',x.ke-x.dari+1)}</em></div>`).join('')}</div>
    <p class="nl-q">${t('bkQ')}</p><div class="seg tp" role="group" aria-label="${t('bkQ')}">${J.AGIH.map(v=>`<button type="button" data-ag="${v}">${t('mjMsN',v)}<small>${t('bkHari',Math.ceil(jum/v))}</small></button>`).join('')}</div>
    <p class="sub" id="bk-m" aria-live="polite"></p><button class="btn" id="hl-ok">${t('bkSimpan')}</button>
    <div class="bk-l">${s.agih?`<button class="link" id="bk-h">${t('bkHenti')}</button>`:''}<button class="link del" id="bk-x">${t('bkGugur')}</button><small>${t('bkGugurS')}</small></div>`);
  const g=i=>d.querySelector('#'+i),lukis=()=>{d.querySelectorAll('[data-ag]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ag===n));
    let k=n;const L=[];for(const x of T){if(k<=0)break;const ke=Math.min(x.ke,x.dari+k-1);L.push(`${t('juzN',x.juz)} ${t('ms',x.dari,ke)}`);k-=ke-x.dari+1}g('bk-m').textContent=t('bkMula',L.join(', '))};
  d.querySelectorAll('[data-ag]').forEach(b=>b.onclick=()=>{n=+b.dataset.ag;lukis()});
  g('hl-ok').onclick=()=>{J.agihBaki(s,n,hi());lepas(t('bkOK',n))};
  g('bk-h')&&(g('bk-h').onclick=()=>{J.agihBaki(s,0,hi());lepas(t('bkHentiOK'))});
  g('bk-x').onclick=()=>{if(!yakin){yakin=true;g('bk-x').textContent=t('bkGugurY',jum);return}J.gugurBaki(s,hi());lepas(t('bkGugurOK'))};
  lukis()}

/* ---- tugas ---- */
const API='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.2 1-3.6 2.2-4.6.2 1.6 1 2.6 2.1 2.9C11 8.6 11.2 5.6 12 3z"/></svg>';
const stLabel=v=>t(v==='ada'?'stkAda':'stkTiada');
// Kad hari berturut-turut yang padat di atas tab Jadual: api kecil + "N hari berturut-turut" sebaris,
// dan tujuh titik Isnin–Ahad (hijau = direkod, kosong bergaris = terlepas, neutral = akan datang).
// Hari ini = cincin; terisi ikut kemajuan f (0..1) selagi tugas hari ini belum habis. Rekod terpanjang ada di tab Rekod.
const APIP='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2.5c1.2 3.9 6.5 6.4 6.5 11.6A6.5 6.5 0 015.5 14c0-2.9 1.4-4.8 2.9-6 .2 1.9 1.1 3.1 2.5 3.5C10.3 8.3 10.9 5 12 2.5z"/><path fill="#fff8e6" d="M12 12.2c.6 1.6 2.6 2.6 2.6 4.6a2.6 2.6 0 01-5.2 0c0-1.2.5-1.9 1.1-2.4.1.8.5 1.2 1 1.4-.1-1.2.1-2.5.5-3.6z"/></svg>';
function stkHTML(h,f=null){const b=J.berturut(s,h);if(!b.terpanjang)return '';
  const n=J.hk(h)+1,W=J.jejak(s,h,n).concat(Array.from({length:7-n},(_,i)=>({d:J.tambah(h,i+1),v:'dpn'})));
  const hb=d=>t('dayS')[new Date(d+'T12:00:00').getDay()];
  const bul=x=>{const kini=x.d===h,p=f==null?(x.v==='ada'?100:0):Math.round(Math.max(0,Math.min(1,f))*100),k=kini?'kini'+(x.v==='ada'&&f==null?' ada':''):x.v||'x';
    return `<span class="sj${kini?' kini':''}"><small>${hb(x.d)}</small><i class="${k}"${kini?` style="--p:${p}%"`:''}></i></span>`};
  return `<div class="stj"><div class="stj-t"><span class="stj-f" aria-hidden="true">${APIP}</span><b>${b.kini?t('stkN',b.kini):t('stkMula')}</b></div>
  <div class="stj-d" role="img" aria-label="${t('stkMinggu')}: ${W.filter(x=>x.v!=='dpn').map(x=>hb(x.d)+' '+stLabel(x.v)).join(', ')}">${W.map(bul).join('')}</div></div>`}
// Bar kemajuan bercahaya: "5 / 10 ms" dengan peratus di kanan. emas=true untuk juzuk malap.
const barHTML=(a,n,emas,lbl)=>{const p=n?Math.round(a/n*100):0;
  return `<div class="gb${emas?' emas':''}"><div class="gb-t"><span><b>${a}</b> / ${t('mjMsN',n)}</span><em>${p}%</em></div><div class="gb-b" role="img" aria-label="${lbl||''}${a} / ${t('mjMsN',n)}, ${p}%"><i style="width:${p}%"></i></div></div>`};
// Kad Konsistensi dalam Rekod: hari berturut-turut, rekod terpanjang dan petak 30 hari.
function konHTML(h){const b=J.berturut(s,h);if(!b.terpanjang)return '';
  return `<div class="kon"><h3>${t('konT')}</h3><div class="two"><div><b>${b.kini}</b><span>${t('konKini')}</span></div><div><b>${b.terpanjang}</b><span>${t('konPanjang')}</span></div></div>
  <div class="cal">${J.jejak(s,h,30).map(x=>`<i class="${x.v}" title="${tk(x.d)}: ${stLabel(x.v)}"></i>`).join('')}</div><p>${t('konS')}</p></div>`}
const CK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function tugas(H){
  const L=[];
  const h=H.hafal;
  if(h&&h.perlu)L.push({k:'susun',j:h.juz,tag:t('mjBaru'),tj:`${t('juzN',h.juz)} · ${t('mjSusun').toLowerCase()}`,sub:t('mjSusunS'),act:t('mjSusunB')});
  else if(H.baru){const x=H.baru,a=x.siap?x.dari:x.baca+1;L.push({k:'baru',siap:x.siap,j:x.juz,tag:t('mjBaru'),tj:`${t('juzN',x.juz)} · ${t('ms',a,x.ke)}`,ra:[a,x.ke],su:surah(x.juz,a,x.ke),sub:`${mush(x.juz,a,x.ke)} · ${surah(x.juz,a,x.ke)}`,nota:jnTxt(x),bar:x.siap?null:[a-x.dari,x.ke-x.dari+1,1],n:nAyat(lemah(x.juz,a,x.ke)),act:t('mjRekod')})}
  H.ulang.forEach(u=>{const a=u.siap?u.mula:u.dari;L.push({k:'ulang',kk:u.k,siap:u.siap,j:u.juz,tag:t(u.langkau?'mjLkT':u.k==='baki'?'mjBakiT':'mjUl'),tj:`${t('juzN',u.juz)} · ${t('ms',a,u.ke)}`,ra:[a,u.ke],su:surah(u.juz,a,u.ke),sub:`${mush(u.juz,a,u.ke)} · ${surah(u.juz,a,u.ke)}`,nota:'',bar:u.k==='hari'&&!u.siap&&!u.langkau?[u.dari-u.mula,u.ke-u.mula+1,0]:null,n:u.langkau?0:nAyat(lemah(u.juz,a,u.ke)),act:t(u.langkau?'mjLkB':'mjRekod'),lk:u.k==='hari'&&!u.siap?(u.langkau?2:1):0,rehat:u.langkau})});
  (H.khas||[]).forEach(x=>{const a=x.siap?x.dari:x.baca+1;L.push({k:'khas',kk:x.id,siap:x.siap,j:x.juz,tag:t('mjKhasL'),tj:`${t('juzN',x.juz)} · ${t('ms',a,x.ke)}`,ra:[a,x.ke],su:surah(x.juz,a,x.ke),sub:`${mush(x.juz,a,x.ke)} · ${surah(x.juz,a,x.ke)}`,nota:'',bar:x.siap?null:[a-x.dari,x.ke-x.dari+1,0],n:nAyat(lemah(x.juz,a,x.ke)),act:t('mjRekod')})});
  // Hari tebuk: soalan daripada catatan ayat salah juzuk itu. Tanpa catatan ia hanya dipapar, tidak dikira sebagai tugas.
  (H.tebuk||[]).forEach(x=>{const n=nAyat(lemah(x.juz,1,nMs(x.juz))),k=Math.min(n,x.bil);
    L.push({k:'tebuk',kk:x.id,siap:x.siap,j:x.juz,tag:t('tbT'),tj:x.siap||!n?`${t('juzN',x.juz)} · ${t('tbT')}`:`${t('juzN',x.juz)} · ${t('tbN',k)}`,ra:[1,nMs(x.juz)],su:'',sub:t('tbSub'),nota:'',bar:x.siap||!n?null:[0,1,0],n:0,act:t('tbMula'),rehat:!x.siap&&!n})});
  return L}
// Kad tugas belum siap: label jenis kecil, tajuk juzuk & muka surat sebagai fokus, bar nipis hanya bila sudah ada kemajuan.
// Butang Rekod (utama) dan Langkau hari ini (kedua). i = kedudukan dalam senarai belum siap (untuk butiran ayat lemah).
const kadB=(x,i)=>`<div class="tj"><div class="tj-h"><small class="tj-k k-${x.k}">${x.tag}</small>${x.k==='susun'?'':`<span class="tj-s">${t('mjBelumSiap')}</span>`}</div>
  <b class="tj-t">${x.tj}</b><span class="tj-m">${esc(x.sub)}</span>${x.nota?`<span class="tj-n">${x.nota}</span>`:''}
  ${x.n?`<button class="tj-w" data-bp="${i}">${t('mjLemahN',x.n)}</button>`:''}${x.bar&&x.bar[0]>0?barHTML(x.bar[0],x.bar[1],x.bar[2],x.tag+': '):''}
  <div class="tj-a">${x.lk===1?`<button class="btn ghost" data-lk="1">${t('mjLk')}</button>`:''}<button class="btn" data-tg="${x.k}" data-j="${x.j}" data-kk="${x.kk||''}" aria-label="${x.act}: ${x.tag}, ${x.tj}">${x.act}</button></div></div>`;
// Kad selesai: padat, tanda hijau; tekan untuk butiran (ayat lemah, batal rekod terakhir).
const kadS=(x,i)=>`<button class="tjd" data-sd="${i}"><i class="tjd-i" aria-hidden="true">${CK}</i><span><b>${x.tj}</b><small>${x.tag}${x.su?' · '+esc(x.su):''}</small>${x.n?`<em class="tj-w">${t('mjLemahN',x.n)}</em>`:''}</span><em class="chev" aria-hidden="true">›</em></button>`;
// Tugas yang dilangkau hari ini: padat, dengan butang batal langkau.
const kadLk=x=>x.k==='tebuk'?`<div class="tjd lk"><i class="tjd-i" aria-hidden="true">${ILT}</i><span><b>${x.tj}</b><small>${t('tbTiada')}</small></span></div>`:`<div class="tjd lk"><i class="tjd-i" aria-hidden="true">${ILK}</i><span><b>${x.tj}</b><small>${t('mjLkT')}</small></span><button class="btn ghost small" data-tg="lk" data-j="${x.j}" aria-label="${x.act}: ${x.tj}">${x.act}</button></div>`;
const ILK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h12M13 7l5 5-5 5"/></svg>';
const IKAL='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>';
// Butiran tugas (selesai atau ayat lemah): julat, surah, ayat lemah, dan batal jika ia rekod terakhir hari ini.
function hButir(x){const h=hi(),e=s.log[s.log.length-1],bt=x.siap&&x.k!=='tebuk'&&e&&e.d===h&&e.lama&&e.juz===x.j;
  const d=helai(`${x.tag} · ${t('juzN',x.j)}`,`<p class="sub">${t('ms',x.ra[0],x.ra[1])} · ${esc(x.sub)}</p>${notaHTML(lemah(x.j,x.ra[0],x.ra[1]))||`<p class="kos">${t('mjTiadaSalah')}</p>`}${bt?`<button class="btn ghost" id="hb" style="margin-top:14px">${t('mjBatalR')}</button>`:''}`);
  ikatNota(d,()=>hButir(x));const b=d.querySelector('#hb');b&&(b.onclick=()=>{J.batal(s);simpan();tutup();toast(t('mjBatalT'));c.render(true)})}
const logTxt=l=>{const k=l.rc?'mjKhasL':{baru:'mjBaru',dapat:'mjBd',ulang:'mjUl',bebas:'mjBebas'}[l.jenis];
  return `<div class="lg"><span><b>${t('juzN',l.juz)} · ${t('ms',l.dari,l.ke)}</b><small>${t(k)} · ${esc(surah(l.juz,l.dari,Math.min(l.ke,nMs(l.juz))))}</small></span>`};
const akan=()=>J.seterusnya(s,hi(),5).map(x=>({j:x.juz,d:x.d}));
const lamaTak=()=>{const d=s.log.reduce((m,l)=>l.d>m?l.d:m,'');return d?J.beza(d,hi()):0};

let TL={B:[],S:[]},anim=false,stk0=0,fHari=null;

/* ---- gerakan selepas rekod ----
   Skrin dilukis dalam keadaan akhir dahulu, kemudian gerakan dimainkan di atasnya. Kalau pengguna beralih skrin
   di tengah jalan, lukisan baru menggantikan semuanya dan data tidak terjejas. Tiada gerakan bila "Reduce Motion" dihidupkan. */
const LENGKUNG='cubic-bezier(.2,.8,.2,1)';
function kesanRekod(x,v){
  if(pap!=='hari'||jp!=='hari')return {};
  const i=TL.B.findIndex(y=>y.j===x.juz&&(x.k==='baru'?y.k==='baru':x.k==='khas'?y.kk===x.id:y.k==='ulang'&&y.kk===x.k)),y=TL.B[i];if(!y)return {};
  const [a,n,emas]=y.bar||[0,x.ke-x.dari+1,0];return {i,x:y,a,b:a+v-x.dari+1,n,emas}}
// Kira naik dari a ke b dalam ms; f(nilai) setiap bingkai, berhenti bila el tiada lagi dalam skrin.
function kira(el,a,b,ms,f){const t0=performance.now(),l=n=>{if(!el.isConnected)return;const p=Math.min(1,Math.max(0,(n-t0)/ms));f(a+(b-a)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(l)};f(a);requestAnimationFrame(l)}
function isiBar(kad,a,b,n){const i=kad.querySelector('.gb-b i'),x=kad.querySelector('.gb-t b'),p=kad.querySelector('.gb-t em');if(!i)return;
  i.style.animation='none';kira(i,a,b,700,v=>{i.style.width=v/n*100+'%';x.textContent=Math.round(v);p.textContent=Math.round(v/n*100)+'%'})}
const tumbuh=el=>{el.style.display='';el.style.overflow='hidden';const h=el.offsetHeight;
  el.animate([{height:0,minHeight:0,paddingTop:0,paddingBottom:0,marginTop:0,marginBottom:0,opacity:0},{height:h+'px',opacity:1}],{duration:320,easing:LENGKUNG}).onfinish=()=>{el.style.overflow=''}};
// Api streak menyala sekejap; nombor hari bertukar bila rekod ini menambah kiraan.
function nyala(naik){const k=V.querySelector('.stj');if(!k)return;k.classList.add('nyala');
  if(naik){const b=k.querySelector('.stj-t b');b.textContent=t('stkN',J.berturut(s,hi()).kini);b.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:320,easing:LENGKUNG})}}
function gerak(ks,s0,f0){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(ks.peta)return balikKotak(ks.peta,ks.asal);
  const k=V.querySelector('.stj');if(pap!=='hari'||jp!=='hari'||!k)return;
  const kini=J.berturut(s,hi()).kini,naik=kini>s0,cincin=k.querySelector('.sj i.kini');
  if(naik)k.querySelector('.stj-t b').textContent=s0?t('stkN',s0):t('stkMula');
  if(cincin&&fHari!=null)kira(cincin,(f0||0)*100,fHari*100,700,v=>cincin.style.setProperty('--p',v+'%'));
  if(ks.x&&ks.b>=ks.n)return kadPenuh(ks,naik);
  // Rekod sebahagian: bar pada kad yang sama bergerak dari tempat lama ke tempat baru.
  if(ks.x){const i=TL.B.findIndex(y=>y.k===ks.x.k&&y.kk===ks.x.kk&&y.j===ks.x.j),e=V.querySelectorAll('.tjs:not(.sm)>.tj')[i];e&&isiBar(e,ks.a,ks.b,ks.n)}
  if(naik)setTimeout(()=>k.isConnected&&nyala(true),500)}
// Tugas habis: kad lama kekal sekejap di tempatnya, bar mengisi penuh, tanda ✓ dilukis, api menyala, kemudian kad mengecil.
function kadPenuh(ks,naik){
  const x=ks.x,L=V.querySelector('.tjs:not(.sm)'),sm=V.querySelector('.tjs.sm'),k=document.createElement('div');
  k.className='tj siap'+(ks.emas?' emas':'');k.setAttribute('aria-hidden','true');
  k.innerHTML=`<div class="tj-h"><small class="tj-k k-${x.k}">${x.tag}</small></div><b class="tj-t">${x.tj}</b><span class="tj-m">${esc(x.sub)}</span>${barHTML(ks.n,ks.n,ks.emas,'')}
    <i class="tj-ck"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>`;
  // Kad selesai yang padat, tanda "Semua selesai!" dan kad latihan disorok sehingga gerakan tamat.
  const i=TL.S.findIndex(y=>y.k===x.k&&y.kk===x.kk&&y.j===x.j),nanti=[V.querySelector('.jk.ok'),i>=0&&V.querySelector(`[data-sd="${i}"]`),V.querySelector('[data-mj=latih]')].filter(Boolean);
  nanti.forEach(e=>{e.style.display='none'});
  let hujung='0px';
  if(L){L.insertBefore(k,L.children[ks.i]||null);hujung='-12px'}else{k.style.marginBottom='12px';const e=sm||V.querySelector('.jv .addq');e.parentNode.insertBefore(k,e)}
  // Biar kad dan api streak kelihatan serentak jika muat; jika tidak, utamakan kad.
  const bawah=k.getBoundingClientRect().bottom+scrollY;if(bawah<innerHeight-90)scrollTo({top:0,behavior:'smooth'});else k.scrollIntoView({block:'center',behavior:'smooth'});
  const pada=(ms,f)=>setTimeout(()=>k.isConnected&&f(),ms);
  isiBar(k,ks.a,ks.n,ks.n);
  pada(620,()=>k.classList.add('ok'));pada(850,()=>nyala(naik));
  pada(1750,()=>{k.style.overflow='hidden';nanti.forEach(tumbuh);
    k.animate([{height:k.offsetHeight+'px',opacity:1},{height:0,paddingTop:0,paddingBottom:0,borderWidth:0,marginBottom:hujung,opacity:0}],{duration:320,easing:LENGKUNG,fill:'forwards'}).onfinish=()=>k.remove()})}
// Juzuk baru jadi cerah: kotaknya dalam Peta juzuk berpusing dari emas (atau kosong) ke hijau.
function balikKotak(j,asal){
  const b=V.querySelector(`.ptk [data-juz="${j}"]`),n=V.querySelector('.ptk-s');if(!b)return;
  const jum=Array.from({length:30},(_,i)=>i+1).filter(x=>J.status(s,x)==='dapat').length;
  b.className=asal;n.textContent=t('mjCerahN',jum-1);
  setTimeout(()=>{if(!b.isConnected)return;b.animate([{transform:'perspective(300px) rotateY(0)'},{transform:'perspective(300px) rotateY(90deg)'}],{duration:220,easing:'ease-in'}).onfinish=()=>{
    b.className='dapat baru';n.textContent=t('mjCerahN',jum);b.animate([{transform:'perspective(300px) rotateY(-90deg)'},{transform:'perspective(300px) rotateY(0)'}],{duration:380,easing:LENGKUNG})}},650)}

/* ---- latih ayat lemah ----
   Selepas bacaan direkod: ayat bercatatan pada muka surat yang dibaca hari ini, paling banyak tiga setiap kali.
   Berbeza dengan Tebuk "Dari catatan" (teka surah dan kedudukan, semua catatan, ada skor): di sini hanya sambung ayat dan tanda dapat/belum.
   "Dapat" menanda satu ulangan pada catatan itu; keputusan disimpan pada catatan sebagai latih = {d, v}, jadi setiap ayat ditanya sekali sehari. */
const LATIH=3;
function latihHari(){
  const h=hi(),A=new Map();
  s.log.filter(l=>l.d===h).forEach(l=>lemah(l.juz,l.dari,l.ke).forEach(n=>{const g=c.gIdx(n.surah,n.ayah);if(!A.has(g))A.set(g,c.live().filter(m=>m.surah===n.surah&&m.ayah===n.ayah))}));
  const kini=n=>n.latih&&n.latih.d===h,ul=N=>Math.min(...N.map(n=>n.ulangan.filter(Boolean).length)),akhir=N=>N.reduce((m,n)=>n.latih&&n.latih.d>m?n.latih.d:m,'');
  const baki=[...A].filter(([,N])=>!N.some(kini)).map(([gi,N])=>({gi,N})).sort((x,y)=>ul(x.N)-ul(y.N)||(akhir(x.N)<akhir(y.N)?-1:akhir(x.N)>akhir(y.N)?1:x.gi-y.gi));
  const D=new Map();c.semuaNota().filter(kini).forEach(n=>D.set(n.surah+':'+n.ayah,n.latih.v));
  return {baki,sudah:D.size,dapat:[...D.values()].filter(Boolean).length}}
function latihKad(){const L=latihHari(),n=Math.min(LATIH,L.baki.length);
  if(n)return `<button class="addq ak lt-k" data-mj="latih"><i aria-hidden="true">${ILT}</i><span><b>${t('ltT')}</b><small>${L.sudah?t('ltLagi',L.sudah,n):t('ltS',n)}</small></span><em class="lt-m">${t('ltMula')}</em></button>`;
  return L.sudah?`<div class="tjd lt-d"><i class="tjd-i" aria-hidden="true">${CK}</i><span><b>${t('ltT')}</b><small>${t('ltSiap',L.dapat,L.sudah)}</small></span></div>`:''}
const ILT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0113.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.6L4 15.5M4 20v-4.5h4.5"/></svg>';
// Soalan hari tebuk: ayat bercatatan dalam seluruh juzuk. Yang paling sedikit diulang dan paling lama tidak dilatih didahulukan;
// ayat yang sudah ditanya hari ini hanya digunakan bila tiada yang lain.
function tebukSoal(j,bil){
  const h=hi(),A=new Map();lemah(j,1,nMs(j)).forEach(n=>{const g=c.gIdx(n.surah,n.ayah);A.has(g)?A.get(g).push(n):A.set(g,[n])});
  const ul=N=>Math.min(...N.map(n=>n.ulangan.filter(Boolean).length)),akhir=N=>N.reduce((m,n)=>n.latih&&n.latih.d>m?n.latih.d:m,'');
  const L=[...A].map(([gi,N])=>({gi,N})),baru=L.filter(x=>akhir(x.N)!==h);
  return (baru.length?baru:L).sort((x,y)=>ul(x.N)-ul(y.N)||(akhir(x.N)<akhir(y.N)?-1:akhir(x.N)>akhir(y.N)?1:x.gi-y.gi)).slice(0,bil)}
function mulaTebuk(id){const e=(s.tb||[]).find(y=>y.id===id);if(e)hLatih(tebukSoal(e.juz,e.bil),`${t('tbT')} · ${t('juzN',e.juz)}`,()=>{J.siapTebuk(s,e.juz,hi());simpan()})}
// L0 = ayat yang ditanya (asal: latihan ayat lemah hari ini); siap() dipanggil bila semua soalan dijawab.
function hLatih(L0,tajuk,siap){
  const L=(L0||latihHari().baki.slice(0,LATIH)).sort((x,y)=>x.gi-y.gi),R1=[];if(!L.length)return;let i=0;
  const d=helai(tajuk||t('ltT'),`<div class="lt-p" aria-hidden="true">${L.map(()=>'<i></i>').join('')}</div><div id="lt-i"></div>`),el=d.querySelector('#lt-i');d.classList.add('lt-h');
  const nama=g=>`${esc(c.sName(c.surOf(g)))} : ${c.ayNo(g)}`;
  const palangP=()=>d.querySelectorAll('.lt-p i').forEach((e,k)=>{e.className=k<R1.length?(R1[k]?'ok':'no'):k===i?'kini':''});
  const tutupLt=()=>{tutup();c.render(true)};
  d.querySelector('.hl-x').onclick=tutupLt;d.onclick=e=>{if(e.target===d)tutupLt()};d.oncancel=e=>{e.preventDefault();tutupLt()};
  const soal=()=>{const {gi,N}=L[i],awal=c.ayNo(gi)===1,ct=N.map(n=>n.perkataan).filter(Boolean).join(' · ');palangP();d.scrollTop=0;
    el.innerHTML=`<div class="lt-s"><p class="lt-q"><b>${t(awal?'ltQ1':'ltQ')}</b><small>${t('ltN',i+1,L.length)}</small></p>
      <div class="lt-a"><small>${awal?esc(c.sName(c.surOf(gi))):nama(gi-1)}</small><div class="quran" lang="ar">${awal?esc(Q().s[c.surOf(gi)-1][0]):c.ayText(gi-1)}</div></div>
      <button class="lt-b" id="lt-b"><b>${t('ltB')}</b><small>${t('ltB2')}</small></button></div>`;
    el.querySelector('#lt-b').onclick=()=>{
      el.querySelector('#lt-b').outerHTML=`<div class="lt-a lt-j" id="lt-j" tabindex="-1"><small>${nama(gi)} · ${esc(c.katName(N[0].kategori))}</small><div class="quran" lang="ar">${c.ayText(gi)}</div>${ct?`<p class="lt-c"><small>${t('ltCt')}</small><span dir="auto">${esc(ct)}</span></p>`:''}</div>
        <div class="lt-f"><button class="btn ghost" data-v="0">${t('ltBelum')}</button><button class="btn" data-v="1">${t('ltDapat')}</button></div>`;
      // Ayat sebelum boleh panjang: bawa jawapan ke atas helaian supaya tidak perlu dicari.
      const jw=el.querySelector('#lt-j');jw.focus({preventScroll:true});d.scrollTop+=jw.getBoundingClientRect().top-d.getBoundingClientRect().top-16;
      el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;c.latihNota(N,v);R1.push(v);i++;i<L.length?soal():tamat()})}};
  const tamat=()=>{siap&&siap();palangP();d.scrollTop=0;
    el.innerHTML=`<div class="lt-s"><p class="lt-r"><b>${t('ltSiap',R1.filter(Boolean).length,L.length)}</b><small>${t('ltNota')}</small></p>
      <div class="group">${L.map(({gi,N},k)=>`<div class="lg"><i class="lt-i${R1[k]?' ok':''}" aria-hidden="true">${R1[k]?CK:ILT}</i><span><b>${nama(gi)}</b><small>${!R1[k]?`${t('ltBelum')} · ${t('ltEsok')}`:N[0].arkib?t('ltArk'):`${t('ltDapat')} · ${t('ltUl',N[0].ulangan.filter(Boolean).length)}`}</small></span></div>`).join('')}</div>
      <button class="btn" id="lt-ok">${t('ltTamat')}</button></div>`;
    el.querySelector('#lt-ok').onclick=tutupLt};
  soal()}

/* ---- susun jadual dengan AI ----
   Pengguna menulis sasaran, menampal teks yang disediakan (ai.js) dalam app Claude, dan menampal jawapannya di sini.
   J.semakAI menapis cadangan itu, dan J.gunaAI memasangnya hanya bila "Setuju dan pasang" ditekan.
   Draf disimpan (itqan.ai) kerana telefon boleh menutup app ini semasa pengguna berada dalam Claude. Ia tidak dieksport. */
const IAI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM18.5 16v4M16.5 18h4"/></svg>';
const aiKad=()=>`<button class="addq ak" data-mj="ai"><i aria-hidden="true">${IAI}</i><span><b>${t('aiT')}</b><small>${t('aiS')}</small></span><em class="chev" aria-hidden="true">›</em></button>`;
// tunggu = permintaan yang sudah disalin dan menanti jawapan; o = cadangan terakhir; sembang = pusingan terdahulu.
const AI0=()=>({sembang:[],o:null,teks:'',tunggu:''});
let AI=(()=>{const x=store.get('ai',null)||{},k=AI0(),sah=window.RancangAI.sah,w=v=>typeof v==='string'?v:'';
  if(Array.isArray(x.sembang))k.sembang=x.sembang.filter(e=>e&&typeof e.minta==='string'&&sah(e.jawab)).slice(-6);if(sah(x.o))k.o=x.o;k.teks=w(x.teks);k.tunggu=w(x.tunggu);return k})();
const simpanAI=()=>store.set('ai',AI);
function hAI(){
  const A=window.RancangAI,d=helai(t('aiT'),'<div id="ai"></div>'),el=d.querySelector('#ai');d.classList.add('ai-h');
  const g=i=>el.querySelector('#'+i),ruang=(ph,v)=>`<textarea id="ai-t" class="nta" dir="auto" rows="4" maxlength="1500" placeholder="${ph}">${esc(v||'')}</textarea>`;
  function tulis(){
    el.innerHTML=`<label class="nl-q" for="ai-t">${t('aiQ')}</label>${ruang(t('aiCth'),AI.teks)}<button class="btn" id="hl-ok">${t('aiHantar')}</button><p class="fine">${t('aiPriv')}</p>`;ikat()}
  // Butang salin hanya hidup bila ada teks.
  function ikat(){const w=g('ai-t'),b=g(AI.o?'ai-lagi':'hl-ok'),f=()=>{AI.teks=w.value;b.disabled=!w.value.trim();simpanAI()};w.oninput=f;f();b.onclick=()=>{AI.tunggu=w.value.trim();simpanAI();salin()}}
  // Salin mesti berlaku terus dalam tekanan butang (syarat iOS).
  async function salin(){let ok=true;try{await navigator.clipboard.writeText(A.salinan(AI.tunggu,A.konteks(s,hi(),nMs,j=>nAyat(lemah(j,1,nMs(j)))),AI.sembang))}catch(e){ok=false}
    if(!d.isConnected)return;toast(t(ok?'aiSalinOK':'aiSalinG'));menunggu(ok)}
  function menunggu(ok){
    el.innerHTML=`<ol class="ai-l"><li><b>${t('aiL1')}</b><small>${t(ok?'aiL1S':'aiL1G')}</small><div class="row"><button class="btn ghost" id="ai-s">${t('aiSalin')}</button><a class="btn" id="ai-b" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">${t('aiBuka')}</a></div></li>
      <li><b>${t('aiL2')}</b><small>${t('aiL2S')}</small><textarea id="ai-p" class="nta" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${t('aiL2')}" placeholder="${t('aiL2P')}"></textarea><p class="ai-e" role="alert"></p><button class="btn" id="hl-ok" disabled>${t('aiSemak')}</button></li></ol>
      <button class="link" id="ai-0">${t('aiTukar')}</button>`;
    d.scrollTop=0;const w=g('ai-p'),semak=()=>{if(!w.isConnected)return true;const o=A.urai(w.value);if(!o)return false;AI={sembang:AI.sembang.concat({minta:AI.tunggu,jawab:o}).slice(-6),o,teks:'',tunggu:''};simpanAI();papar();return true};
    g('ai-s').onclick=salin;g('ai-0').onclick=()=>{AI.teks=AI.tunggu;AI.tunggu='';simpanAI();AI.o?papar():tulis()};
    // Jawapan yang lengkap terus disemak sebaik ditampal.
    w.oninput=()=>{if(!w.isConnected)return;el.querySelector('.ai-e').textContent='';g('hl-ok').disabled=!w.value.trim();semak()};
    g('hl-ok').onclick=()=>{if(!semak())el.querySelector('.ai-e').textContent=t('aiRosak')}}
  function papar(){
    const o=AI.o,r=J.semakAI(s,o,hi()),H=new Map(),tambah=(e,h)=>H.set(e.d,(H.get(e.d)||'')+h),baris=(k,l,x)=>`<p><i class="${k}" aria-hidden="true"></i><small>${l}</small><b>${x}</b></p>`;let mx=0;
    if(r.hafalan)r.hafalan.hari.forEach(e=>{tambah(e,baris('t-h',t(e.ke>mx?'aiH':'aiHS'),`${t('juzN',r.hafalan.juz)} · ${t('ms',e.dari,e.ke)}`));mx=Math.max(mx,e.ke)});
    r.ulangan.forEach(e=>tambah(e,baris('t-k',t('aiR'),`${t('juzN',e.juz)} · ${t('ms',e.dari,e.ke)}`)));
    r.tebuk.forEach(e=>tambah(e,baris('t-b',t('tbT'),`${t('juzN',e.juz)} · ${t('tbN',e.bil)}`)));
    const kg=J.kesanGiliran(s,r,hi()),jz=j=>j?t('juzN',j):t('aiGk'),bx=x=>`<s>${x}</s>`;
    kg.L.forEach(e=>tambah(e,baris('t-u',t('aiG'),`${jz(e.juz)}${e.asal?` <em>${t('aiGa',e.asal)}</em>`:''}`)));
    r.gugur.ulangan.forEach(e=>tambah(e,baris('t-k',t('aiX'),bx(`${t('juzN',e.juz)} · ${t('ms',e.dari,e.ke)}`))));
    r.gugur.tebuk.filter(e=>!r.tebuk.some(b=>b.d===e.d&&b.juz===e.juz)).forEach(e=>tambah(e,baris('t-b',t('aiX'),bx(`${t('tbT')} ${t('juzN',e.juz)}`))));
    const am=r.amaran.map(([k,...x])=>t('aiAm')[k](...(k==='mesti'?[tkPenuh(x[0])]:x)));if(r.hafalan&&r.hafalan.sudah)am.unshift(t('aiSudah',r.hafalan.juz,r.hafalan.sudah));if(kg.lagi)am.push(t('aiGn'));
    // Teks AI dianggap teks biasa: sentiasa melalui esc().
    el.innerHTML=`<p class="ai-j" dir="auto">${esc(o.jawapan)}</p>${r.kosong?'':`<p class="sect">${t('aiCad')}</p><div class="group ai-c">${[...H].sort((a,b)=>a[0]<b[0]?-1:1).map(([x,y])=>`<div class="lg"><b>${tkPenuh(x)}</b><div>${y}</div></div>`).join('')}</div>
      ${am.length?`<ul class="ai-a">${am.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<p class="fine">${t('aiBelum')}</p><button class="btn" id="hl-ok">${t('aiSetuju')}</button>`}
      <label class="nl-q" for="ai-t">${t('aiUbah')}</label>${ruang(r.kosong?'':t('aiUbahP'),AI.teks)}
      <button class="btn ghost" id="ai-lagi">${t('aiUbahB')}</button><button class="link" id="ai-0">${t('aiSemula')}</button>`;
    d.scrollTop=0;ikat();
    g('ai-0').onclick=()=>{AI=AI0();simpanAI();tulis()};
    // Semak semula ketika dipasang: jadual atau tarikh mungkin sudah berubah sejak cadangan dibuat.
    const ok=g('hl-ok');ok&&(ok.onclick=()=>{const kini=J.semakAI(s,o,hi());if(kini.kosong||JSON.stringify(kini)!==JSON.stringify(r)){papar();toast(t('aiBelum'));return}
      J.gunaAI(s,kini,hi());AI=AI0();simpanAI();pap='hari';jp='mg';mgO=0;pilihM=null;lepas(t('aiOK'))})}
  AI.tunggu?menunggu(false):AI.o?papar():tulis()}

function hariHTML(h,H,L){
  const sm=semalamHTML(),g=lamaTak(),B=L.filter(x=>!x.siap&&!x.rehat),Lk=L.filter(x=>x.rehat),S=L.filter(x=>x.siap);TL={B,S};
  const kos=!L.length?`<div class="jk"><i aria-hidden="true">${IKAL}</i><span><b>${t('mjTiadaT')}</b><small>${t('mjTiadaJS')}</small></span></div>`
    :!H.tinggal&&S.length?`<div class="jk ok"><i aria-hidden="true">${CK}</i><span><b>${t('mjSemuaT')}</b><small>${t('mjSemuaS')}</small></span></div>`:'';
  return `<div class="jh"><h2>${t('mjJHT')}</h2><p>${tgl(h)} · ${H.tinggal?t('mjTgN',H.tinggal):S.length?t('mjSelN',S.length):t('mjTiadaJ')}</p></div>
  ${sm||(g>1?`<p class="ingat" role="status">${t('mjLama',g)}</p>`:'')}${kos}${s.agih?'':bakiAk()}
  ${B.length?`<div class="tjs">${B.map(kadB).join('')}</div>`:''}
  ${s.agih?bakiAk():''}
  ${Lk.length||S.length?`<div class="tjs sm">${Lk.map(kadLk).join('')}${S.map(kadS).join('')}</div>`:''}
  ${s.plan?'':`<button class="addq ak" data-mj="pilih"><i aria-hidden="true">${c.IC.book}</i><span><b>${t('mjPilih')}</b><small>${t('mjPilihS')}</small></span><em aria-hidden="true">+</em></button>`}
  ${latihKad()}
  <button class="addq ak" data-mj="lain"><i aria-hidden="true">${c.IC.pen}</i><span><b>${t('mjLain')}</b><small>${t('mjLainS')}</small></span><em aria-hidden="true">+</em></button>
  ${aiKad()}`}
function vHari(){
  const h=hi(),H=J.hariIni(s,h),L=tugas(H);
  const kj=L.filter(x=>x.bar||x.siap&&x.k!=='susun'),f=H.tinggal&&kj.length?kj.reduce((m,x)=>m+(x.siap?1:x.bar[0]/x.bar[1]),0)/kj.length:null;
  stk0=J.berturut(s,h).kini;fHari=f;
  const chips=`<div class="chips jps" role="group" aria-label="${t('mjJp')}">${[['hari','mjJpHari'],['mg','mjJpMg'],['bl','mjJpBl']].map(x=>`<button data-jp="${x[0]}" aria-pressed="${jp===x[0]}">${t(x[1])}</button>`).join('')}</div>`;
  const isi=jp==='mg'?mingguHTML():jp==='bl'?bulanHTML():hariHTML(h,H,L);
  return `${stkHTML(h,f)}${chips}<div class="jv${anim?' masuk':''}">${isi}</div>`}

// Peta juzuk malap: satu petak untuk setiap muka surat, dengan perkataan pertama muka surat itu.
const katAwal=p=>{const q=Q(),i=q.ps[p-1];let w=(q.w[i]||'').replace(/[\u06DE\u06E9]/g,'').trim();if(!w)w=q.w[i+1]||'';return w};
function malapHTML(){
  const p=s.plan;if(!p)return '';const j=p.juz,n=nMs(j),a=p0(j),H=J.hariIni(s,hi()),b=H.baru&&!H.baru.siap?H.baru:null;
  const kotak=Array.from({length:n},(_,i)=>{const m=i+1,k=p.ms.includes(m)?'ok':b&&m>=b.dari&&m<=b.ke?'kini':'',lm=lemah(j,m,m).length;
    const titik=lm?`<span class="cp-t" aria-hidden="true">${'<i></i>'.repeat(Math.min(lm,MAXT))}${lm>MAXT?`<em>+${lm-MAXT}</em>`:''}</span>`:'';
    return `<button class="mp-k cp-k ${k}" data-mpk="${m}" aria-label="${t('ms',m,m)}, ${t('mjMalapK')[k==='ok'?0:k?1:2]}, ${t('mjSalahN',lm)}"><small>${m}</small>${(w=>`<b dir="rtl" lang="ar"${w.length>12?' class="pj"':''}>${esc(w)}</b>`)(katAwal(a+i))}${titik}</button>`}).join('');
  return `<div class="sect">${t('mjMalapT',j)}</div><p class="sub">${t('mjMalapS',Math.min(p.siap,n),n)}</p>
  <div class="mp cp">${kotak}</div>
  <div class="mp-l"><span><i class="ok"></i>${t('mjMalapK')[0]}</span><span><i class="kini"></i>${t('mjMalapK')[1]}</span><span><i></i>${t('mjMalapK')[2]}</span><span><i class="dot"></i>${t('mjCerahK')[0]}</span></div>`}
// Peta juzuk cerah: satu petak setiap muka surat, satu titik untuk setiap catatan kesalahan pada muka surat itu.
// Asal: juzuk cerah dalam ulangan hari ini; boleh pilih juzuk cerah lain.
const MAXT=8;
function cerahHari(){return J.hariIni(s,hi()).ulang.filter(u=>J.status(s,u.juz)==='dapat')}
function cerahHTML(){
  const D=Array.from({length:30},(_,i)=>i+1).filter(j=>J.status(s,j)==='dapat');if(!D.length)return '';
  const U=cerahHari(),asal=U.length?U[0].juz:D[0];if(!D.includes(petaJ))petaJ=asal;
  const j=petaJ,n=nMs(j),a=p0(j);let k=0,m=0;
  const kotak=Array.from({length:n},(_,i)=>{const p=i+1,L=lemah(j,p,p).length;k+=L;if(L)m++;
    const titik=L?`<span class="cp-t" aria-hidden="true">${'<i></i>'.repeat(Math.min(L,MAXT))}${L>MAXT?`<em>+${L-MAXT}</em>`:''}</span>`:'';
    return `<button class="mp-k cp-k${L?' ada':''}" data-cp="${p}" aria-label="${t('ms',p,p)}, ${t('mjSalahN',L)}"><small>${p}</small>${(w=>`<b dir="rtl" lang="ar"${w.length>12?' class="pj"':''}>${esc(w)}</b>`)(katAwal(a+i))}${titik}</button>`}).join('');
  const pil=D.map(x=>`<button data-cj="${x}" aria-pressed="${x===j}"${U.some(y=>y.juz===x)?' class="hi"':''}>${x}${U.some(y=>y.juz===x)?`<small>${t('mjCerahHI')}</small>`:''}</button>`).join('');
  return `<div class="sect">${t('mjCerahT',j)}</div><p class="sub">${t('mjCerahS',k,m,n)}</p>
  <div class="cp-p" role="group" aria-label="${t('mjCerahPil')}">${pil}</div>
  <div class="mp cp">${kotak}</div>
  <div class="mp-l"><span><i class="dot"></i>${t('mjCerahK')[0]}</span></div>`}
function hCerah(j,p){
  const L=lemah(j,p,p);
  const d=helai(`${t('juzN',j)} · ${t('ms',p,p)}`,`<p class="sub">${mush(j,p,p)} · ${esc(surah(j,p,p))} · ${t('mjSalahN',L.length)}</p>
    ${L.length?`<div class="group">${L.map(n=>`<button class="dn" data-nota="${esc(n.id)}"><span><b>${esc(c.sName(n.surah))} : ${n.ayah} · ${esc(c.katName(n.kategori))}${c.kaliHTML(n)}</b>${awalAyat(n)}<small class="dn-s" dir="auto">${esc(n.perkataan||'')}</small></span><em class="chev" aria-hidden="true">›</em></button>`).join('')}</div>`:`<p class="kos">${t('mjTiadaSalah')}</p>`}
    <button class="btn ghost" id="hl-tk" style="margin-top:14px">${t('mjTk')}</button>`);
  ikatNota(d,()=>hCerah(j,p));
  // Peta di belakang dilukis semula supaya titiknya ikut catatan baru.
  d.querySelector('#hl-tk').onclick=()=>hTanda(j,p,p,()=>{c.render(true);hCerah(j,p)})}
function vPeta(){
  // Peta keseluruhan yang padat: nombor juzuk sahaja, hijau = cerah, garis emas = sedang dihafal (malap).
  const n=Array.from({length:30},(_,i)=>i+1).filter(j=>J.status(s,j)==='dapat').length;
  return `<p class="ptk-s">${t('mjCerahN',n)}</p><div class="pt ptk">${Array.from({length:30},(_,i)=>i+1).map(j=>{const x=J.status(s,j);
    return `<button class="${x}" data-juz="${j}" aria-label="${t('juzN',j)}, ${x==='belum'?t('mjBelum'):x==='hafal'?t('mjSedang'):t('mjDapat')}"><b>${j}</b></button>`}).join('')}</div>
  <div class="jleg ptk-l">${['ok','hf',''].map((k,i)=>`<span><i class="${k}"></i>${t('mjLegP')[i]}</span>`).join('')}</div>
  ${cerahHTML()}
  ${malapHTML()}
  <button class="addq" data-mj="sandar"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 21h14"/></svg></i><span><b>${t('mjSandar')}</b><small>${t('mjSandarS')}</small></span></button>`}
// Papan rekod: berapa kali setiap juzuk cerah habis diulang (ikut minggu atau bulan, boleh undur ke belakang),
// dan hafalan baru juzuk malap minggu ini dan bulan ini.
function julatRk(h){
  if(rkM==='mg'){const a=J.tambah(J.isnin(h),7*rkO),b=J.tambah(a,6),[,ma,da]=a.split('-').map(Number),[,mb,db]=b.split('-').map(Number),M=t('mon');
    return {a,b,lbl:ma===mb?`${da}–${db} ${M[mb-1]}`:`${da} ${M[ma-1]} – ${db} ${M[mb-1]}`,kini:t(rkO?'mjRkMgL':'mjStatMg')}}
  const [y,m]=h.split('-').map(Number),d=new Date(y,m-1+rkO,1),a=J.hari(d),n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  return {a,b:a.slice(0,8)+String(n).padStart(2,'0'),lbl:`${t('mon')[d.getMonth()]} ${d.getFullYear()}`,kini:t(rkO?'mjRkBlL':'mjStatBl')}}
function ulangHTML(h){
  const r=julatRk(h),U=J.ulangJuz(s,r.a,r.b),L=[...new Set(s.gilir.concat(Object.keys(U).map(Number)))].sort((x,y)=>x-y);
  const jum=Object.values(U).reduce((x,y)=>x+y,0),mx=Math.max(1,...Object.values(U));
  const baris=L.map(j=>{const n=U[j]||0;return `<li${n?'':' class="z"'}><span>${t('juzN',j)}</span><i aria-hidden="true"><em style="width:${n/mx*100}%"></em></i><b>${t('mjKali',n)}</b></li>`}).join('');
  return `<div class="rk group pad"><b class="rk-t">${t('mjRkUl')}</b>
  <div class="seg rkm" role="group" aria-label="${t('mjRkUl')}">${[['mg','mjRkMg'],['bl','mjRkBl']].map(x=>`<button data-rkm="${x[0]}" aria-pressed="${rkM===x[0]}">${t(x[1])}</button>`).join('')}</div>
  <div class="kt rkn"><button class="iconbtn" data-rkn="-1" aria-label="${t('mjLepas')}">‹</button><span><b>${r.lbl}</b><small>${r.kini} · ${t('mjRkJum',jum)}</small></span><button class="iconbtn" data-rkn="1" aria-label="${t('mjDepan')}"${rkO>=0?' disabled':''}>›</button></div>
  ${L.length?`<ul class="rkj">${baris}</ul>`:`<p class="kos">${t('mjTiadaR')}</p>`}</div>`}
// Juzuk malap: peratus yang sudah dihafal, dibanding sasaran timeline (rentak 2 minggu atau 4 minggu).
function malapRkHTML(h){
  const p=s.plan;if(!p)return `<div class="rk group pad"><b class="rk-t">${t('mjRkBaru')}</b><p class="kos">${t('mjRkTiadaM')}</p></div>`;
  const n=p.n,a=Math.min(p.siap,n),sa=J.sasaran(s,h),pc=x=>Math.round(x/n*100),W=p.minggu||[],rt=W.length?W[W.length-1].p:0,an=J.anggarSiap(p);
  const bz=sa==null?null:a-sa,ket=bz==null?t('mjRkPerlu'):bz<0?t('mjRkLewat',-bz):bz>0?t('mjRkAwal',bz):t('mjRkIkut');
  return `<div class="rk group pad"><b class="rk-t">${t('mjRkBaru')} · ${t('juzN',p.juz)}</b>
  <div class="gb emas besar"><div class="gb-t"><span><b>${a}</b> / ${t('mjMsN',n)}</span><em>${pc(a)}%</em></div>
  <div class="gb-b" role="img" aria-label="${t('mjProg',a,n)}, ${pc(a)}%${sa!=null?', '+t('mjRkSas',pc(sa),sa):''}"><i style="width:${pc(a)}%"></i>${sa!=null?`<s style="left:${pc(sa)}%"></s>`:''}</div></div>
  <p class="mps${bz!=null&&bz<0?' lewat':''}">${sa!=null?t('mjRkSas',pc(sa),sa)+' · ':''}<b>${ket}</b></p>
  ${p.ai?`<p class="mpm">${t('mjAnggar',tkPenuh(an))}</p>`:rt?`<p class="mpm">${t('mjRentak')} ${t('mjRentakN',rt)}${an?' · '+t('mjAnggar',tkPenuh(an)):''}</p>`:''}</div>`}
function papanHTML(){const h=hi();return ulangHTML(h)+malapRkHTML(h)}
function vKal(){
  const h=hi();if(!kal)kal=h.slice(0,7);if(!pilih||pilih.slice(0,7)!==kal)pilih=kal===h.slice(0,7)?h:null;
  const [y,m]=kal.split('-').map(Number),n=new Date(y,m,0).getDate(),w=new Date(y,m-1,1).getDay(),ada={};s.log.forEach(l=>{ada[l.d]=(ada[l.d]||0)+1});
  const ds=Array.from({length:n},(_,i)=>`${kal}-${String(i+1).padStart(2,'0')}`),lalu=ds.filter(d=>d<=h),b=lalu.filter(d=>ada[d]).length;
  return `${konHTML(h)}${statHTML(h)}${papanHTML()}${sejarahHTML()}<div class="sect">${t('mjHarianT')}</div><div class="kt"><button class="iconbtn" data-kal="-1" aria-label="${t('mjLepas')}">‹</button><b>${t('mon')[m-1]} ${y}</b><button class="iconbtn" data-kal="1" aria-label="${t('mjDepan')}"${kal>=h.slice(0,7)?' disabled':''}>›</button></div>
  <div class="kg group">${t('dayS').map(x=>`<span class="kh">${x}</span>`).join('')}${'<span></span>'.repeat(w)}${ds.map((d,i)=>`<button data-d="${d}" class="${ada[d]?'ada':''}${d===h?' kini':''}" aria-pressed="${d===pilih}"${d>h?' disabled':''} aria-label="${i+1} ${t('mon')[m-1]}${ada[d]?', '+t('mjAda'):''}">${i+1}</button>`).join('')}</div>
  <p class="kalS">${t('mjKalS',b,lalu.length)}</p>
  ${pilih?`<div class="sect">${tk(pilih)}</div><div class="group">${s.log.filter(l=>l.d===pilih).map(l=>logTxt(l)+'</div>').join('')||`<p class="kos">${t('mjTiadaR')}</p>`}</div>`:''}`}

function vSedia(){
  if(!st)st={x:{1:1,2:1,3:1,4:1},j:5,m:mingguAsal(),a:1,p:10};
  const nd=Object.values(st.x).filter(Boolean).length;if(st.x[st.j])st.j=0;
  V.innerHTML=`<h1>${t('mjSetT')}</h1><p class="sub">${t('mjSetS')}</p>
  <div class="pt">${Array.from({length:30},(_,i)=>i+1).map(j=>{const v=st.x[j]||0;return `<button data-s="${j}" class="${v?'dapat':'belum'}" aria-pressed="${!!v}" aria-label="${t('juzN',j)}, ${t(v?'mjDapat':'mjBelum')}"><b>${j}</b><small>${v?t('mjDapat'):'–'}</small></button>`}).join('')}</div>
  <p class="fine" role="status">${t('mjKira',nd)}</p>
  <div class="panel"><label class="f" for="sj">${t('mjSedang')}</label><select id="sj"><option value="0">${t('mjTiada')}</option>${Array.from({length:30},(_,i)=>i+1).filter(j=>!st.x[j]).map(j=>`<option value="${j}"${st.j===j?' selected':''}>${t('juzN',j)}</option>`).join('')}</select>
  ${st.j?susunHTML():''}</div>
  <button class="btn" id="smula" style="margin-top:16px"${nd||st.j?'':' disabled'}>${t('mjMula')}</button>`;
  const lagi=(sel)=>{const y=scrollY;vSedia();scrollTo(0,y);const e=V.querySelector(sel);e&&e.focus({preventScroll:true})};
  V.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const j=b.dataset.s;st.x[j]=st.x[j]?0:1;lagi(`[data-s="${j}"]`)});
  V.querySelector('#sj').onchange=e=>{st.j=+e.target.value;lagi('#sj')};
  if(st.j){const o={j:st.j,n:nMs(st.j),m:st.m,a:Math.min(st.a,nMs(st.j)),p:st.p,hj:st.hj};ikatSusun(V,o,x=>{st.m=x.m;st.a=x.a;st.p=x.p;st.hj=x.hj})}
  V.querySelector('#smula').onclick=()=>{const L=Object.keys(st.x).filter(j=>st.x[j]).map(Number);s=J.kosong();J.mula(s,L);if(st.j){J.rancang(s,st.j,nMs(st.j),st.m,Math.min(st.a,nMs(st.j)),st.p);simpanHujung({m:st.m,hj:st.hj})}st=null;simpan();c.render()}}

R.murajaah=()=>{
  if(!s.sedia)return vSedia();
  V.innerHTML=`<div class="mjv"><h1>${t('tabMj')}</h1><div class="seg mjs" role="group" aria-label="${t('mjPapar')}">${[['hari','mjHari'],['peta','mjPeta'],['kal','mjKal']].map(x=>`<button data-pap="${x[0]}" aria-pressed="${pap===x[0]}">${t(x[1])}</button>`).join('')}</div>${pap==='hari'?vHari():pap==='peta'?vPeta():vKal()}</div>`;
  const semua=(q,f)=>V.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b));
  semua('[data-pap]',b=>{pap=b.dataset.pap;c.render()});
  semua('[data-sd]',b=>{const x=TL.S[+b.dataset.sd];x&&hButir(x)});
  semua('[data-bp]',b=>{const x=TL.B[+b.dataset.bp];x&&hButir(x)});
  semua('[data-mgn]',b=>{mgO+=+b.dataset.mgn;pilihM=null;c.render(true);const x=V.querySelector(`[data-mgn="${b.dataset.mgn}"]`);x&&x.focus({preventScroll:true})});
  semua('[data-lk]',()=>{J.langkau(s,hi(),true);lepas()});
  semua('[data-tg]',b=>{const j=+b.dataset.j,k=b.dataset.tg;if(k==='tebuk')mulaTebuk(b.dataset.kk);else if(k==='khas'){const x=J.khasPada(s,hi()).find(y=>y.id===b.dataset.kk);x&&!x.siap&&hBaca({k:'khas',id:x.id,juz:x.juz,dari:x.baca+1,ke:x.ke})}else if(k==='lk'){J.langkau(s,hi(),false);lepas()}else if(k==='baru'){const h=J.hafal(s,hi(),true);h&&!h.siap&&!h.rehat&&!h.perlu&&hBaca({k:'baru',juz:h.juz,dari:h.baca+1,ke:h.ke})}else if(k==='ulang'){const u=J.ulangan(s,hi()).find(y=>y.juz===j&&y.k===b.dataset.kk);u&&hBaca(u)}else hSusun(j)});
  semua('[data-hd]',b=>hHari(b.dataset.hd));
  semua('[data-mj]',b=>({latih:()=>hLatih(),ai:hAI,baki:hBaki,lain:()=>hLain(),pilih:hPilih,susun(){hSusun(s.plan.juz)},sandar:c.eksport,khas:()=>hKhas(),rcs:hRancangan,lagi(){sjN+=20;c.render(true)},batal(){J.batal(s);simpan();toast(t('mjBatalT'));c.render(true)}})[b.dataset.mj]());
  semua('[data-juz]',b=>hJuz(+b.dataset.juz));
  semua('[data-cj]',b=>{petaJ=+b.dataset.cj;c.render(true)});
  semua('[data-cp]',b=>hCerah(petaJ,+b.dataset.cp));
  semua('[data-mpk]',b=>hCerah(s.plan.juz,+b.dataset.mpk));
  semua('[data-jp]',b=>{if(jp!==b.dataset.jp){jp=b.dataset.jp;mgO=0;anim=true;c.render(true);anim=false}const x=V.querySelector(`[data-jp="${jp}"]`);x&&x.focus({preventScroll:true})});
  semua('[data-rk]',b=>hKhas(b.dataset.rk));
  semua('[data-gt]',b=>hGilir(b.dataset.gt));
  semua('[data-tb]',b=>hTebuk(b.dataset.tb));
  semua('[data-bd]',b=>{blP=b.dataset.bd;c.render(true);const x=V.querySelector(`[data-bd="${blP}"]`);x&&x.focus({preventScroll:true})});
  semua('[data-bln]',b=>{const [y,m]=blM.split('-').map(Number),d=new Date(y,m-1+ +b.dataset.bln,1);blM=J.hari(d).slice(0,7);c.render(true);const x=V.querySelector(`[data-bln="${b.dataset.bln}"]`);x&&x.focus({preventScroll:true})});
  semua('[data-kal]',b=>{const [y,m]=kal.split('-').map(Number),d=new Date(y,m-1+ +b.dataset.kal,1);kal=J.hari(d).slice(0,7);c.render(true)});
  semua('[data-rkm]',b=>{rkM=b.dataset.rkm;rkO=0;c.render(true)});
  semua('[data-rkn]',b=>{rkO=Math.min(0,rkO+ +b.dataset.rkn);c.render(true);const x=V.querySelector(`[data-rkn="${b.dataset.rkn}"]`);x&&!x.disabled&&x.focus({preventScroll:true})});
  semua('[data-d]',b=>{pilih=b.dataset.d;c.render(true)});
  semua('[data-wd]',b=>{pilihM=b.dataset.wd;c.render(true);const x=V.querySelector(`[data-wd="${pilihM}"]`);x&&x.focus({preventScroll:true})})};

// Kad di skrin Utama.
function kadUtama(){
  if(!s.sedia)return `<section class="focus"><div class="fc-top"><span class="pill">${t('tabMj')}</span></div><b class="fc-t">${t('mjSetT')}</b><p>${t('mjHomeS')}</p><div class="fc-act"><button class="btn" data-go="murajaah">${t('mjMula')}</button></div></section>`;
  const H=J.hariIni(s,hi()),L=tugas(H).filter(x=>!x.rehat),A=[],g=lamaTak();
  return `<section class="focus"><div class="fc-top"><span class="pill">${tkPenuh(hi())}</span><span class="fc-when">${H.tinggal?t('mjTinggal',H.tinggal):''}</span></div>
  ${g>1&&!J.tanyaSemalam(s,hi())?`<p class="fc-g">${t('mjLama',g)}</p>`:''}
  ${L.length?`<ul class="fl">${L.map(x=>`<li${x.siap?' class="ok"':''}><i aria-hidden="true">${x.siap?CK:''}</i><span><b>${x.tj}</b>${x.siap?`<small>${t('mjSiap')}</small>`:''}</span></li>`).join('')}</ul>`:`<b class="fc-t">${t(H.selesai.length?'mjHabis':'mjTiadaT')}</b>${A.length?`<p>${t('mjNext',A[0].j,tk(A[0].d))}</p>`:''}`}
  <div class="fc-act"><button class="btn" data-go="murajaah">${t('mjBuka')}</button></div></section>`}
// Kad hari berturut-turut di Utama (21 Dis 2026, permintaan pengguna): sama seperti di tab Jadual.
function stkUtama(){if(!s.sedia)return '';const h=hi(),H=J.hariIni(s,h),L=tugas(H);
  const kj=L.filter(x=>x.bar||x.siap&&x.k!=='susun'),f=H.tinggal&&kj.length?kj.reduce((m,x)=>m+(x.siap?1:x.bar[0]/x.bar[1]),0)/kj.length:null;
  return stkKecil(h,f)}
// Versi padat untuk Utama (21 Dis 2026, permintaan pengguna): api kecil + "N hari berturut-turut", subtitle,
// dan tujuh bulatan kecil sebaris. Data dan pengiraan sama dengan stkHTML.
function stkKecil(h,f=null){const b=J.berturut(s,h);if(!b.terpanjang)return '';
  const n=J.hk(h)+1,W=J.jejak(s,h,n).concat(Array.from({length:7-n},(_,i)=>({d:J.tambah(h,i+1),v:'dpn'})));
  const hb=d=>t('dayS')[new Date(d+'T12:00:00').getDay()];
  const bul=x=>{const kini=x.d===h&&(f!=null||!x.v),p=Math.round(Math.max(0,Math.min(1,f))*100);
    return `<span class="sd${kini?' kini':''}"><i class="${kini?'kini':x.v}"${kini?` style="--p:${p}%"`:''}>${!kini&&x.v==='ada'?CK:''}</i><small>${hb(x.d)}</small></span>`};
  return `<section class="stc"><div class="stc-t"><span class="stc-f" aria-hidden="true">${APIP}</span><b>${b.kini?t('stkN',b.kini):t('stkMula')}</b></div>
  <small class="stc-s">${t('stkMgS')}</small>
  <div class="stc-d" role="img" aria-label="${t('stkMgS')}: ${W.filter(x=>x.v!=='dpn').map(x=>hb(x.d)+' '+stLabel(x.v)).join(', ')}">${W.map(bul).join('')}</div></section>`}
function lencana(){const b=document.querySelector('[data-tab-go=murajaah]');if(!b||!Q())return;const n=s.sedia?J.hariIni(s,hi()).tinggal:0;b.classList.toggle('ada',n>0);if(n)b.setAttribute('aria-label',`${t('tabMj')}, ${t('mjTinggal',n)}`);else b.removeAttribute('aria-label')}
let hariAkhir=hi();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&hariAkhir!==hi()){hariAkhir=hi();kal=pilih=blM=blP=null;lencana();if(!dlg&&/^(#home|#murajaah|)$/.test(location.hash))c.render()}});
addEventListener('hashchange',tutup);
return {semalamHTML,kadUtama,stkUtama,lencana,
  data:()=>{const o=JSON.parse(JSON.stringify(s));o.log.forEach(l=>{delete l.lama});return o},
  import(o){const b=J.bersih(o);if(!b||!b.sedia)return false;if(s.sedia&&!confirm(t('mjGantiImp')))return false;s=b;simpan();return true}};
};
})();
