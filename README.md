# LP Note v1.2

Hosting sederhana untuk file `.md` dan `.html`. Live di `lpnote.web.app`.

## Cara pakai

1. Upload file ke folder `files/`, lalu commit ke `main`.
2. Nama file menjadi link: `files/go-tools-termux.html` tayang di `/go-tools-termux` dan tampil di halaman utama sebagai "Go Tools Termux".
3. Deploy berjalan otomatis dan biasanya selesai dalam satu sampai dua menit.

## Aplikasi terpasang (PWA)

Halaman `/radio-fm` bisa dipasang sebagai aplikasi di HP.

- Untuk memasangnya, buka `lpnote.web.app/radio-fm` di Chrome Android, lalu pilih "Pasang" pada kartu yang muncul, atau pilih "Tambahkan ke layar utama" dari menu Chrome.
- File `sw.js` di root situs mengatur cache untuk halaman `/radio-fm`. Build menyalinnya otomatis ke root `dist/`.
- Di iPhone, pasang lewat Safari dengan menu Bagikan > Tambah ke Layar Utama.

## Aturan

- Nama file: huruf kecil, angka, dan tanda hubung. Contoh: `catatan-rapat.md`.
- Jangan pakai dua file dengan nama dasar sama (`note.md` dan `note.html`).
- Nama `index` dicadangkan untuk halaman utama, yang dibuat otomatis.
- Logo ada di `img/icon-512.png`.
- `sw.js` harus berada di root repo, sejajar dengan `build.js`. Jangan taruh di `files/`.

## Lokal (opsional)

```
node build.js
```
Hasilnya ada di folder `dist/`.

## Riwayat versi

Lihat [CHANGELOG.md](CHANGELOG.md).
