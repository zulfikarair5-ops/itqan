// Ujian skrin: buka app dalam pelayar tersembunyi (Playwright + Chromium), tekan butang utama,
// dan pastikan setiap skrin dilukis tanpa ralat. Dilangkau jika Playwright tiada dalam mesin ini.
// Jalankan: node --test ujian/*.test.js
const test = require('node:test'), A = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');

let chromium = null;
try { ({ chromium } = require('playwright')); } catch (_) { /* tiada Playwright */ }
const ROOT = path.join(__dirname, '..');
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };

function pelayan() {
  const srv = http.createServer((req, res) => {
    const p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    const f = path.join(ROOT, p || 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

const hari = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv'); };

test('skrin app', { skip: !chromium && 'Playwright tiada' }, async t => {
  const srv = await pelayan(), URL0 = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch();
  t.after(async () => { await b.close(); srv.close(); });

  // Buka halaman baru; kumpul ralat dan permintaan ke hos luar.
  async function buka(mode = 'light', data = null) {
    const c = await b.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, colorScheme: mode, serviceWorkers: 'block' });
    const p = await c.newPage(), ralat = [], luar = [];
    p.on('pageerror', e => ralat.push(e.message));
    // Ralat rangkaian (contoh fon bingkai surah dari CDN tidak dapat dicapai di mesin ujian) tidak dikira.
    p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource: net::/.test(m.text())) ralat.push(m.text()); });
    p.on('request', r => { if (!r.url().startsWith(URL0) && !r.url().startsWith('data:')) luar.push(r.url()); });
    if (data) await c.addInitScript(d => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, JSON.stringify(v)); }, data);
    await p.goto(URL0);
    await p.waitForSelector('#view .loading', { state: 'detached', timeout: 15000 });
    return { c, p, ralat, luar };
  }
  const tab = async (p, n) => { await p.click(`[data-tab-go=${n}]`); await p.waitForTimeout(300); };
  const teks = p => p.locator('#view').innerText();

  await t.test('Utama: 3 bahagian dan 4 tab bawah, tiada butang BM/EN', async () => {
    const { c, p, ralat, luar } = await buka();
    A.equal(await p.locator('nav .tab').count(), 4);
    A.equal(await p.locator('[data-lang]').count(), 0);
    const x = await teks(p);
    for (const k of ['Jadual murajaah', 'Tebuk hafazan', 'Catatan']) A.match(x, new RegExp(k, 'i'));
    A.deepEqual(ralat, []); A.deepEqual(luar, []);
    await c.close();
  });

  await t.test('Murajaah: susun jadual, kemudian Jadual, Peta juzuk dan Rekod', async () => {
    const { c, p, ralat } = await buka();
    await tab(p, 'murajaah');
    A.match(await teks(p), /Susun jadual anda/);
    await p.getByText('Mula jadual').last().click();
    await p.waitForTimeout(300);
    A.match(await teks(p), /Jadual hari ini/i);
    for (const [s, cari] of [['Peta juzuk', /\b30\b/], ['Rekod', /Ulangan juzuk cerah/]]) {
      await p.locator('.seg button', { hasText: s }).first().click();
      await p.waitForTimeout(300);
      A.match(await teks(p), cari, s);
    }
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Hari berturut-turut: kad padat di Jadual, rekod terpanjang & statistik di Rekod', async () => {
    const log = [-2, -1].map((n, i) => ({ id: 'x' + i, jenis: 'bebas', juz: 1, dari: 1, ke: 2, d: hari(n), t: hari(n) + 'T12:00:00.000Z' }));
    const mj = { v: 3, sedia: true, plan: null, gilir: [1, 2, 3], ul: null, tunggak: [], akhir: {}, log, lk: [] };
    const { c, p, ralat } = await buka('light', { 'itqan.mj': mj });
    await tab(p, 'murajaah');
    const k = p.locator('.stj');
    A.match(await k.innerText(), /^2 hari berturut-turut/);
    A.equal(await p.locator('.stj .sj').count(), 7);
    A.equal(await p.locator('.stj .sj i.kini').count(), 1);
    const tinggi = (await k.boundingBox()).height;
    A.ok(tinggi >= 60 && tinggi <= 96, 'tinggi kad streak ' + tinggi);
    // Tiada kemajuan lagi: tiada bar kosong; Rekod dan Langkau hari ini ada.
    A.equal(await p.locator('.tj .gb').count(), 0);
    A.equal(await p.locator('.tj [data-tg=ulang]').count(), 1);
    A.equal(await p.locator('.tj [data-lk]').count(), 1);
    A.match(await p.locator('.jh p').first().innerText(), /, \d+ \w+ · 1 tugasan belum siap/);
    // Langkau tanpa bacaan: streak belum putus sehingga hari berlalu.
    await p.locator('.tj [data-lk]').click(); await p.waitForTimeout(300);
    A.doesNotMatch(await p.locator('.tjd.lk').innerText(), /streak/i);
    A.match(await k.innerText(), /^2 hari berturut-turut/);
    if (process.env.GAMBAR_DIR) await p.screenshot({ path: `${process.env.GAMBAR_DIR}/langkau.png` });
    await p.locator('.tjd.lk [data-tg=lk]').click(); await p.waitForTimeout(300);
    // Kandungan tab lain tidak muncul dalam Jadual.
    const x = await teks(p);
    A.doesNotMatch(x, /Sejarah bacaan|Konsistensi|Rekod ulangan yang dah buat|Rancang jadual/i);
    await p.locator('.mjs button', { hasText: 'Rekod' }).click();
    await p.waitForTimeout(300);
    A.match(await p.locator('.kon').innerText(), /Konsistensi murajaah/);
    A.match(await p.locator('.kon').innerText(), /rekod terpanjang/);
    A.equal(await p.locator('.kon .cal i').count(), 30);
    A.equal(await p.locator('.kon .cal i.ada').count(), 2);
    A.equal(await p.locator('.rst > div').count(), 3);
    A.match(await teks(p), /Sejarah bacaan/i);
    A.equal(await p.locator('.rkd .lg').count(), 2);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Jadual Hari ini: langkau, rekod, semua selesai, batal dari Rekod, tiada limpahan mendatar', async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [1, 2, 3], ul: null, tunggak: [], akhir: {}, log: [], lk: [] };
    const { c, p, ralat } = await buka('dark', { 'itqan.mj': mj });
    await tab(p, 'murajaah');
    A.ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), 'limpahan mendatar');
    await p.locator('.tj [data-lk]').click(); await p.waitForTimeout(300);
    A.equal(await p.locator('.tjd.lk').count(), 1);
    await p.locator('.tjd.lk [data-tg=lk]').click(); await p.waitForTimeout(300);
    A.equal(await p.locator('.tj [data-tg=ulang]').count(), 1);
    await p.locator('.tj [data-tg=ulang]').click();
    const pb = await p.locator('dialog.hl .pb').boundingBox();
    await p.mouse.click(pb.x + pb.width - 2, pb.y + 20);
    await p.click('#hl-ok'); await p.waitForTimeout(300);
    A.match(await p.locator('.jk.ok').innerText(), /Semua selesai!/);
    A.equal(await p.locator('.tjd[data-sd]').count(), 1);
    // Butiran kad selesai: batal rekod terakhir.
    await p.locator('.tjd[data-sd]').click();
    A.ok(await p.locator('dialog.hl #hb').isVisible());
    await p.locator('dialog.hl .hl-x').click();
    await p.locator('.mjs button', { hasText: 'Rekod' }).click(); await p.waitForTimeout(300);
    await p.locator('.rkd [data-mj=batal]').click(); await p.waitForTimeout(300);
    await p.locator('.mjs button', { hasText: 'Jadual' }).click(); await p.waitForTimeout(300);
    A.equal(await p.locator('.tj [data-tg=ulang]').count(), 1);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Leret kembali dari nota ke Peta juzuk membuka semula helaian muka surat', async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [1, 2], ul: null, tunggak: [], akhir: {}, log: [], lk: [] };
    const notes = [{ id: 'n1', surah: 1, ayah: 2, kategori: 'Perkataan', lain: '', perkataan: 'uji', ulangan: [0, 0, 0, 0, 0], selesai: false, dibuat: new Date().toISOString() }];
    const { c, p, ralat } = await buka('light', { 'itqan.mj': mj, 'itqan.notes': notes });
    await tab(p, 'murajaah');
    await p.locator('.seg button', { hasText: 'Peta juzuk' }).first().click();
    await p.waitForTimeout(300);
    await p.click('[data-cp="1"]');
    await p.locator('dialog.hl [data-nota]').first().click();
    await p.waitForTimeout(400);
    A.equal(await p.evaluate(() => location.hash), '#notad');
    await p.goBack();                       // sama seperti leret ke kanan di iPhone
    await p.waitForTimeout(500);
    A.equal(await p.evaluate(() => location.hash), '#murajaah');
    A.ok(await p.locator('dialog.hl[open]').isVisible(), 'helaian muka surat tidak dibuka semula');
    A.match(await p.locator('dialog.hl').innerText(), /ms 1/);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Jadual: Hari ini / Minggu ini / Bulan ini, rancangan khusus, sejarah di Rekod, peta malap boleh ditekan', async () => {
    const isn = (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('sv'); })();
    const log = [{ id: 'a', jenis: 'bebas', juz: 1, dari: 1, ke: 3, d: hari(0), t: hari(0) + 'T08:00:00.000Z' }];
    const mj = { v: 3, sedia: true, plan: { juz: 5, n: 20, siap: 5, minggu: [{ m: isn, a: 1, p: 10 }], ubah: {} }, gilir: [1, 2, 3], ul: null, tunggak: [], akhir: {}, log, lk: [] };
    const nota = (id, surah, ayah) => ({ id, surah, ayah, kategori: 'Perkataan', lain: '', perkataan: id, ulangan: [0, 0, 0, 0, 0], selesai: false, dibuat: new Date().toISOString() });
    const notes = [nota('n47', 4, 47), nota('n24', 4, 24), nota('n37', 4, 37)];
    const { c, p, ralat } = await buka('dark', { 'itqan.mj': mj, 'itqan.notes': notes });
    await tab(p, 'murajaah');
    A.match(await teks(p), /Jadual hari ini/);
    A.match(await teks(p), /Rekod bacaan lain/);
    await p.locator('.jps button', { hasText: 'Minggu ini' }).click(); await p.waitForTimeout(200);
    A.equal(await p.locator('.wk-r [data-wd]').count(), 7);
    A.match(await p.locator('.jh h2').innerText(), /Jadual minggu ini/);
    A.equal(await p.locator('[data-mj=susun]').count(), 1);
    await p.locator('[data-mgn="1"]').click(); await p.waitForTimeout(200);
    A.match(await p.locator('.jh h2').innerText(), /Jadual minggu depan/);
    await p.locator('[data-mgn="-1"]').click(); await p.waitForTimeout(200);
    await p.locator('.wk-r [data-wd]').nth(6).click(); await p.waitForTimeout(200);
    A.match(await p.locator('.jday-h').innerText(), /^Ahad, /);
    await p.locator('.jps button', { hasText: 'Bulan ini' }).click(); await p.waitForTimeout(200);
    A.ok(await p.locator('[data-bd]').count() >= 28);
    await p.locator('[data-bln="1"]').click(); await p.waitForTimeout(200);
    await p.locator('[data-bln="-1"]').click(); await p.waitForTimeout(200);
    // Tambah rancangan khusus untuk hari ini, kemudian ia jadi tugas yang boleh direkod.
    await p.locator('[data-mj=khas]').click();
    // Roda tarikh: hari, bulan, tahun; tarikh asal hari ini.
    A.equal(await p.locator('dialog.hl .rd-w').count(), 3);
    await p.waitForTimeout(200);
    A.match(await p.locator('dialog.hl .rd-t').innerText(), /hari ini/);
    await p.selectOption('#kj', '3'); await p.selectOption('#kk', '4');
    await p.click('#hl-ok'); await p.waitForTimeout(300);
    A.ok(await p.locator('.jday [data-rk]').count() >= 1);
    A.match(await p.locator('[data-mj=rcs]').innerText(), /1 rancangan akan datang/);
    await p.locator('[data-mj=rcs]').click();
    A.equal(await p.locator('dialog.hl [data-rk]').count(), 1);
    await p.locator('dialog.hl .hl-x').click();
    await p.locator('.jps button', { hasText: 'Hari ini' }).click(); await p.waitForTimeout(200);
    A.match(await p.locator('.tjs').first().innerText(), /Rancangan khusus/i);
    await p.locator('[data-tg=khas]').click();
    const pb = await p.locator('dialog.hl .pb').boundingBox();
    await p.mouse.click(pb.x + pb.width - 4, pb.y + 20);
    await p.click('#hl-ok'); await p.waitForTimeout(300);
    // Kad selesai muncul selepas gerakan kad penuh tamat.
    await p.locator('.tj.siap').waitFor({ state: 'detached' });
    A.match(await p.locator('.tjs.sm').innerText(), /Rancangan khusus/);
    await p.locator('.mjs button', { hasText: 'Rekod' }).click(); await p.waitForTimeout(300);
    A.match(await p.locator('.rkd').innerText(), /Rancangan khusus/);
    // Peta juzuk malap: tekan muka surat, catatan tersusun ikut ayat.
    await p.locator('.mjs button', { hasText: 'Peta juzuk' }).click(); await p.waitForTimeout(300);
    const kotak = p.locator('[data-mpk]');
    A.equal(await kotak.count(), 20);
    const ada = p.locator('[data-mpk]:has(.cp-t)');
    A.ok(await ada.count() >= 1);
    await ada.first().click();
    A.ok(await p.locator('dialog.hl[open]').isVisible());
    await p.locator('dialog.hl .hl-x').click();
    await p.locator('.mjs button', { hasText: 'Jadual' }).click(); await p.waitForTimeout(200);
    await p.locator('[data-mj=lain]').click(); await p.selectOption('#lj', '5'); await p.selectOption('#lk', '20');
    // Rekod bacaan lain untuk semalam (terlupa): roda tarikh undur sehari, simpan, dan semalam ada dalam sejarah.
    await p.waitForTimeout(300);
    const roda = p.locator('dialog.hl .rd-w[data-k=d]');
    const sb = await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.getDate(); });
    await roda.evaluate((w, n) => { const i = [...w.querySelectorAll('button')].findIndex(b => b.textContent.trim() === String(n)); w.scrollTop = i * 40; }, sb);
    await p.waitForTimeout(600);
    await p.click('#hl-ok'); await p.waitForTimeout(300);
    const L = await p.evaluate(() => JSON.parse(localStorage.getItem('itqan.mj')).log);
    A.equal(L[L.length - 1].d, (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('sv'); })());
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Tebuk: pilih mod, mula sesi, dan sejarah sesi dalam tab Tebuk', async () => {
    const sesi = [{ t: new Date().toISOString(), cfg: { mode: 'juz', juz: 1, surah: 1, from: 1, to: 20, skop: 0 }, key: 'juz:1', n: 10, s: 8, p: 7, pts: 15, max: 20 }];
    const { c, p, ralat } = await buka('dark', { 'itqan.sesi': sesi });
    await tab(p, 'uji');
    const x = await teks(p);
    A.match(x, /Tebuk Hafazan/); A.match(x, /Sesi lepas/i); A.match(x, /Juzuk 1/);
    await p.click('#mula');
    await p.waitForTimeout(500);
    A.ok((await teks(p)).length > 20, 'skrin soalan kosong');
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Langkau kekal selepas app dibuka semula; hafalan tertinggal tidak hijau dalam Peta', async () => {
    const isn = (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('sv'); })();
    const mj = { v: 3, sedia: true, plan: { juz: 5, n: 20, siap: 2, ms: [1, 3], minggu: [{ m: isn, a: 1, p: 5 }], ubah: {} }, gilir: [1, 2, 3], ul: null, tunggak: [], akhir: {}, log: [], lk: [] };
    const { c, p, ralat } = await buka('light');
    await p.evaluate(x => localStorage.setItem('itqan.mj', JSON.stringify(x)), mj);
    const semula = async () => { await p.reload(); await p.waitForSelector('#view .loading', { state: 'detached' }); await tab(p, 'murajaah'); };
    await semula();
    await p.locator('.tj [data-lk]').click(); await p.waitForTimeout(300);
    A.match(await p.locator('.tjd.lk').innerText(), /Dilangkau\s+Batal langkau/);
    await semula();
    A.equal(await p.locator('.tjd.lk').count(), 1, 'langkau hilang selepas dibuka semula');
    await p.locator('.mjs button', { hasText: 'Peta juzuk' }).click(); await p.waitForTimeout(300);
    A.match(await teks(p), /2 daripada 20 muka surat sudah dihafal/);
    A.deepEqual(await p.locator('[data-mpk].ok').evaluateAll(L => L.map(x => +x.dataset.mpk)), [1, 3]);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Emas = hafalan, hijau = ulangan; dua catatan pada ayat sama = satu ayat lemah; istilah Catatan sahaja', async () => {
    const hari = new Date().toLocaleDateString('sv');
    const mj = { v: 3, sedia: true, plan: null, gilir: [3, 4], ul: { d: hari, juz: 3, dari: 1, ke: 20, baca: 0 }, tunggak: [], akhir: {}, log: [], lk: [] };
    const nota = (id, ayah) => ({ id, surah: 2, ayah, kategori: 'Perkataan', lain: '', perkataan: id, ulangan: [0, 0, 0, 0, 0], selesai: false, dibuat: new Date().toISOString() });
    const { c, p } = await buka('light');
    await p.evaluate(([m, n]) => { localStorage.setItem('itqan.mj', JSON.stringify(m)); localStorage.setItem('itqan.notes', JSON.stringify(n)); }, [mj, [nota('a', 255), nota('b', 255), nota('c', 256)]]);
    await p.reload(); await p.waitForSelector('#view .loading', { state: 'detached' }); await tab(p, 'murajaah');
    A.match(await p.locator('.tj').first().innerText(), /2 ayat lemah/);
    await p.click('[data-jp=bl]'); await p.waitForTimeout(300);
    const rgb = k => p.locator('.jleg i.' + k).evaluate(e => getComputedStyle(e).backgroundColor.match(/\d+/g).map(Number));
    const [h, u] = [await rgb('t-h'), await rgb('t-u')];
    A.ok(h[0] > h[1], 'hafalan patut emas'); A.ok(u[1] > u[0], 'ulangan patut hijau');
    await tab(p, 'library');
    A.doesNotMatch(await teks(p), /\bnota\b/i);
    await c.close();
  });

  await t.test('Senarai ayat lemah menunjukkan tiga perkataan pertama ayat', async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [3, 4], ul: { d: hari(), juz: 3, dari: 6, ke: 20, baca: 0 }, tunggak: [], akhir: {}, log: [], lk: [] };
    const nota = { id: 'a', surah: 2, ayah: 275, kategori: 'Kepala muka surat', lain: '', perkataan: '', ulangan: [0, 0, 0, 0, 0], selesai: false, dibuat: new Date().toISOString() };
    const { c, p, ralat } = await buka('dark', { 'itqan.mj': mj, 'itqan.notes': [nota] });
    await tab(p, 'murajaah');
    const awal = async () => (await p.locator('dialog.hl .dn-a').innerText()).normalize('NFD').replace(/[^\u0621-\u064A\u0671 ]/g, '');
    await p.locator('.tj').getByText('Rekod', { exact: true }).click(); await p.waitForTimeout(400);
    A.equal(await awal(), 'ٱلذين يأكلون ٱلربوا'.normalize('NFD').replace(/[^\u0621-\u064A\u0671 ]/g, ''));
    if (process.env.GAMBAR) await p.screenshot({ path: process.env.GAMBAR });
    await p.locator('dialog.hl .hl-x').click();
    await p.locator('.seg button', { hasText: 'Peta juzuk' }).first().click();
    await p.locator('[data-cp="6"]').click(); await p.waitForTimeout(300);
    A.equal((await awal()).split(' ').length, 3);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Tambah Catatan dalam Rekod: satu butang, tekan ayat pada mushaf, catatan lain, amaran sebelum buang, disimpan ke Catatan', async () => {
    const hari = new Date().toLocaleDateString('sv');
    const mj = { v: 3, sedia: true, plan: null, gilir: [3, 4], ul: { d: hari, juz: 3, dari: 1, ke: 20, baca: 0 }, tunggak: [], akhir: {}, log: [], lk: [] };
    const { c, p, ralat } = await buka('light', { 'itqan.mj': mj });
    await tab(p, 'murajaah');
    await p.locator('.tj [data-tg=ulang]').click();
    await p.locator('.pb').focus(); for (let i = 0; i < 12; i++) await p.keyboard.press('ArrowRight');
    A.equal(await p.locator('dialog button', { hasText: /catatan|kesalahan/i }).count(), 1, 'satu butang sahaja');
    A.equal(await p.locator('#hl-tk').innerText(), 'Tambah Catatan');
    await p.click('#hl-tk');
    A.equal(await p.locator('dialog [data-m]').count(), 12, 'hanya muka surat yang diulang');
    A.equal(await p.locator('#tk-ok').isDisabled(), true);
    await p.click('[data-m="12"]');
    // Indeks ayat global: 293 ayat sebelum Ali 'Imran.
    const tk = async ay => { const g = 293 + ay - 1; await p.locator(`.tk-m span[data-g="${g}"]`).first().click(); };
    await p.locator('.tk-m span[data-g]').first().waitFor();
    await tk(24); await p.locator('[data-k="Kepala ayat"]').click(); await p.fill('#tk-t', 'catatan saya');
    await tk(25); A.equal(await p.inputValue('#tk-t'), '');
    await tk(24); A.equal(await p.inputValue('#tk-t'), 'catatan saya', 'teks kekal bila bertukar ayat');
    A.match(await p.locator('#tk-ok').innerText(), /Simpan 2 catatan/);
    await p.locator('dialog .hl-x').click();
    A.equal(await p.locator('#tk-ok').count(), 1, 'tutup kali pertama hanya memberi amaran');
    A.match(await p.locator('#tk-w').innerText(), /2 catatan belum disimpan/);
    await p.click('#tk-ok');
    A.match(await p.locator('#hl-tk').innerText(), /2 ayat disimpan ke Catatan/);
    A.match(await p.locator('dialog .pb-t b').innerText(), /ms 1.12/, 'kembali ke helaian rekod dengan slide kekal');
    const n = await p.evaluate(() => JSON.parse(localStorage.getItem('itqan.notes')).map(x => [x.surah, x.ayah, x.kategori, x.perkataan]));
    A.deepEqual(n, [[3, 24, 'Kepala ayat', 'catatan saya'], [3, 25, 'Perkataan', '']]);
    await p.locator('dialog .hl-x').click(); await tab(p, 'library');
    A.equal(await p.locator('[data-open]').count(), 2);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Gerakan selepas rekod: kad penuh, streak bertambah, juzuk malap jadi cerah dalam Peta', async () => {
    const log = [{ id: 'x', jenis: 'bebas', juz: 1, dari: 1, ke: 2, d: hari(-1), t: hari(-1) + 'T12:00:00.000Z' }];
    const ms = Array.from({ length: 19 }, (_, i) => i + 1);
    const d = new Date(), isnin = hari(-((d.getDay() + 6) % 7));
    const mj = { v: 3, sedia: true, plan: { juz: 4, n: 20, siap: 19, ms, minggu: [{ m: isnin, a: 16, p: 5 }], ubah: { [hari()]: [20, 20] } }, gilir: [1, 2], ul: null, tunggak: [], akhir: {}, log, lk: [] };
    const { c, p, ralat } = await buka('light', { 'itqan.mj': mj });
    await tab(p, 'murajaah');
    const rekod = async (k, f) => {
      await p.locator(`.tj [data-tg=${k}]`).click();
      const pb = await p.locator('dialog.hl .pb').boundingBox();
      await p.mouse.click(pb.x + pb.width * f - 2, pb.y + 20); await p.click('#hl-ok');
    };
    await rekod('ulang', 0.5); await p.waitForTimeout(1200);
    A.equal(await p.locator('.tj.siap').count(), 0);
    A.match(await p.locator('.tj .gb-t').innerText(), /11 \/ 21 ms/);
    await rekod('ulang', 1);
    await p.locator('.tj.siap.ok').waitFor();
    await p.locator('.tj.siap').waitFor({ state: 'detached' });
    await p.waitForTimeout(400);
    A.ok(await p.locator('.tjd[data-sd]').isVisible());
    A.match(await p.locator('.stj-t').innerText(), /^2 hari/);
    await rekod('baru', 1);
    A.equal(await p.locator('.ptk [data-juz="4"].hafal').count(), 1);
    await p.locator('.ptk [data-juz="4"].dapat').waitFor();
    A.match(await p.locator('.ptk-s').innerText(), /^3 daripada 30/);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Reduce Motion: tiada kad gerakan, keputusan terus dipapar', async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [1, 2], ul: null, tunggak: [], akhir: {}, log: [], lk: [] };
    const { c, p, ralat } = await buka('light', { 'itqan.mj': mj });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await tab(p, 'murajaah');
    await p.locator('.tj [data-tg=ulang]').click();
    const pb = await p.locator('dialog.hl .pb').boundingBox();
    await p.mouse.click(pb.x + pb.width - 2, pb.y + 20); await p.click('#hl-ok');
    A.equal(await p.locator('.tj.siap').count(), 0);
    A.ok(await p.locator('.jk.ok').isVisible());
    A.ok(await p.locator('.tjd[data-sd]').isVisible());
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Latih ayat lemah: tiga ayat daripada bacaan hari ini, dapat menanda satu ulangan, sekali sehari', async () => {
    const nt = (id, ayah, u) => ({ id, surah: 2, ayah, kategori: 'Perkataan', lain: '', perkataan: 'uji', ulangan: [0, 1, 2, 3, 4].map(i => i < u ? 1 : 0), selesai: false, dibuat: hari(-3) + 'T10:00:00Z' });
    // 2:30 = ms 5, 2:200 di luar bacaan (juzuk 2); ayat 1:1 menguji ayat pertama surah.
    const notes = [nt('a', 10, 0), nt('b', 20, 4), nt('c', 30, 3), nt('d', 40, 4), nt('x', 200, 0), { ...nt('s', 1, 0), surah: 1 }];
    const log = [{ id: 'x', jenis: 'ulang', habis: true, juz: 1, dari: 1, ke: 20, d: hari(), t: new Date().toISOString() }];
    const mj = { v: 3, sedia: true, plan: null, gilir: [2, 1], ul: { d: hari(), juz: 1, dari: 1, ke: 20, baca: 20 }, tunggak: [], akhir: {}, log, lk: [] };
    const { c, p, ralat } = await buka('dark', { 'itqan.mj': mj, 'itqan.notes': notes });
    await tab(p, 'murajaah');
    const nota = () => p.evaluate(() => Object.fromEntries(JSON.parse(localStorage['itqan.notes']).map(n => [n.id, n])));
    await p.click('[data-mj=latih]');
    A.match(await p.locator('.lt-q').innerText(), /ayat pertama surah ini/);
    for (const v of [1, 0, 1]) { A.equal(await p.locator('#lt-j').count(), 0); await p.click('#lt-b'); await p.click(`[data-v="${v}"]`); }
    A.match(await p.locator('.lt-r').innerText(), /2 daripada 3 ayat dapat/);
    let N = await nota();
    A.deepEqual(['s', 'a', 'c'].map(k => N[k].ulangan.filter(Boolean).length), [1, 0, 4]);
    A.equal(N.x.latih, undefined);
    await p.click('#lt-ok');
    A.match(await p.locator('.lt-k').innerText(), /3 sudah dilatih · 2 lagi/);
    await p.click('[data-mj=latih]');
    await p.click('#lt-b'); await p.click('[data-v="1"]');
    N = await nota(); A.ok(N.b.arkib, 'lima ulangan lengkap masuk Arkib');
    await p.locator('dialog.hl .hl-x').click();
    A.match(await p.locator('.lt-k').innerText(), /4 sudah dilatih · 1 lagi/);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Latih ayat lemah: ayat sebelum ditunjuk penuh; jawapan kelihatan walaupun ayat itu sangat panjang', async () => {
    const notes = [81, 283].map((ayah, i) => ({ id: 'n' + i, surah: i ? 2 : 3, ayah, kategori: 'Perkataan', lain: '', perkataan: '', ulangan: [0, 0, 0, 0, 0], selesai: false, dibuat: hari(-3) + 'T10:00:00Z' }));
    const log = [{ id: 'x', jenis: 'ulang', habis: true, juz: 3, dari: 1, ke: 20, d: hari(), t: new Date().toISOString() }];
    const mj = { v: 3, sedia: true, plan: null, gilir: [4, 3], ul: { d: hari(), juz: 3, dari: 1, ke: 20, baca: 20 }, tunggak: [], akhir: {}, log, lk: [] };
    const { c, p, ralat } = await buka('dark', { 'itqan.mj': mj, 'itqan.notes': notes });
    await tab(p, 'murajaah'); await p.click('[data-mj=latih]');
    // 2:282 (ayat terpanjang) kemudian 3:80: bilangan perkataan penuh, tanpa "…".
    for (const [i, n] of [[0, 128], [1, 14]]) {
      const x = await p.locator('.lt-a .quran').first().innerText();
      A.doesNotMatch(x, /…/); A.ok(x.trim().split(/\s+/).length >= n, `${i}: ${x.trim().split(/\s+/).length} perkataan`);
      if (process.env.GAMBAR_LATIH) { await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.GAMBAR_LATIH}-${i}.png` }); }
      await p.click('#lt-b'); await p.waitForTimeout(400);
      const r = await p.locator('#lt-j').evaluate(e => ({ a: e.getBoundingClientRect().top, t: innerHeight }));
      A.ok(r.a >= 0 && r.a < r.t * .75, 'jawapan kelihatan');
      if (process.env.GAMBAR_LATIH) await p.screenshot({ path: `${process.env.GAMBAR_LATIH}-${i}j.png` });
      await p.click('[data-v="1"]');
    }
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Fon mushaf kekal bila versi app naik', async () => {
    const c = await b.newContext(), p = await c.newPage();
    await p.goto(URL0 + 'manifest.webmanifest');
    // Cache versi lama yang mengandungi satu fon muka surat dan satu fail app.
    const hasil = await p.evaluate(async () => {
      const f = 'data/qcf1/QCF_P001.woff2', l = await caches.open('itqan-v0');
      await l.add(f); await l.add('app.js');
      const r = await navigator.serviceWorker.register('sw.js');
      const w = r.installing || r.waiting || r.active;
      if (w.state !== 'activated') await new Promise(ok => w.addEventListener('statechange', () => w.state === 'activated' && ok()));
      return { lama: await caches.has('itqan-v0'), fon: (await (await caches.open('itqan-mushaf')).keys()).map(x => new URL(x.url).pathname) };
    });
    A.deepEqual(hasil, { lama: false, fon: ['/data/qcf1/QCF_P001.woff2'] });
    await c.close();
  });

  await t.test('Versi baru terus keluar bila app dibuka semula, walaupun pelayan benarkan cache 10 minit', async () => {
    // Pelayan seperti GitHub Pages: max-age=600. Fail tema.css bertukar selepas app dibuka kali pertama.
    let versi = 'lama';
    const s2 = http.createServer((req, res) => {
      const f = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html', h = { 'Cache-Control': 'max-age=600', 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' };
      if (!fs.existsSync(path.join(ROOT, f))) { res.writeHead(404); return res.end(); }
      let isi = fs.readFileSync(path.join(ROOT, f)); if (f === 'tema.css') isi = isi + `\n:root{--ujian:${versi}}`;
      if (f === 'sw.js') isi = String(isi).replace(/itqan-v\d+/, 'itqan-v' + (versi === 'lama' ? 1 : 2));
      res.writeHead(200, h); res.end(isi);
    });
    await new Promise(r => s2.listen(0, '127.0.0.1', r)); t.after(() => { s2.close(); s2.closeAllConnections(); });
    const c = await b.newContext(), u = `http://127.0.0.1:${s2.address().port}/`;
    const nilai = p => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ujian'));
    let p = await c.newPage(); await p.goto(u);
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    A.equal(await nilai(p), 'lama'); await p.close();
    versi = 'baru';
    p = await c.newPage(); await p.goto(u);
    A.equal(await nilai(p), 'baru');
    // Simpanan luar talian versi baru pun mesti berisi fail baru.
    const siap = () => p.evaluate(async () => !!(await caches.has('itqan-v2') && await (await caches.open('itqan-v2')).match('tema.css')));
    for (let i = 0; i < 50 && !await siap(); i++) await p.waitForTimeout(100);
    A.match(await p.evaluate(async () => (await (await caches.open('itqan-v2')).match('tema.css')).text()), /--ujian:baru/);
    await c.close();
  });

  await t.test('Fail sandaran berniat jahat: HTML dalam id atau medan lain tidak masuk ke skrin, nombor ayat pelik ditolak', async () => {
    const html = x => `"><meta http-equiv="refresh" content="0;url=/jahat"><a class="palsu" href="/jahat">${x}</a>`;
    const nota = (id, o) => ({ id, surah: 2, ayah: 102, kategori: 'Perkataan', perkataan: '', ulangan: [], dibuat: '2026-12-01T00:00:00Z', ...o });
    const semak = async p => { await p.waitForTimeout(400); A.equal(new URL(p.url()).pathname, '/'); A.equal(await p.locator('.palsu').count(), 0); };
    // Diimport melalui skrin Catatan.
    let { c, p, ralat } = await buka();
    await tab(p, 'library');
    await p.setInputFiles('#im', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ nota: [
      nota('baik-1'), nota(html('id')), nota('b', { kategori: html('k'), perkataan: html('p'), lain: html('l'), dibuat: html('d'), dikemaskini: html('e') }),
      nota('c', { ayah: 1.5 }), nota('d', { surah: 1.5 }), null] })) });
    await semak(p);
    const ids = await p.evaluate(() => JSON.parse(localStorage.getItem('itqan.notes')).map(n => n.id));
    A.equal(ids.length, 3); A.ok(ids.includes('baik-1')); ids.forEach(i => A.match(i, /^[\w-]{1,40}$/));
    await p.locator('[data-open]').first().click(); await semak(p);
    A.deepEqual(ralat, []); await c.close();
    // Sudah tersimpan dalam telefon sebelum pembetulan ini: masih boleh dibuka dan diarkib.
    ({ c, p, ralat } = await buka('light', { 'itqan.notes': [nota(html('id'), { ulangan: [0, 0, 0, 0, 0] })] }));
    await tab(p, 'library'); await semak(p);
    await p.locator('[data-open]').first().click(); await semak(p);
    A.equal(await p.locator('#nd-back').count(), 1);
    A.deepEqual(ralat, []); await c.close();
  });

  await t.test('Satu catatan aktif bagi setiap ayat: Tambah Catatan dan borang menaikkan kiraan, teks dan jenis kekal', async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [4, 5], ul: { d: hari(), juz: 4, dari: 1, ke: 20, baca: 0 }, tunggak: [], akhir: {}, log: [], lk: [] };
    const nota = (id, ayah, o) => ({ id, surah: 3, ayah, kategori: 'Perkataan', lain: '', perkataan: '', ulangan: [1, 0, 0, 0, 0], selesai: false, dibuat: '2026-12-01T00:00:00.000Z', ...o });
    const { c, p, ralat } = await buka(process.env.GELAP ? 'dark' : 'light', { 'itqan.mj': mj, 'itqan.notes': [
      nota('asal', 112, { perkataan: 'الذلة أين ما' }),
      nota('kosong', 116, { kategori: 'Ayat Mutasyabihat' }), nota('teks', 116, { perkataan: 'teks saya' }),
      nota('arkib', 113, { arkib: true, selesai: true })] });
    const semua = () => p.evaluate(() => JSON.parse(localStorage.getItem('itqan.notes')));
    const gambar = async n => { if (process.env.GAMBAR_DIR) await p.screenshot({ path: `${process.env.GAMBAR_DIR}/${n}.png` }); };
    await tab(p, 'murajaah');
    await p.locator('.tj [data-tg=ulang]').click(); await p.waitForTimeout(300); await gambar('0-rekod');
    await p.click('#hl-tk'); await p.click('[data-m="3"]');
    // Indeks ayat global: 293 ayat sebelum Ali 'Imran.
    const tk = async ay => { const g = 293 + ay - 1; await p.locator(`.tk-m span[data-g="${g}"]`).first().click(); };
    await tk(112);
    A.match(await p.locator('#tk-k').innerText(), /Imran : 112[\s\S]*الذلة أين ما[\s\S]*dikira 2 kali salah/);
    A.equal(await p.locator('#tk-k [data-k]').count(), 0, 'jenis lama kekal, jadi tiada pilihan jenis');
    const terlindung = () => p.evaluate(() => Math.max(...[...document.querySelectorAll('.tk-m .kini')].map(e => e.getBoundingClientRect().bottom)) > document.querySelector('.tk-f').getBoundingClientRect().top);
    A.equal(await terlindung(), false, 'ayat dipilih tidak terlindung di belakang panel');
    await p.waitForTimeout(300); await gambar('1-ada');
    await tk(113); await tk(114); await p.fill('#tk-t', 'tertukar dengan ayat lain'); await p.waitForTimeout(300); await gambar('1-tanda');
    await p.click('[data-m="4"]'); await tk(116);
    await p.click('#tk-ok');
    let n = await semua(); const cari = i => n.find(x => x.id === i);
    A.equal(n.length, 6, 'hanya 113 (dalam Arkib) dan 114 mendapat catatan baru');
    A.equal(cari('asal').kali, 2); A.equal(cari('asal').perkataan, 'الذلة أين ما'); A.equal(cari('asal').kategori, 'Perkataan');
    A.deepEqual(cari('asal').ulangan, [1, 0, 0, 0, 0]);
    A.equal(cari('teks').kali, 2, 'catatan berteks didahulukan'); A.equal(cari('kosong').kali, undefined);
    A.equal(cari('arkib').arkib, true);
    await p.locator('dialog .hl-x').click();
    await p.locator('.seg button', { hasText: 'Peta juzuk' }).first().click(); await p.locator('[data-cp="3"]').click(); await p.waitForTimeout(400);
    A.equal(await p.locator('dialog .dn', { hasText: 'Imran : 112' }).count(), 1);
    A.match(await p.locator('dialog .dn', { hasText: 'Imran : 112' }).innerText(), /2 kali salah/);
    await gambar('2-peta');
    // Peta juzuk: butang yang sama, terus pada muka surat itu; peta di belakang ikut dikemas kini.
    await p.click('#hl-tk'); await p.locator('.tk-m span[data-g]').first().waitFor();
    A.match(await p.locator('dialog h2').innerText(), /Tambah Catatan · Juzuk 4 · ms 3/); A.equal(await p.locator('.tk-p').isVisible(), false);
    await tk(110); await p.waitForTimeout(300); await gambar('7-peta-tambah'); await p.click('#tk-ok'); await p.waitForTimeout(300);
    A.match(await p.locator('#hl-tk').innerText(), /1 ayat disimpan/); await gambar('8-peta-siap');
    A.equal(await p.locator('dialog .dn', { hasText: 'Imran : 110' }).count(), 1); A.equal(await p.locator('[data-cp="3"] .cp-t i').count(), 4);
    await p.locator('dialog .hl-x').click();
    // Borang catatan dalam tab Catatan: ayat yang sudah bercatatan.
    await tab(p, 'library'); await p.click('[data-go=nota]'); await p.waitForSelector('#nf'); await p.selectOption('#fs', '3'); await p.selectOption('#fa', '112');
    A.match(await p.locator('#f-ada').innerText(), /sudah ada catatan[\s\S]*3 kali salah/); A.equal(await p.locator('#fk').count(), 0);
    await p.waitForTimeout(300); await p.locator('#f-ada').scrollIntoViewIfNeeded(); await gambar('3-borang');
    await p.fill('#fw', 'tambahan'); await p.click('#nf [type=submit]'); await p.waitForTimeout(400);
    n = await semua(); A.equal(n.length, 7); A.equal(cari('asal').kali, 3); A.equal(cari('asal').perkataan, 'الذلة أين ما\ntambahan');
    await p.locator('[data-open="asal"]').click(); await p.waitForTimeout(400);
    A.match(await p.locator('.dhead').innerText(), /3 kali salah[\s\S]*salah lagi/); await gambar('4-catatan');
    // Gabung catatan berganda lama: teks kekal, kiraan dicampur, yang lain ke Arkib.
    await tab(p, 'library'); await p.locator('[data-open="kosong"]').click(); await p.waitForTimeout(400); await gambar('6-gabung');
    await p.click('#nd-gb'); n = await semua();
    A.equal(n.length, 7); A.equal(cari('kosong').arkib, true); A.ok(!cari('teks').arkib); A.equal(cari('teks').kali, 3); A.equal(cari('teks').perkataan, 'teks saya');
    A.equal(await p.locator('#nd-gb').count(), 0); A.match(await p.locator('.ncat').innerText(), /teks saya/);
    // Sandaran membawa kiraan bersama.
    await tab(p, 'library'); await gambar('5-senarai');
    await p.locator('.datab summary').click();
    await p.setInputFiles('#im', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ nota: [{ ...cari('asal'), id: 'salinan' }, { ...n[0], id: 'jahat', kali: '<b>x', salahLagi: '<b>x' }] })) });
    await p.waitForTimeout(400);
    n = await semua(); A.equal(cari('salinan').kali, 3); A.ok(cari('salinan').salahLagi); A.equal(cari('jahat').kali, undefined); A.equal(cari('jahat').salahLagi, undefined);
    A.deepEqual(ralat, []);
    await c.close();
  });

  const simpanGambar = async (p, n) => { if (process.env.GAMBAR_DIR) { await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.GAMBAR_DIR}/${n}.png` }); } };
  for (const mod of ['light', 'dark']) await t.test(`Susun semula baki (${mod}): agih, rekod bahagian hari ini, henti, gugurkan`, async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [5, 6, 1, 2, 3, 4], ul: { d: hari(), juz: 4, dari: 1, ke: 20, baca: 0 }, tunggak: [1, 2, 3].map(juz => ({ juz, dari: 1, ke: 20 })), akhir: {}, log: [], lk: [] };
    const { c, p, ralat } = await buka(mod, { 'itqan.mj': mj });
    const data = () => p.evaluate(() => JSON.parse(localStorage.getItem('itqan.mj')));
    await tab(p, 'murajaah');
    A.equal(await p.locator('.tj').count(), 4);
    A.match(await p.locator('.bk').innerText(), /Baki bertimbun\s+60 ms daripada 3 juzuk/);
    await simpanGambar(p, `baki-1-${mod}`);
    await p.click('[data-mj=baki]');
    await p.click('[data-ag="7"]'); A.match(await p.locator('#bk-m').innerText(), /Juzuk 1 ms 1.7\./);
    await p.click('[data-ag="10"]'); A.match(await p.locator('#bk-m').innerText(), /Juzuk 1 ms 1.10\./);
    await simpanGambar(p, `baki-2-${mod}`);
    A.ok(await p.evaluate(() => { const d = document.querySelector('dialog.hl'); return d.scrollWidth <= d.clientWidth; }), 'helaian melimpah');
    await p.click('#hl-ok'); await p.waitForTimeout(300);
    A.equal(await p.locator('.tj').count(), 2);
    A.match(await p.locator('.tj').first().innerText(), /ms 1.10/);
    A.match(await p.locator('.bk').innerText(), /Baki diagih 10 ms sehari\s+60 ms lagi/);
    await simpanGambar(p, `baki-3-${mod}`);
    await p.locator('.tj [data-kk=baki]').click();
    const pb = await p.locator('dialog.hl .pb').boundingBox();
    await p.mouse.click(pb.x + pb.width - 2, pb.y + 20); await p.click('#hl-ok');
    await p.locator('.tj.siap').waitFor(); await p.locator('.tj.siap').waitFor({ state: 'detached' });
    A.equal(await p.locator('.tj').count(), 1);
    A.match(await p.locator('.bk').innerText(), /50 ms lagi/);
    A.deepEqual((await data()).agih.L, [{ juz: 1, dari: 1, ke: 10 }]);
    await p.click('[data-mj=baki]'); await p.click('#bk-h'); await p.waitForTimeout(300);
    A.equal(await p.locator('.tj').count(), 4);
    await p.click('[data-mj=baki]'); await p.click('#bk-x');
    A.equal((await data()).tunggak.length, 3, 'tekan sekali belum menggugurkan');
    A.match(await p.locator('#bk-x').innerText(), /Tekan lagi untuk gugurkan 50 ms/);
    await p.click('#bk-x'); await p.waitForTimeout(300);
    A.equal((await data()).tunggak.length, 0); A.equal(await p.locator('.tj').count(), 1); A.equal(await p.locator('.bk').count(), 0);
    A.deepEqual(ralat, []);
    await c.close();
  });

  for (const mod of ['light', 'dark']) await t.test(`Catatan: bulatan arkib jelas dan bertindak balas bila ditekan (${mod})`, async () => {
    const nota = (id, ayah, o) => ({ id, surah: 2, ayah, kategori: 'Perkataan', lain: '', perkataan: '', ulangan: [1, 0, 0, 0, 0], selesai: false, dibuat: '2026-12-01T00:00:00.000Z', ...o });
    const { c, p, ralat } = await buka(mod, { 'itqan.notes': [nota('a', 253), nota('b', 254), nota('c', 255), nota('d', 256, { arkib: true, selesai: true, diarkib: '2026-12-20T04:00:00.000Z' })] });
    const gambar = async n => { if (process.env.GAMBAR_DIR) await p.screenshot({ path: `${process.env.GAMBAR_DIR}/${n}-${mod}.png` }); };
    const tabs = () => p.locator('[data-tab]').allInnerTexts();
    await tab(p, 'library'); await gambar('arkib-1');
    const tekan = id => p.locator(`.ck:has([data-done=${id}])`).click();
    // Tekan: tanda dan bilangan berubah serta-merta, kad masih ada.
    await tekan('a'); await p.waitForTimeout(350); await gambar('arkib-2');
    A.deepEqual(await tabs(), ['Semua 2', 'Arkib 2']);
    A.ok(await p.locator('.note.pindah [data-done=a]').isChecked());
    // Tekan semula sebelum kad hilang: batal.
    await tekan('a'); await p.waitForTimeout(1500);
    A.deepEqual(await tabs(), ['Semua 3', 'Arkib 1']);
    A.equal(await p.locator('.note').count(), 3);
    // Dua kad berturut-turut: kedua-duanya keluar.
    await tekan('a'); await p.waitForTimeout(400); await tekan('b'); await p.waitForTimeout(1900);
    A.deepEqual(await p.locator('[data-done]').evaluateAll(L => L.map(x => x.dataset.done)), ['c']);
    // Tukar skrin sebelum kad hilang: skrin baru tidak ditimpa.
    await tekan('c'); await tab(p, 'murajaah'); await p.waitForTimeout(1400);
    A.equal(await p.locator('.nrow').count(), 0);
    A.match(await teks(p), /Susun jadual anda/);
    await tab(p, 'library'); await p.click('[data-tab=arkib]'); await p.waitForTimeout(250); await gambar('arkib-3');
    A.equal(await p.locator('.note.ark').count(), 4);
    A.match(await teks(p), /Diarkib 20 Dis 2026/);
    await tekan('d'); await p.waitForTimeout(1500);
    A.deepEqual(await tabs(), ['Semua 1', 'Arkib 3']);
    A.deepEqual(ralat, []);
    await c.close();
  });

  await t.test('Susun dengan AI: salin, tampal jawapan, tiada apa berubah sebelum setuju, kemudian hari tebuk berjalan', async () => {
    const nt = (id, ayah) => ({ id, surah: 28, ayah, kategori: 'Perkataan', lain: '', perkataan: 'rahsia', ulangan: [0, 0, 0, 0, 0], selesai: false, dibuat: hari(-3) + 'T10:00:00Z' });
    const mj = { v: 3, sedia: true, plan: null, gilir: [1, 2, 3], ul: null, tunggak: [], akhir: {}, log: [], lk: [] };
    const hf = [[1, 4], [5, 8], [9, 12], [1, 6], [7, 12], [13, 16], [17, 20]].map(([dari, ke], i) => ({ tarikh: hari(i), dari, ke }));
    const jawapan = { jawapan: 'Boleh. <img src=x onerror=alert(1)> Saya mula hari ini.', hafalan: { juz: 20, sudah: 0, hari: hf }, ulangan: [], tebuk: [0, 3, 6].map(i => ({ tarikh: hari(i), juz: 20, bil: 5 })) };
    for (const mod of ['light', 'dark']) {
      const { c, p, ralat, luar } = await buka(mod, { 'itqan.mj': mj, 'itqan.notes': [nt('a', 20), nt('b', 30)] });
      const gambar = async n => { if (process.env.GAMBAR_DIR) await p.screenshot({ path: `${process.env.GAMBAR_DIR}/${n}-${mod}.png` }); };
      // Papan klip palsu: simpan teks yang disalin.
      await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async x => { window.klip = x; } } }));
      const simpan = () => p.evaluate(() => localStorage['itqan.mj']);
      await tab(p, 'murajaah');
      await p.click('[data-mj=ai]'); A.ok(await p.locator('#hl-ok').isDisabled());
      await p.fill('#ai-t', 'Nak hafal juzuk 20 dalam seminggu. Sabtu dan Ahad ulang. Setiap tiga hari ada tebuk ayat salah.'); await p.waitForTimeout(300); await gambar('ai-1-minta');
      await p.click('#hl-ok'); await p.waitForSelector('#ai-p');
      const klip = await p.evaluate(() => window.klip); A.match(klip, /juzuk 20 dalam seminggu/); A.ok(!klip.includes('rahsia'));
      A.equal(await p.getAttribute('#ai-b', 'href'), 'https://claude.ai/new');
      await p.waitForTimeout(2300); await gambar('ai-2-langkah');
      // App ditutup semasa pengguna dalam Claude: buka semula terus ke langkah menampal.
      await p.reload(); await p.waitForSelector('#view .loading', { state: 'detached' }); await tab(p, 'murajaah'); await p.click('[data-mj=ai]');
      const lama = await simpan();
      await p.fill('#ai-p', 'Maaf'); await p.click('#hl-ok'); A.match(await p.locator('.ai-e').innerText(), /tidak dijumpai/);
      await p.fill('#ai-p', '```json\n' + JSON.stringify(jawapan) + '\n```'); await p.waitForSelector('.ai-c'); await p.waitForTimeout(300); await gambar('ai-3-cadangan');
      A.equal(await simpan(), lama, 'belum disimpan sebelum setuju');
      A.equal(await p.evaluate(() => JSON.parse(localStorage['itqan.ai']).sembang.length), 1);
      A.equal(await p.locator('.ai-c .lg').count(), 7); A.equal(await p.locator('.ai-j img').count(), 0);
      A.ok(await p.evaluate(() => { const d = document.querySelector('dialog.hl'); return d.scrollWidth <= d.clientWidth; }), 'limpahan mendatar');
      await p.locator('#hl-ok').scrollIntoViewIfNeeded(); await gambar('ai-4-setuju');
      // Tutup dan buka semula: draf masih ada.
      await p.locator('dialog.hl .hl-x').click(); await p.click('[data-mj=ai]'); A.equal(await p.locator('.ai-c').count(), 1);
      await p.click('#hl-ok'); await p.waitForTimeout(300);
      const s = JSON.parse(await simpan()); A.equal(s.plan.juz, 20); A.equal(s.tb.length, 3);
      A.match(await teks(p), /Tebuk/); await gambar('ai-5-minggu');
      await p.click('[data-jp=hari]'); await p.waitForTimeout(300);
      A.match(await teks(p), /Juzuk 20 · 2 soalan/);
      await p.locator('[data-tg=tebuk]').scrollIntoViewIfNeeded(); await gambar('ai-6-hari');
      await p.click('[data-tg=tebuk]');
      for (let i = 0; i < 2; i++) { await p.click('#lt-b'); if (!i) await gambar('ai-7-tebuk'); await p.click('[data-v="1"]'); }
      await p.click('#lt-ok');
      A.equal(await p.locator('[data-tg=tebuk]').count(), 0);
      A.equal(JSON.parse(await simpan()).tb.filter(e => e.siap).length, 1);
      A.deepEqual(ralat, []); A.deepEqual(luar, []);
      await c.close();
    }
  });

  await t.test('Susun dengan AI: anjak giliran hari ini, tukar rancangan dan buang hari tebuk', async () => {
    const mj = { v: 3, sedia: true, plan: null, gilir: [2, 3, 4, 5, 1], ul: { d: hari(), juz: 1, dari: 1, ke: 21, baca: 0 }, tunggak: [{ juz: 4, dari: 6, ke: 20 }], akhir: {}, log: [], lk: [],
      rc: [{ id: 'r1', d: hari(1), juz: 5, dari: 6, ke: 10 }], tb: [{ id: 't1', d: hari(2), juz: 4, bil: 5 }] };
    const jawapan = { jawapan: 'Juzuk 1 dianjak dua hari. Hari ini tinggal baki juzuk 4 sahaja.', hafalan: null, giliran: [{ tarikh: hari(), juz: 0 }, { tarikh: hari(2), juz: 1 }],
      ulangan: [{ tarikh: hari(3), juz: 5, dari: 6, ke: 10 }], tebuk: [], buang: [{ jenis: 'ulangan', id: 'r1' }, { jenis: 'tebuk', id: 't1' }] };
    for (const mod of ['light', 'dark']) {
      const { c, p, ralat } = await buka(mod, { 'itqan.mj': mj, 'itqan.ai': { sembang: [], o: null, teks: '', tunggu: 'anjakkan juzuk 1' } });
      const gambar = async n => { if (process.env.GAMBAR_DIR) await p.screenshot({ path: `${process.env.GAMBAR_DIR}/${n}-${mod}.png` }); };
      await tab(p, 'murajaah'); A.equal(await p.locator('.tj [data-tg=ulang]').count(), 2); await gambar('ubah-1-asal');
      await p.click('[data-mj=ai]'); await p.fill('#ai-p', JSON.stringify(jawapan)); await p.waitForSelector('.ai-c'); await p.waitForTimeout(300); await gambar('ubah-2-cadangan');
      const x = await p.locator('.ai-c').innerText();
      A.match(x, /Tiada juzuk giliran\s+asal Juzuk 1/); A.match(x, /Juzuk 1\s+asal Juzuk 3/); A.match(x, /Buang\s+Juzuk 5 · ms 6–10/); A.match(x, /Buang\s+Tebuk Juzuk 4/);
      await p.click('#hl-ok'); await p.waitForTimeout(400); await p.click('[data-jp=hari]'); await p.waitForTimeout(2200); await gambar('ubah-3-selepas');
      A.equal(await p.locator('.tj [data-tg=ulang]').count(), 1); A.match(await p.locator('.tj').innerText(), /Juzuk 4 · ms 6–20/);
      await p.click('[data-jp=bl]'); await p.waitForTimeout(300);
      if (hari(2).slice(0, 7) !== hari().slice(0, 7)) await p.click('[data-bln="1"]');
      await p.click(`[data-bd="${hari(2)}"]`); await p.waitForTimeout(200); A.match(await p.locator('.jday').innerText(), /Giliran ditetapkan\s+Juzuk 1/); await gambar('ubah-4-bulan');
      await p.click('[data-gt]'); await p.click('#gt-x'); await p.waitForTimeout(300);
      const s = await p.evaluate(() => JSON.parse(localStorage['itqan.mj'])); A.deepEqual(s.tt, {}); A.equal(s.tb.length, 0); A.deepEqual(s.rc.map(e => e.d), [hari(3)]);
      A.deepEqual(ralat, []); await c.close();
    }
  });

  await t.test('Tanya bacaan semalam: Utama dan Jadual, tiga jawapan', async () => {
    const rekod = n => ({ jenis: 'ulang', juz: 5 - n, dari: 1, ke: 20, habis: true, d: hari(-n), t: hari(-n) + 'T12:00:00' });
    const mj = { v: 3, sedia: true, plan: null, gilir: [6, 7, 1, 2, 3, 4, 5], ul: { d: hari(-1), juz: 5, dari: 1, ke: 20, baca: 0 }, tunggak: [], akhir: {}, log: [4, 3, 2].map(rekod) };
    const simpan = p => p.evaluate(() => JSON.parse(localStorage['itqan.mj']));
    for (const mode of ['light', 'dark']) {
      const gambar = async (p, n) => { if (process.env.GAMBAR_DIR) await p.screenshot({ path: `${process.env.GAMBAR_DIR}/semalam-${n}-${mode}.png` }); };
      const { c, p, ralat } = await buka(mode, { 'itqan.mj': mj });
      A.match(await teks(p), /Semalam dah baca Juzuk 5\?/); A.doesNotMatch(await teks(p), /Kali terakhir murajaah/);
      A.ok(await p.evaluate(() => [...document.querySelectorAll('.smq .btn')].every(b => b.scrollWidth <= b.clientWidth && b.offsetHeight >= 44)), 'butang muat');
      await tab(p, 'murajaah'); await gambar(p, '2-jadual');
      await p.click('[data-sm=sep]'); A.ok(await p.locator('#hl-ok').isDisabled());
      await p.focus('.pb'); for (let i = 0; i < 8; i++) await p.keyboard.press('ArrowRight');
      await p.waitForTimeout(300); await gambar(p, '3-sebahagian');
      await p.click('#hl-ok'); await p.waitForTimeout(1200); await gambar(p, '4-selepas');
      const s = await simpan(p); A.deepEqual(s.tunggak, [{ juz: 5, dari: 9, ke: 20 }]); A.equal(s.log.at(-1).d, hari(-1));
      A.match(await teks(p), /4 hari berturut-turut/); A.equal(await p.locator('.smq').count(), 0);
      A.deepEqual(ralat, []); await c.close();
    }
    // Juzuk 2 dianjak ke semalam melalui jadual, dan app tidak dibuka semalam.
    let x = await buka('light', { 'itqan.mj': { ...mj, ul: { d: hari(-2), juz: 5, dari: 1, ke: 20, baca: 20 }, tt: { [hari(-1)]: 2 } } });
    A.match(await teks(x.p), /Semalam dah baca Juzuk 2\?/);
    await x.p.click('[data-sm=habis]'); await x.p.waitForTimeout(300);
    const y = await simpan(x.p); A.equal(y.ul.juz, 6); A.equal(y.log.at(-1).juz, 2); A.deepEqual(y.tunggak, []); A.deepEqual(x.ralat, []); await x.c.close();
    x = await buka('light', { 'itqan.mj': mj });
    await x.p.click('[data-sm=habis]'); await x.p.waitForTimeout(300);
    A.deepEqual((await simpan(x.p)).tunggak, []); A.equal(await x.p.locator('.smq').count(), 0); A.deepEqual(x.ralat, []); await x.c.close();
    x = await buka('light', { 'itqan.mj': mj });
    await x.p.click('[data-sm=tak]'); await x.p.waitForTimeout(300);
    const s = await simpan(x.p); A.equal(s.log.length, 3); A.equal(s.tanya, null); A.equal(await x.p.locator('.smq').count(), 0); await x.c.close();
  });

  await t.test('Catatan: skrin dilukis', async () => {
    const { c, p, ralat } = await buka();
    await tab(p, 'library');
    A.ok((await teks(p)).length > 5);
    A.deepEqual(ralat, []);
    await c.close();
  });
});
