# Itqan

App murajaah peribadi, disalin daripada [Shafawi](https://github.com/zulfikarair5-ops/Shafawi) pada commit `7b11226` (19 Dis 2026). Shafawi asal tidak disentuh.

## Fail tambahan

| Fail | Isi |
|---|---|
| `jadual.js` | Logik jadual sahaja, tiada skrin |
| `ai.js` | Teks permintaan jadual untuk app Claude dan bacaan jawapannya, tiada skrin |
| `murajaah.js` | Tab Murajaah, kad "Hari ini", teks BM dan EN |
| `tema.css` | Palet hijau Shafawi, rata dengan sedikit unsur kaca; gaya skrin murajaah |
| `ujian/jadual.test.js`, `ujian/ai.test.js` | Ujian logik jadual dan penyusun AI |

`app.js` menyambung ciri ini di satu tempat (`window.Murajaah`), selain kad Utama, sandaran dan kunci storan. Untuk menyalin pembaikan daripada Shafawi, ubah `app.js` dan `styles.css` dan kekalkan bahagian tersebut.

## Peraturan jadual

- Juzuk cerah (sudah dapat) diulang ikut turutan, sejuzuk sehari. Juzuk hari ini ditetapkan bila app dibuka pada hari itu; hari app tidak dibuka tidak dikira.
- Ulangan direkod ikut muka surat dengan pengukur bar (slide hingga muka surat terakhir). Tiada penilaian lancar / belum lancar.
- Muka surat yang belum diulang pada hari itu menjadi tunggakan esok, di samping juzuk seterusnya, termasuk bila hari itu dilangkau. Tunggakan juzuk yang sama digabung. Jika juzuk yang sama ada sebagai baki dan tugas hari ini, satu bacaan yang meliputi kedua-duanya menutup kedua-duanya.
- Tanya bacaan semalam: bila semalam tiada rekod ulangan dan tidak dilangkau, Utama dan Jadual hari ini bertanya "Semalam dah baca Juzuk N?" (Dah habis, Sebahagian, Tak baca). Bacaan direkod pada tarikh semalam, jadi baki dan streak betul. Jika app tidak dibuka semalam, jawapan "Dah habis" atau "Sebahagian" turut memajukan giliran.
- Susun semula baki (muncul bila baki melebihi 10 ms atau lebih satu juzuk): agih 5, 7 atau 10 ms sehari, baki paling lama dahulu, atau gugurkan semuanya. Juzuk harian tidak berubah; baki baru masuk agihan yang sama, dan agihan tamat sendiri bila baki habis.
- Tambah Catatan (dari helaian Rekod selepas membaca mushaf sendiri, atau dari muka surat dalam Peta juzuk): pilih muka surat, tekan ayat pada mushaf, pilih jenis (asal: Perkataan) dan, jika mahu, tulis catatan lain; simpan sekali gus.
- Satu catatan aktif bagi setiap ayat: mencatat ayat yang sudah bercatatan (borang Catatan atau Tambah Catatan dalam Rekod) menaikkan kiraan "N kali salah" pada catatan itu; jenis dan teksnya kekal. Catatan berganda daripada versi lama tidak digabung sendiri; butang Gabung pada halaman catatan menyatukannya dan mengarkibkan yang lain. Catatan dalam Arkib tidak disentuh; ayat itu mendapat catatan baru.
- Latih ayat lemah (kad dalam Hari ini, selepas ada rekod): sehingga tiga ayat bercatatan daripada muka surat yang dibaca hari itu, ulangan paling sedikit dahulu. Pengguna menyambung dari ingatan, semak, kemudian tanda. "Dapat" menanda satu ulangan pada catatan; setiap ayat ditanya sekali sehari.
- Gerakan selepas rekod penuh (bar, tanda siap, api streak, kotak juzuk) hanya paparan; ia tidak dimainkan jika Reduce Motion dihidupkan.
- Hari berturut-turut: hari dikira jika ada sebarang rekod. Langkau hari ini tanpa membaca apa-apa memutuskan kiraan. Hari ini yang belum direkod tidak memutuskan kiraan. Kad kecil di Jadual, kad Konsistensi (30 hari) di Rekod.
- Statistik (tab Kalendar): jumlah muka surat diulang minggu ini, bulan ini, dan purata sehari 30 hari lepas.
- Juzuk yang sedang dihafal masuk giliran sebagai separuh pertama sebaik separuh itu siap.
- Hafalan baru ikut templat mingguan (minggu bermula Isnin), dua pilihan:
  - **2 minggu (10 ms seminggu):** Isn–Sel ms 1–5, Rab–Kha ms 6–10, Jum ms 1–10, Sab & Ahd ulang. Minggu kedua: 11–15, 16–20, Jum 11–20, Sab 1–10, Ahd 11–20.
  - **4 minggu (5 ms seminggu):** satu muka surat baru sehari Isn–Jum; Sab & Ahd ulang semua yang sudah dihafal (1–5, 1–10, 1–15, 1–20).
- Setiap hari boleh diubah sendiri (muka surat lain atau tiada hafalan). Jadual boleh disusun semula mulai minggu ini atau minggu depan; muka surat sebelum titik mula dianggap sudah dihafal.
- Hanya muka surat yang direkod dikira dihafal. Yang tertinggal kekal belum; ia diulang dalam jadual minggu itu, dan jika masih belum direkod selepas jadual habis, ia jadi tugas sehingga juzuk lengkap.
- Rekod: muka surat yang belum pernah dihafal direkod sebagai hafalan baru, selainnya sebagai ulangan juzuk semasa.
- Susun dengan AI: pengguna menulis sasaran, menampal teks yang disediakan dalam app Claude, dan menampal jawapannya semula. App tidak menghubungi mana-mana pelayan. `semakAI` membuang tarikh, juzuk atau muka surat yang tidak sah; tiada apa-apa berubah sehingga "Setuju dan pasang" ditekan (`gunaAI`). Isi catatan tidak disertakan, hanya bilangannya.
- AI juga boleh mengubah jadual semasa: menetapkan juzuk giliran pada tarikh lain (`tt`), dan membuang atau menukar rancangan khusus dan hari tebuk. Tarikh lain diisi ikut turutan. Hari tanpa juzuk giliran hanya dibenarkan jika hari itu ada ulangan lain, supaya setiap hari tetap ada ulangan. Juzuk yang sudah mula dibaca hari ini tidak boleh dianjak.
- Jadual hafalan daripada AI menetapkan setiap hari (`plan.ai` = anggaran siap); templat mingguan tidak digunakan sehingga jadual disusun semula sendiri.
- Hari tebuk: soalan sambung ayat daripada catatan juzuk itu, sebagai tugas pada tarikhnya. Yang terlepas dibawa ke hari berikutnya sebagai satu kad. Tanpa catatan, ia dipapar tetapi tidak dikira sebagai tugas.

## Jalankan

```sh
python3 -m http.server 8000
node --test ujian/*.test.js
```

`ujian/skrin.test.js` membuka setiap skrin dalam Chromium tersembunyi dan menyemak tiada ralat. Ia perlukan Playwright (`npm i -g playwright && npx playwright install chromium`); tanpanya ujian itu dilangkau.

Naikkan `VERSION` dalam `sw.js` setiap kali fail app berubah.

## Storan

Semua rekod dalam `localStorage` dengan awalan `itqan.`, dalam telefon sahaja. Cache luar talian berawalan `itqan-`; fon mushaf dalam `itqan-mushaf` kekal merentas versi.

## Sumber data dan lesen

- Teks Quran dan susun atur Mushaf Madinah: KFGQPC, riwayat Hafs, melalui dataset [quran-text](https://github.com/quran-ws/quran-text) (CC BY 4.0).
- Fon `data/hafs.ttf` (KFGQPC HAFS Uthmanic Script 3.0, 2010): lesen di dalam fail membenarkan guna, salin dan edar secara percuma; tidak boleh dijual atau diubah. Jangan subset atau tukar formatnya.
- Fon mushaf `data/qcf1/` (KFGQPC QCF V1, 604 fail) daripada [qpc-fonts](https://github.com/mustafa0x/qpc-fonts), dan pecahan baris 1405H daripada `quran-madina-html` 2.2.2. Metadata fon hanya menyebut "All rights reserved"; kebenaran edar secara bertulis **belum ditemui** (semakan 2026-12-19, laman terma rasmi 404).
- Bingkai nama surah: QCF4 QBSML (`quran-qcf4` 1.1.0).
- Fon `fon/amiri-700-*.woff2`: Amiri Bold (SIL Open Font License 1.1), disimpan sendiri supaya app tidak bergantung pada Google Fonts.
