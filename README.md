# LP Note v1.3

Hosting sederhana untuk file `.md` dan `.html`. Live di `lpnote.web.app`.

## Cara pakai

1. Upload file ke folder `files/`, lalu commit ke `main`.
2. Nama file menjadi link: `files/go-tools-termux.html` tayang di `/go-tools-termux` dan tampil di halaman utama sebagai "Go Tools Termux".
3. Deploy berjalan otomatis dan biasanya selesai dalam satu sampai dua menit.

## Aplikasi terpasang (PWA)

Halaman aplikasi di dalam LP Note bisa dipasang sebagai aplikasi di HP. Contoh: `lp-radio` (`lpnote.web.app/lp-radio`).

- Untuk memasangnya, buka alamat aplikasi di Chrome Android, lalu pilih "Install" pada kartu yang muncul, atau pilih "Tambahkan ke layar utama" dari menu Chrome.
- File `sw.js` di root situs dipakai bersama semua aplikasi. Daftar halaman aplikasinya ada di `APP_PAGES`. Build menyalinnya otomatis ke root `dist/`.
- Di iPhone, pasang lewat Safari dengan menu Bagikan > Tambah ke Layar Utama.

## Folder

Folder di `files/` menjadi satu item di halaman utama, dengan label "folder".

```
files/
  lp-radio/
    index.html        (atau index.md)
    catatan.md        tayang di /lp-radio/catatan
    tentang.html      tayang di /lp-radio/tentang
    img/
      favicon.png     dipakai dengan path /lp-radio/img/favicon.png
```

- `/lp-radio` membuka `index.html` atau `index.md` di folder itu.
- `/?lp-radio` membuka daftar isi folder. Dari halaman utama, folder diketuk untuk membuka daftar ini.
- Setiap `.md` atau `.html` langsung di dalam folder (selain index) menjadi halaman di `/lp-radio/nama-file`. Nama dengan spasi atau huruf besar tetap bisa dibuka.
- Di daftar isi folder, `index` tampil sebagai item pertama.
- Aset (gambar, css, js, json) disalin apa adanya, termasuk di sub-folder. Rujuk aset dengan path absolut, misalnya `/lp-radio/img/favicon.png`, supaya tetap benar di halaman mana pun.
- Folder boleh punya `index.html` atau `index.md`, tetapi tidak wajib. Folder tanpa index tetap bisa dibuka dari daftar isinya.
- Subfolder bisa dibuka dari daftar isi, sampai berlapis-lapis. Contoh: `/?lp-radio/img/ikon`.
- Nama folder tidak boleh sama dengan nama file di `files/`, misalnya `lp-radio/` dan `lp-radio.html` akan dianggap bentrok.
- Di dalam folder, hanya `.md`, `.html`, dan aset yang diizinkan yang diproses. File lain dilewati dengan peringatan.

## Aturan

- Nama file bebas: huruf besar atau kecil, angka, spasi, titik, tanda hubung, dan garis bawah. Contoh: `Catatan Rapat.md`. Karakter `/ \ ? # % : * " < > |` tidak diizinkan.
- Nama yang sama dengan perbedaan huruf besar/kecil dianggap bentrok, misalnya `Note.md` dan `note.md`.
- Jangan pakai dua file dengan nama dasar sama (`note.md` dan `note.html`).
- Nama `index` dicadangkan untuk halaman utama, yang dibuat otomatis.
- Logo ada di `img/icon-512.png`.
- `sw.js` harus berada di root repo, sejajar dengan `build.js`. Jangan taruh di `files/`.

## Lokal (opsional)

```
node build.js
```
Hasilnya ada di folder `dist/`.

## Aplikasi dan service worker

Aplikasi di dalam LP Note (misalnya radio) bisa dipasang sebagai aplikasi di HP. Agar service worker bisa dipakai bersama:

- `sw.js` harus berada di root repo, sejajar dengan `build.js`. Jangan taruh di dalam `files/`, karena scope service worker mengikuti lokasinya.
- Di `sw.js`, tambahkan alamat halaman aplikasi ke daftar `APP_PAGES`. Contoh: `'/lp-radio'`.
- Halaman aplikasi mendaftarkan `sw.js` dari root, dan punya manifest serta ikon sendiri.
- Setiap perubahan `sw.js` membuat service worker baru aktif saat dibuka. Pengguna yang sudah memasang aplikasi perlu membuka ulang agar versi baru dipakai.

## Riwayat versi

Lihat [CHANGELOG.md](CHANGELOG.md).
