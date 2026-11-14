# Panduan Tools `go` untuk Termux

Panduan ini berisi cara memasang perintah `go`, sinkronisasi ke GitHub, server lokal, dan Cloudflare Tunnel untuk Termux di Acode.

**Daftar isi**

1. [Pasang](#1-pasang)
2. [Uji pemasangan](#2-uji-pemasangan)
3. [Pemakaian sehari-hari](#3-pemakaian-sehari-hari)
4. [Cek isi folder](#4-cek-isi-folder)
5. [Server lokal dan Cloudflare Tunnel](#5-server-lokal-dan-cloudflare-tunnel)
6. [Masalah umum](#6-masalah-umum)

> Folder proyek dibaca dari `~/storage/shared/Acode`. Lakukan langkah berurutan.

---

## 1. Pasang

Langkah ini cukup dilakukan sekali.

**Langkah 1. Izinkan akses penyimpanan**

Jalankan perintah berikut, lalu ketuk **Izinkan** di layar.

```bash
termux-setup-storage
```

**Langkah 2. Tempel blok pemasangan**

Salin dan tempel seluruh blok di bawah ini sekaligus ke Termux. Blok ini membuat file `~/.go.sh`, menyambungkannya ke `.bashrc` agar aktif otomatis setiap Termux dibuka, lalu mengaktifkannya sekarang.

<details>
<summary><strong>Tampilkan isi perintah pemasangan</strong></summary>

```bash
cat > ~/.go.sh << 'EOF'
GO_ROOT="$HOME/storage/shared/Acode"
GO_BM="$HOME/.go_bookmarks"

_go_browse() {
  local start="$PWD" choice i d
  local -a dirs
  [ -d "$GO_ROOT" ] && cd "$GO_ROOT"
  while true; do
    dirs=()
    for d in */; do
      [ -d "$d" ] && dirs+=("${d%/}")
    done
    echo
    echo "Lokasi: $PWD"
    i=1
    for d in "${dirs[@]}"; do
      echo " $i) $d"
      i=$((i+1))
    done
    [ ${#dirs[@]} -eq 0 ] && echo " (tidak ada subfolder)"
    echo " 0) naik   .) di sini   q) batal"
    read -r -p "Pilih: " choice
    case "$choice" in
      q) cd "$start"; return ;;
      .) echo "Sekarang di: $PWD"; return ;;
      0) cd .. ;;
      ''|*[!0-9]*) echo "Pilihan tidak valid" ;;
      *)
        if [ "$choice" -ge 1 ] && [ "$choice" -le ${#dirs[@]} ]; then
          cd "${dirs[$((choice-1))]}"
        else
          echo "Nomor tidak ada"
        fi
        ;;
    esac
  done
}

_go_co() {
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "Bukan folder git. Masuk ke folder proyek dulu: go nama"
    return 1
  fi

  if [ -z "$(git config user.email)" ] || [ -z "$(git config user.name)" ]; then
    echo "Identitas Git belum diisi. Jalankan sekali:"
    echo '  git config --global user.name "lptech22"'
    echo '  git config --global user.email "lowoputih22@gmail.com"'
    return 1
  fi

  if ! git remote get-url origin >/dev/null 2>&1; then
    echo "Remote origin belum ada."
    return 1
  fi

  local branch committed=0 files deleted msg
  branch=$(git symbolic-ref --short -q HEAD) || {
    echo "Sedang detached HEAD. Pindah ke branch dulu: git switch main"
    return 1
  }

  git add -A

  if ! git diff --cached --quiet; then
    files=$(git diff --cached --name-only | wc -l | tr -d ' ')
    deleted=$(git diff --cached --name-status | awk '$1 == "D" {n++} END {print n+0}')
    msg="$*"
    [ -z "$msg" ] && msg="update $(date '+%Y-%m-%d %H:%M')"
    git commit -q -m "$msg" || { echo "Commit gagal"; return 1; }
    committed=1
    echo "Commit dibuat: $msg"
    echo "File berubah: $files (dihapus: $deleted)"
  fi

  if git fetch -q origin "$branch" 2>/dev/null; then
    if git rev-parse --verify -q "origin/$branch" >/dev/null; then
      local ahead behind
      ahead=$(git rev-list --count "origin/$branch..HEAD")
      behind=$(git rev-list --count "HEAD..origin/$branch")

      if [ "$committed" -eq 0 ]; then
        if [ "$ahead" -gt 0 ] && [ "$behind" -gt 0 ]; then
          echo "Tidak ada perubahan file. Menyelaraskan $behind commit dari GitHub lalu mengirim $ahead commit lokal..."
        elif [ "$ahead" -gt 0 ]; then
          echo "Tidak ada perubahan file. Mengirim $ahead commit yang tertunda..."
        elif [ "$behind" -gt 0 ]; then
          echo "Tidak ada perubahan file. Mengambil $behind commit baru dari GitHub..."
        else
          echo "Tidak ada perubahan file."
          echo "Sudah sinkron dengan origin/$branch."
          return 0
        fi
      fi

      if [ "$behind" -gt 0 ]; then
        if [ "$committed" -eq 1 ]; then
          echo "Ada $behind commit baru di GitHub, menyelaraskan..."
        fi
        if ! git pull --rebase --autostash origin "$branch"; then
          echo "Rebase gagal. Selesaikan konflik lalu: git rebase --continue"
          return 1
        fi
        ahead=$(git rev-list --count "origin/$branch..HEAD")
        if [ "$ahead" -eq 0 ]; then
          echo "Lokal sudah diperbarui, tidak ada yang perlu dikirim."
          return 0
        fi
      fi
    else
      if [ "$committed" -eq 0 ]; then
        echo "Tidak ada perubahan file. Mengirim commit lokal ke origin/$branch..."
      fi
    fi
  else
    if [ "$committed" -eq 0 ]; then
      echo "Tidak ada perubahan file."
    fi
    echo "Peringatan: gagal mengambil data dari GitHub, mencoba push langsung."
  fi

  if git push -u origin "$branch"; then
    echo "Terkirim ke origin/$branch."
    echo "Repo GitHub sekarang sama dengan folder lokal."
    echo "Cloudflare Pages deploy otomatis sekitar 30-60 detik."
  else
    echo "Push gagal. Commit tetap tersimpan di lokal."
    return 1
  fi
}

go() {
  case "$1" in
    "") _go_browse ;;
    help)
      echo "go              -> menu nomor (mulai dari Acode)"
      echo "go acode        -> folder Acode"
      echo "go nama         -> proyek di Acode / bookmark"
      echo "go new nama     -> buat proyek baru"
      echo "go co [pesan]   -> add, commit, sinkron, push (dari folder proyek)"
      echo "go add nama     -> bookmark folder ini"
      echo "go list         -> daftar bookmark & proyek"
      echo "go del nama     -> hapus bookmark"
      echo "go ss | go home"
      ;;
    acode) cd "$GO_ROOT" || return 1 ;;
    ss) cd "$HOME/storage/shared" || return 1 ;;
    home) cd "$HOME" ;;
    co) shift; _go_co "$@" ;;
    new)
      [ -z "$2" ] && { echo "Pakai: go new nama"; return 1; }
      mkdir -p "$GO_ROOT/$2" && cd "$GO_ROOT/$2" && echo "Dibuat: $PWD"
      ;;
    add)
      [ -z "$2" ] && { echo "Pakai: go add nama"; return 1; }
      touch "$GO_BM"
      grep -v "^$2|" "$GO_BM" > "$GO_BM.tmp"
      echo "$2|$PWD" >> "$GO_BM.tmp"
      mv "$GO_BM.tmp" "$GO_BM"
      echo "Tersimpan: $2 -> $PWD"
      ;;
    del)
      [ -z "$2" ] && { echo "Pakai: go del nama"; return 1; }
      touch "$GO_BM"
      grep -v "^$2|" "$GO_BM" > "$GO_BM.tmp"
      mv "$GO_BM.tmp" "$GO_BM"
      echo "Dihapus: $2"
      ;;
    list)
      echo "Bookmark:"
      if [ -s "$GO_BM" ]; then sed 's/|/ -> /' "$GO_BM"; else echo "(kosong)"; fi
      echo "Proyek di Acode:"
      ls -1 "$GO_ROOT" 2>/dev/null || echo "(Acode tidak ditemukan)"
      ;;
    *)
      if [ -d "$GO_ROOT/$1" ]; then
        cd "$GO_ROOT/$1"
      else
        local p
        p=$(grep "^$1|" "$GO_BM" 2>/dev/null | head -1 | cut -d'|' -f2-)
        if [ -n "$p" ] && [ -d "$p" ]; then cd "$p"
        else echo "Tidak ditemukan: $1"; return 1
        fi
      fi
      ;;
  esac
}
EOF
grep -q ".go.sh" ~/.bashrc || echo '[ -f ~/.go.sh ] && . ~/.go.sh' >> ~/.bashrc
. ~/.go.sh
```

</details>

---

## 2. Uji pemasangan

Jalankan perintah berikut satu per satu, lalu cocokkan hasilnya.

**a. Masuk ke folder Acode**

```bash
go acode
pwd
```

Harus tampil lokasi yang berakhir di `Acode`.

**b. Buat proyek uji**

```bash
go new tes
pwd
```

Harus masuk ke folder `tes` di dalam Acode.

**c. Kembali ke home, lalu masuk lagi ke proyek**

```bash
go home
go tes
pwd
```

**d. Buka menu nomor**

```bash
go
```

Ketik nomor untuk masuk, `0` untuk naik, `.` untuk berhenti di sini, dan `q` untuk batal.

---

## 3. Pemakaian sehari-hari

| Perintah | Fungsi |
|---|---|
| `go` | Menu nomor, mulai dari folder Acode |
| `go acode` | Masuk ke folder Acode |
| `go nama` | Masuk ke proyek di Acode, atau ke bookmark |
| `go new nama` | Buat proyek baru lalu masuk ke dalamnya |
| `go co "pesan"` | Sinkronkan folder proyek ke GitHub: add, commit, ambil perubahan terbaru, lalu push. Tanpa pesan, dipakai tanggal dan jam |
| `go add nama` | Simpan folder sekarang sebagai bookmark |
| `go list` | Daftar bookmark dan proyek |
| `go del nama` | Hapus bookmark (folder tetap ada) |
| `go ss` | Masuk ke penyimpanan internal HP |
| `go home` | Kembali ke home Termux |
| `go help` | Tampilkan bantuan |
| `struktur` | Tampilkan struktur folder tempat Anda berada (alias, lihat [bagian 4](#4-cek-isi-folder)) |

> **Sinkron otomatis.** `go co` memakai `git add -A`, jadi file yang Anda hapus di HP ikut terhapus di GitHub saat push. Jika GitHub punya commit lebih baru, `go co` menyelaraskan dulu dengan `fetch` dan `rebase` sebelum mengirim. File yang hanya ada di GitHub akan diambil ke lokal, bukan dihapus. Jika tidak ada file yang berubah tetapi masih ada commit tertunda, `go co` tetap mengirimnya dan menampilkan jumlah commit tersebut.

> **Contoh alur update.** Masuk dulu dengan `go lptech-store`, lalu jalankan `go co "ubah judul"`. Cloudflare Pages akan deploy otomatis sekitar 30 sampai 60 detik kemudian.

---

## 4. Cek isi folder

Menu `go` hanya menampilkan folder. Untuk melihat file, gunakan perintah berikut.

**a. Lihat posisi sekarang**

```bash
pwd
```

**b. Daftar file dan folder**

```bash
ls
```

**c. Detail lengkap dengan ukuran mudah dibaca, termasuk file tersembunyi**

```bash
ls -lah
```

**d. Lihat isi folder lain tanpa masuk**

```bash
ls public
```

**e. Pasang alias `struktur` sekali, lalu pakai dari folder mana pun**

```bash
pkg install tree -y
echo "alias struktur='tree -a -L 3 -I \".git|node_modules\"'" >> ~/.bashrc
. ~/.bashrc
```

Cara pakai: masuk ke folder proyek dengan `go nama`, lalu ketik `struktur`. Perintah ini menampilkan file termasuk yang tersembunyi, sampai tiga tingkat.

**f. Baca isi sebuah file**

```bash
cat public/index.html
```

> **Catatan.** Di Termux, file yang diawali titik, seperti `.gitignore`, tersembunyi dan hanya tampil dengan `ls -a` atau `struktur`.

---

## 5. Server lokal dan Cloudflare Tunnel

Jalankan folder proyek sebagai website di HP, lalu bagikan lewat tautan sementara `trycloudflare.com`.

**Langkah 1. Pasang pendukungnya (sekali saja)**

```bash
pkg install nodejs cloudflared -y
```

**Langkah 2. Tambahkan alias `server` dan fungsi `cloudflare` ke `~/.bashrc`**

<details>
<summary><strong>Tampilkan isi perintah pemasangan</strong></summary>

```bash
sed -i "/alias server=/d" ~/.bashrc
sed -i '/^function cloudflare()/,/^}/d' ~/.bashrc

cat >> ~/.bashrc <<'EOF'

alias server='npx http-server . -p 8081'

function cloudflare() {
  local url=""
  local log_file="$TMPDIR/cloudflare.log"

  cloudflared tunnel --url http://localhost:8081 > "$log_file" 2>&1 &
  local pid=$!
  local spin='|/-\'
  local i=0

  while kill -0 "$pid" 2>/dev/null; do
    url=$(grep -oE 'https://[a-zA-Z0-9-]+\.trycloudflare\.com' "$log_file" 2>/dev/null | grep -v 'api.trycloudflare.com' | head -n 1)

    if [[ -n "$url" ]]; then
      printf '\r\033[K%s\n' "$url"
      wait "$pid"
      rm -f "$log_file"
      return
    fi

    printf '\r  %s Menghubungkan ke Cloudflare...' "${spin:i++%4:1}"
    sleep 0.15
  done

  printf '\r\033[KCloudflare Tunnel berhenti.\n'
  cat "$log_file"
  rm -f "$log_file"
}

EOF

source ~/.bashrc
```

</details>

> Blok ini menghapus versi lama dulu agar tidak dobel, menambahkan versi baru, lalu langsung mengaktifkannya di sesi Termux sekarang.

**Langkah 3. Pakai dua sesi Termux**

Satu sesi untuk server, satu sesi untuk tunnel. Geser dari tepi kiri layar, ketuk **NEW SESSION**, lalu jalankan perintah berikut di sesi yang berbeda.

Sesi pertama (server):

```bash
cd ~/storage/shared/Acode/nama-proyek
server
```

Sesi kedua (tunnel):

```bash
cloudflare
```

Tautan `https://....trycloudflare.com` muncul di sesi kedua. Buka di browser mana pun selama Termux masih berjalan.

| Perintah | Fungsi |
|---|---|
| `server` | Jalankan isi folder sekarang di `http://localhost:8081` |
| `cloudflare` | Buat tautan publik sementara ke port 8081 dan tampilkan URL-nya |
| `Ctrl + C` | Hentikan server atau tunnel (tekan `CTRL` lalu `c` di keyboard Termux) |

> **Penting.** `cloudflare` hanya meneruskan ke port 8081, jadi `server` harus sudah berjalan di sesi lain. Tautan hanya hidup selama Termux dan tunnel terbuka. Menutup Termux akan mematikan tautan. Setiap kali `cloudflare` dijalankan ulang, URL-nya berubah.

> **Catatan.** Pastikan folder proyek punya `index.html` di akarnya. Jika file utama ada di subfolder, jalankan `server` dari subfolder itu, atau buka `http://localhost:8081/nama-file.html`.

---

## 6. Masalah umum

| Gejala | Solusi |
|---|---|
| `go: command not found` | Jalankan `. ~/.go.sh`, atau tutup lalu buka lagi Termux |
| Acode tidak ditemukan | Jalankan `termux-setup-storage` dan izinkan aksesnya, lalu pastikan nama folder persis `Acode` (huruf A besar) |
| Tidak ditemukan: nama | Cek ejaan dengan `go list` |
| Bukan folder git | `go co` harus dijalankan dari dalam folder proyek. Masuk dulu dengan `go nama` |
| Commit gagal: Author identity unknown | Isi identitas Git sekali: `git config --global user.name "lptech22"` lalu `git config --global user.email "lowoputih22@gmail.com"` |
| Push gagal | Commit tetap tersimpan di lokal. Cek koneksi dan token GitHub, lalu jalankan `go co` lagi |
| Rebase gagal | Ada konflik dengan perubahan di GitHub. Buka file yang ditandai, selesaikan konflik, lalu jalankan `git rebase --continue` |
| File terhapus tidak hilang di repo | Pastikan penghapusan dilakukan sebelum `go co`. Perintah ini memakai `git add -A`, jadi penghapusan ikut tercatat dan terkirim saat push |
| Perubahan script tidak berlaku | Setelah menimpa `~/.go.sh`, jalankan `. ~/.go.sh` |
| `struktur: command not found` | Jalankan `. ~/.bashrc`, atau tutup lalu buka lagi Termux |
| `server` / `cloudflare: command not found` | Jalankan `. ~/.bashrc`, atau tutup lalu buka lagi Termux |
| `npx: command not found` | Pasang Node.js: `pkg install nodejs -y` |
| `cloudflared: command not found` | Pasang tunnel: `pkg install cloudflared -y`, lalu `. ~/.bashrc` |
| Port 8081 sudah dipakai | Masih ada server lain yang berjalan. Hentikan dengan `Ctrl + C` di sesinya, atau jalankan `pkill -f http-server` |
| Tautan trycloudflare tidak muncul | Jalankan `cloudflared tunnel --url http://localhost:8081` langsung untuk melihat pesan galatnya |

---

<p align="center"><sub>go tools · panduan Termux &amp; Acode</sub></p>
