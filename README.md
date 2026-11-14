# LP Note v1.1

Hosting sederhana untuk file `.md` dan `.html`. Live di `lpnote.web.app`.

## Cara pakai

1. Upload file ke folder `files/`, lalu commit ke `main`.
2. Nama file menjadi link: `files/go-tools-termux.html` tayang di `/go-tools-termux` dan tampil di halaman utama sebagai "Go Tools Termux".
3. Deploy berjalan otomatis dan biasanya selesai dalam satu sampai dua menit.

## Aturan

- Nama file: huruf kecil, angka, dan tanda hubung. Contoh: `catatan-rapat.md`.
- Jangan pakai dua file dengan nama dasar sama (`note.md` dan `note.html`).
- Nama `index` dicadangkan untuk halaman utama, yang dibuat otomatis.
- Logo ada di `img/icon-512.png`.

## Lokal (opsional)

```
node build.js
```
Hasilnya ada di folder `dist/`.

## Riwayat versi

Lihat [CHANGELOG.md](CHANGELOG.md).
