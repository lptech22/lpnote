# Changelog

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
