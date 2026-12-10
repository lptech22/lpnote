# LP Radio v1.3.0

Radio FM Internet untuk Indonesia dalam satu halaman. Live di `lpnote.web.app/lp-radio`, dan bisa dipasang sebagai aplikasi di HP.

## Fitur

**Dial dan stasiun**
- Dial FM dari 87,5 sampai 108 MHz. Stasiun yang punya frekuensi di namanya (misalnya "Prambors FM 102.2") ditempatkan sesuai frekuensinya.
- Stasiun tanpa frekuensi di nama tetap tampil di daftar dan bisa diputar langsung dengan mengetuknya.
- Lampu status: Off, Siap, Tunggu, dan Live (berkedip saat siaran berjalan).
- Indikator sinyal 4 batang. Batang makin banyak saat dial tepat di stasiun, dan berkurang saat siaran tersendat. Warnanya hijau, kuning, atau merah.

**Daftar dan filter**
- Tombol **Filter** membuka dropdown dengan pilihan: Semua, ★ Favorit, Populer (20 vote terbanyak), Ada MHz, Tanpa MHz, dan genre yang paling sering muncul.
- Info filter aktif dan jumlah stasiun tampil di atas daftar.
- Di filter Semua, favorit tampil paling atas sesuai urutan ditambahkan.
- Kolom cari bisa dipakai bersama filter.
- Nama stasiun yang terlalu panjang berjalan pelan di baris yang sedang aktif dan di kartu radio.

**Timer tidur**
- Pilih durasi dengan slider (1–120 menit) atau isi manual (1–720 menit).
- Default 45 menit. Pilihan terakhir diingat di perangkat.
- Volume turun pelan selama 30 detik terakhir sebelum radio mati.

**Notifikasi dan kontrol di HP**
- Notifikasi media Chrome dengan artwork, dan tombol previous, play/pause, next, serta stop (X).
- Pembaruan notifikasi hanya dikirim saat stasiun berganti atau status play/pause berubah, sehingga perubahan kecil seperti buffering tidak memunculkan notifikasi baru.
- Next dan prev di aplikasi mengikuti urutan daftar yang sedang tampil.
- Mode notifikasi web yang tidak berbunyi tersedia sebagai pilihan lain (lihat Pengaturan).

**Aplikasi terpasang (PWA)**
- Kartu "Pasang LP Radio" muncul saat pertama kali dibuka di Chrome Android.
- Halaman tetap ada saat offline, tetapi stream radio butuh internet.

## Stasiun manual (`daftar-saluran.json`)

```json
{
  "nama": "Istana FM",
  "kota": "Bojonegoro",
  "frekuensi": 95.0,
  "url": "https://..."
}
```

- `url` harus link audio langsung berawalan `https://`, bukan halaman web.
- Selama `url` kosong, stasiun tampil di daftar tetapi belum bisa diputar dan belum masuk dial.
- Pisahkan antar stasiun dengan koma. Tidak boleh ada koma setelah stasiun terakhir.
- Lokasi berkas diatur di `DAFTAR_URL` pada `index.html` (default `/lp-radio/daftar-saluran.json`).

## Berkas

- `index.html`: seluruh aplikasi (HTML, CSS, JavaScript, manifest, dan ikon dari Imgur).
- `daftar-saluran.json`: daftar stasiun manual. Tayang di `/lp-radio/daftar-saluran.json`, satu folder dengan `img/`.
- `sw.js`: service worker untuk cache halaman. Harus berada di root situs.

## Deploy

1. Letakkan `index.html` di `files/` di repo LP Note. Halaman ini akan tayang di `/lp-radio`.
2. Letakkan `sw.js` di root repo, sejajar dengan `build.js`.
3. `build.js` menyalin `sw.js` ke root `dist/`. Alamat lama `/radio-fm` sudah tidak digunakan.

Setelah deploy, pasang ulang aplikasi di HP agar service worker versi baru aktif.

## Pengaturan

Di `index.html`, cari baris berikut:

```js
var NOTIF_MODE='media';
```

- `'media'`: notifikasi media Chrome dengan tombol next, prev, dan stop (default). Notifikasi ini bisa berbunyi sesuai pengaturan Chrome di HP.
- `'web'`: notifikasi web silent dengan tombol Jeda dan Berhenti. Tidak berbunyi, tetapi tidak punya tombol next dan prev. Mode ini membutuhkan versi lengkap `sw.js` (dengan notifikasi web), yang sudah tidak dipakai di v1.2.0.

### Popup donasi

Popup donasi muncul setiap kali halaman dibuka.

- **Untuk perangkat tertentu** (misalnya milik developer): buka sekali `https://lpnote.web.app/lp-radio?nodonasi`. Perangkat itu tidak lagi menampilkan popup. Untuk mengaktifkannya lagi, buka `?nodonasi=0`.
- **Untuk semua pengguna:** ubah `var SHOW_DONASI=true;` menjadi `false` di `index.html`.

## Batasan

- Bunyi notifikasi berasal dari Chrome dan tidak bisa dimatikan sepenuhnya dari kode halaman. Pengaturan suara Chrome di HP tetap berlaku.
- Mode `'web'` hanya punya dua tombol aksi, sehingga next dan prev tidak ada di notifikasi. Pemunculan ulang saat di-swipe bergantung pada Chrome menjalankan service worker.
- Frekuensi diambil dari nama stasiun. Stasiun yang namanya tidak mencantumkan frekuensi tidak ditempatkan di dial.
- Data stasiun berasal dari radio-browser.info dan `daftar-saluran.json`.

## Riwayat versi

Lihat [CHANGELOG.md](CHANGELOG.md).
