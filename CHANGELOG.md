# Changelog

## v1.3

**Folder**
- `files/` sekarang bisa berisi folder. Folder tampil di halaman utama sebagai satu item dengan label "folder", dan diketuk untuk membuka daftar isinya di `/?nama-folder`.
- `/nama-folder` membuka `index.html` atau `index.md` di folder itu.
- Setiap `.md` atau `.html` di dalam folder menjadi halaman di `/nama-folder/nama-file`. Halaman `.html` juga bisa diakses dengan `.html` di belakangnya, dan diarahkan ke alamat tanpa `.html`.
- Aset di dalam folder (gambar, css, js, json), termasuk di sub-folder, disalin ke hasil build.
- Build menolak folder yang punya dua index, atau yang namanya sama dengan file di `files/`. Folder tanpa index dilewati dengan peringatan.

**Tema**
- Tombol tema terang/gelap sekarang juga ada di halaman viewer `.md` dan `.html`, dan berlaku di halaman utama, tampilan folder, dan halaman viewer.
- Pilihan tema disimpan di browser dan dipakai bersama di semua halaman.

**Tampilan daftar (gaya file manager)**
- Folder selalu di atas file, di semua pilihan urutan. Urutan di dalam masing-masing kelompok mengikuti pilihan Urut.
- Folder memakai ikon folder biru dan tanda panah kanan.
- Setiap format punya warna sendiri: HTML oranye, MD biru, CSS ungu, JS kuning, JSON abu-abu. Format lain memakai abu-abu dengan label ekstensinya.
- Gambar (png, jpg, gif, webp, svg, ico) tampil sebagai preview kecil dari file aslinya. Preview dimuat saat terlihat.

**Nama file**
- Nama file dan folder tidak harus huruf kecil. Spasi, huruf besar, titik, dan garis bawah diizinkan.
- Karakter `/ \ ? # % : * " < > |` tetap tidak diizinkan.
- Nama yang hanya beda huruf besar/kecil dianggap bentrok.

**Halaman utama**
- Daftar folder menampilkan jumlah file di dalamnya, termasuk index.
- Index tampil sebagai item pertama di daftar isi folder.
- Daftar isi folder bekerja seperti file manager: subfolder tampil sebagai item "folder" dan bisa dibuka berlapis (contoh: `/?lp-radio/img/ikon`).
- Halaman `.md` dan `.html` di dalam subfolder juga bisa dibuka, misalnya `/lp-radio/img/ikon/catatan`.
- Folder tidak wajib punya index. Folder tanpa index tetap bisa dibuka dari daftar isinya.
- Aset (gambar, css, js, json) tampil di daftar isi folder tempat ia berada, dan diketuk untuk membuka filenya.
- Tampilan folder menampilkan judul folder di header, tanpa tombol kembali.
- Pencarian dan urutan tetap berfungsi di dalam daftar folder.

**Service worker**
- `sw.js` di root sekarang bersifat umum dan dipakai semua aplikasi. Daftar halaman aplikasi ada di `APP_PAGES`.
- Cache semua aplikasi memakai awalan `lpnote-pages-`, sehingga pembaruan satu aplikasi tidak menghapus cache aplikasi lain.
- Cache lama `lp-radio-v2` sampai `v4` dibersihkan otomatis.

**Pengembangan**
- Versi di footer diperbarui ke v1.3.

## v1.2

**Build**
- `build.js` sekarang menyalin `sw.js` dari root repo ke root `dist/`, sehingga service worker bisa diakses di `/sw.js`.
- Versi di footer halaman utama diperbarui ke v1.2.

**Aplikasi terpasang (PWA)**
- Halaman `/radio-fm` bisa dipasang sebagai aplikasi di HP. Manifest dan ikon tertanam di halaman itu.
- Kartu "Pasang LP Radio" muncul di bagian bawah saat pertama kali dibuka di browser yang mendukung instalasi. Kartu tidak muncul lagi setelah ditutup atau aplikasi sudah dipasang.
- `sw.js` hanya menangani halaman `/radio-fm`, dengan strategi network-first. Halaman LP Note lainnya tidak terpengaruh.

**Halaman /radio-fm**
- Radio FM Internet ditambahkan ke folder `files/`, sehingga tampil di halaman utama sebagai "Radio Fm".

## v1.1

**Halaman utama**
- Header kaca melayang berisi logo, "LP Note", dan "Catatan & alat kecil", dengan tombol tema terang/gelap. Pilihan tema tersimpan di browser.
- Daftar file dibuat otomatis dari folder `files/`: nomor urut, nama otomatis (`go-tools-termux` menjadi "Go Tools Termux"), ukuran, dan tipe file.
- Kolom pencarian dan tombol urutan: A–Z, Z–A, Baru, Lama, Tipe, dan Besar. Setiap ganti urutan memunculkan toast, dan keterangan urutan yang aktif tampil di atas daftar.
- Di layar lebar, daftar menjadi grid 2 kolom (mulai 860 px) dan 3 kolom (mulai 1200 px).
- Lebar header selalu sama dengan lebar konten, dan ukurannya menyesuaikan layar.

**Halaman .md**
- Header kaca melayang dengan tombol kembali, judul file di kiri, tombol mode desktop, dan tombol unduh (ikon).
- Tombol Salin di setiap blok kode, dengan toast "Kode tersalin" atau "Gagal menyalin".
- Mode desktop untuk tablet dan HP: card bisa di-zoom dengan dua jari dan digeser ke kiri-kanan, sementara header tetap diam. Skala awal menyesuaikan lebar layar sehingga seluruh card terlihat.
- Di layar 768 px ke atas, tombol mode desktop nonaktif dan menampilkan toast.

**Pengembangan**
- `dev-server.js`: jalankan `node dev-server.js` untuk melihat hasil di `http://localhost:3000`. Perubahan di `files/`, `img/`, dan `build.js` akan membangun ulang dan memuat ulang halaman otomatis.
- Workflow deploy memakai riwayat git lengkap (`fetch-depth: 0`) agar urutan Baru dan Lama akurat.

## v1.0

- Rilis pertama: build dari `files/` dan deploy otomatis ke Firebase Hosting lewat GitHub Actions. Halaman utama dan viewer `.md`/`.html` dasar.
