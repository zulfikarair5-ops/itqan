# Itqan

App murajaah peribadi, disalin daripada [Shafawi](https://github.com/zulfikarair5-ops/Shafawi) pada commit `7b11226` (19 Dis 2026). Shafawi asal tidak disentuh.

## Fail tambahan

| Fail | Isi |
|---|---|
| `jadual.js` | Logik jadual sahaja, tiada skrin |
| `murajaah.js` | Tab Murajaah, kad "Hari ini", teks BM dan EN |
| `tema.css` | Palet hijau Shafawi, rata dengan sedikit unsur kaca; gaya skrin murajaah |
| `ujian/jadual.test.js` | Ujian logik jadual |

`app.js` menyambung ciri ini di satu tempat (`window.Murajaah`), selain kad Utama, sandaran dan kunci storan. Untuk menyalin pembaikan daripada Shafawi, ubah `app.js` dan `styles.css` dan kekalkan bahagian tersebut.

## Peraturan jadual

- Giliran biasa: juzuk yang sudah dapat dibaca ikut turutan, sejuzuk sehari. Tertinggal sehari, giliran tunggu.
- Lancar: juzuk pergi ke hujung giliran. Belum lancar: ulang sekali lagi esok, kemudian giliran bersambung.
- Boleh baca separuh juzuk; separuh lagi disambung esok atau kemudian pada hari sama.
- Juzuk yang sedang dihafal masuk giliran sebagai separuh pertama sebaik separuh itu siap.
- Hafalan baru dihadkan 3 muka surat sehari. Tempoh 7 hingga 60 hari: butang 1–4 minggu, dilaras dengan − / +.
- Muka surat diagih sekata sepanjang tempoh. Bila tempoh melebihi bilangan muka surat, ada hari tanpa hafalan baru (ulang yang baru dapat sahaja).
- Sabtu & Ahad hari ulang (suis dalam pemilih tempoh, asal hidup; jadual lama tanpa medan `hu` dianggap hidup): tiada hafalan baru pada hujung minggu, dan tugas "Hari ulang" meliputi semua muka surat juzuk semasa yang sudah dihafal. Kadar dan tarikh siap dikira ikut hari Isnin–Jumaat sahaja. Giliran ulangan juzuk lama berjalan seperti biasa.

## Jalankan

```sh
python3 -m http.server 8000
node --test ujian/*.test.js
```

Naikkan `VERSION` dalam `sw.js` setiap kali fail app berubah.

## Storan

Semua rekod dalam `localStorage` dengan awalan `itqan.`, dalam telefon sahaja. Cache luar talian berawalan `itqan-`.

## Sumber data dan lesen

- Teks Quran dan susun atur Mushaf Madinah: KFGQPC, riwayat Hafs, melalui dataset [quran-text](https://github.com/quran-ws/quran-text) (CC BY 4.0).
- Fon `data/hafs.ttf` (KFGQPC HAFS Uthmanic Script 3.0, 2010): lesen di dalam fail membenarkan guna, salin dan edar secara percuma; tidak boleh dijual atau diubah. Jangan subset atau tukar formatnya.
- Fon mushaf `data/qcf1/` (KFGQPC QCF V1, 604 fail) daripada [qpc-fonts](https://github.com/mustafa0x/qpc-fonts), dan pecahan baris 1405H daripada `quran-madina-html` 2.2.2. Metadata fon hanya menyebut "All rights reserved"; kebenaran edar secara bertulis **belum ditemui** (semakan 2026-12-19, laman terma rasmi 404).
- Bingkai nama surah: QCF4 QBSML (`quran-qcf4` 1.1.0).
