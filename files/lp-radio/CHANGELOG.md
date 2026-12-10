# Changelog

## v1.3.0

- Daftar stasiun manual lewat `daftar-saluran.json`, berisi radio sekitar Tuban dan Bojonegoro.
- Filter **Manual**.
- Stasiun manual yang punya link menggantikan stasiun online dengan nama atau frekuensi sama.
- Stasiun tanpa link tampil dengan keterangan "link belum diisi" dan dilewati next/prev.
- Stasiun manual tetap tampil walaupun radio-browser.info gagal dimuat.

## v1.2.0

**Notifikasi dan kontrol di HP**
- Notifikasi media Chrome dikembalikan sebagai mode default, dengan artwork dan tombol previous, play/pause, next, serta stop.
- Pembaruan notifikasi dikurangi: metadata hanya dikirim saat stasiun berganti, dan status play/pause hanya dikirim saat berubah. Perubahan kecil seperti buffering tidak lagi memunculkan notifikasi baru.
- Jeda dari notifikasi tidak menghapus notifikasi.
- Statis tidak berbunyi saat siaran dijeda atau saat stasiun tanpa frekuensi diputar langsung.
- `sw.js` disederhanakan menjadi cache halaman saja. Mode notifikasi web (`silent`) dihapus dari service worker, sehingga `NOTIF_MODE = 'web'` tidak lagi menampilkan notifikasi.

**Stasiun dan filter**
- Frekuensi dibaca dari nama stasiun, sehingga posisi di dial sesuai frekuensi asli.
- Stasiun tanpa frekuensi ditampilkan di daftar dan bisa diputar langsung.
- Tombol Filter dengan dropdown: Semua, ★ Favorit, Populer, Ada MHz, Tanpa MHz, dan genre.
- Info filter aktif dan jumlah stasiun di atas daftar.
- Filter Semua menempatkan favorit di atas, sesuai urutan ditambahkan.
- Next dan prev mengikuti urutan daftar yang sedang tampil.
- Daftar stasiun tidak lagi dibatasi 40 item.

**Indikator dan tampilan**
- Lampu Live berkedip saat siaran berjalan. Label status dipersingkat: Off, Siap, Tunggu, Live.
- Spinner saat daftar stasiun masih dimuat.
- Indikator sinyal 4 batang berwarna.
- Kartu radio lebih ringkas.
- Nama stasiun yang terlalu panjang berjalan pelan di kartu radio dan baris aktif.
- Lebar tombol Filter tetap 112 px.
- Tidak ada lagi scroll horizontal di daftar stasiun.

**Timer tidur**
- Slider durasi 1–120 menit dan input manual 1–720 menit.
- Default 45 menit, dan pilihan terakhir diingat.
- Popup rata tengah dengan jarak antar elemen yang lebih lega.
- Stroke card timer berkedip saat timer aktif.
- Teks peringatan volume pada popup dihapus.

**Popup**
- Angka frekuensi di kartu radio menampilkan "-" saat stasiun tanpa frekuensi sedang diputar.
- Tombol Donasi di footer aplikasi, menuju `lpnote.web.app/donasi`. Tombol ini ikut hilang di perangkat yang memakai `?nodonasi`.
- Popup donasi muncul setiap kali halaman dibuka, dengan tombol Donasi (menuju `lpnote.web.app/donasi`) dan Nanti.
- Semua popup memakai latar blur di luar kartu, mirip gaya iOS.
- Dropdown filter tertutup saat area di luar diketuk, dan ketukan itu tidak meneruskan aksi ke elemen di bawahnya.

**Layar dan kontrol**
- Halaman tetap diam, hanya daftar yang bisa di-scroll, sehingga address bar Chrome tidak hilang.
- Zoom dimatikan.
- Kontrol volume dihapus. Volume penuh, dan fade-out timer tetap berjalan.
- Teks sumber data di footer dihapus. Footer sekarang hanya menampilkan "by lptech".

**PWA**
- Manifest dan ikon tertanam di halaman. Ikon manifest memakai logo biasa (bukan maskable), sehingga layar pembuka saat pertama dibuka setelah dipasang menampilkan logo yang sama dengan favicon. Ikon favicon dan Apple memakai logo dari Imgur.
- Kartu "Install LP Radio" muncul setiap kali halaman dibuka selama aplikasi belum terpasang. Kartu muncul 5 detik setelah siap dan popup donasi tertutup, lalu hilang otomatis 5 detik setelah muncul.
- Service worker dengan strategi network-first untuk halaman radio.

## v1.1.0

- Versi awal yang dipakai sebelum PWA dan filter.
- Dial, daftar stasiun dari radio-browser.info, timer tidur, favorit, dan notifikasi media dengan artwork.
