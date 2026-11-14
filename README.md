# lpnote

Hosting sederhana untuk file `.md` dan `.html`. Live di `lpnote.web.app`.

## Cara pakai

1. Upload file ke folder `files/` (GitHub web > Add file > Upload files), lalu commit ke `main`.
2. Nama file menjadi slug: `files/go-tools.html` tayang di `/go-tools`, `files/note.md` tayang di `/note`.
3. Deploy berjalan otomatis dan biasanya selesai dalam satu sampai dua menit.

## Aturan

- Nama file: huruf kecil, angka, dan tanda hubung. Contoh: `catatan-rapat.md`.
- Jangan pakai dua file dengan nama dasar sama (`note.md` dan `note.html`).
- Nama `semua` dicadangkan.
- `files/index.html` adalah landing page `/`. Edit file ini untuk mengubah tampilan depan.
- `/semua` menampilkan daftar semua file.

## Setup sekali saja

1. Buat proyek Firebase dengan project ID `lpnote` dan aktifkan Hosting.
2. Buat service account di Firebase (Project settings > Service accounts > Generate new private key), lalu simpan isinya sebagai secret GitHub bernama `FIREBASE_SERVICE_ACCOUNT_LPNOTE`.
3. Push ke `main`.

## Lokal (opsional)

```
node build.js
```
Hasilnya ada di folder `dist/`.
