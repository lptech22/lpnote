# go.sh - file manager mini + git untuk Termux (perlu: gum, fzf, git)
# File ini di-source dari ~/.bashrc, bukan dijalankan langsung.
GO_VERSION="1.14"
GO_ROOT="$HOME/storage/shared/Acode"
GO_BM="$HOME/.go_bookmarks"

_go_ok()   { gum style --foreground 42  "✔ $*"; }
_go_err()  { gum style --foreground 196 "✘ $*"; }
_go_info() { gum style --foreground 39  "• $*"; }
_go_ask()  { gum input --header "$1" --value "$2"; }

_go_validname() {
  case "$1" in
    ''|.|..|*/*) _go_err "Nama tidak valid"; return 1 ;;
  esac
}

_go_header() {
  local w dot="🔴"
  git rev-parse --is-inside-work-tree >/dev/null 2>&1 && dot="🟢"
  w=$(( ${COLUMNS:-$(tput cols)} - 2 ))
  gum style --width "$w" --border rounded --border-foreground 39 --padding "0 1" \
    "$dot ${PWD/#$HOME/\~} · v$GO_VERSION"
}

# Isi _go_list dengan item tampilan folder saat ini: folder dulu, lalu file, urut abjad
_go_collect() {
  local p
  local -a dirs files
  for p in * .[!.]* ..?*; do
    [ -e "$p" ] || continue
    [ "${_go_hidden:-0}" -eq 0 ] && [[ $p == .* ]] && continue
    if [ -d "$p" ]; then dirs+=("$p"); else files+=("$p"); fi
  done
  _go_list=("⬆  ..")
  if [ "${#dirs[@]}" -gt 0 ]; then
    while IFS= read -r p; do
      [ -n "$p" ] && _go_list+=("📁 $p")
    done < <(printf '%s\n' "${dirs[@]}" | sort -f)
  fi
  if [ "${#files[@]}" -gt 0 ]; then
    while IFS= read -r p; do
      [ -n "$p" ] && _go_list+=("📄 $p")
    done < <(printf '%s\n' "${files[@]}" | sort -f)
  fi
}

# Pindahkan kursor ke bawah panel fzf yang tetap tampil (--no-clear)
_go_below_fzf() {
  [ "${_go_fzf_moved:-0}" -eq 1 ] && return 0
  [ "${_go_fzf_h:-0}" -gt 0 ] && printf '\033[%dB\r' "$_go_fzf_h"
  _go_fzf_moved=1
}

# Menu aksi horizontal dalam kotak. Pakai: act=$(_go_pick "Header" "Pilihan 1" ...)
_go_pick() {
  local header="$1"; shift
  local -a opts=("$@")
  local -a row_of widths row_w
  local n=${#opts[@]} cur=0 key key2 key3 i r rows=1 used cols oldstty first
  local max_cw cw hdr pad dashes box_lines top bottom
  [ "$n" -gt 0 ] || return 1
  oldstty=$(stty -g 2>/dev/null) || oldstty=""
  if [ -n "$oldstty" ]; then
    trap "stty $oldstty 2>/dev/null" EXIT
    stty -echo -icanon min 1 time 0 2>/dev/null
  fi
  cols=${COLUMNS:-$(tput cols 2>/dev/null || echo 80)}
  case "$cols" in ''|*[!0-9]*) cols=80 ;; esac
  [ "$cols" -ge 24 ] || cols=80
  # Lebar kotak disamakan dengan kotak header: total = kolom - 2
  max_cw=$((cols - 6))
  [ "$max_cw" -ge 14 ] || max_cw=14
  cw=$max_cw
  used=0; rows=1
  for ((i=0;i<n;i++)); do
    widths[i]=$(( ${#opts[i]} + 2 ))
    if [ "$used" -gt 0 ] && [ $((used + widths[i])) -gt "$max_cw" ]; then
      rows=$((rows + 1)); used=0
    fi
    row_of[i]=$((rows - 1))
    used=$((used + widths[i]))
    if [ "$used" -gt "$max_cw" ]; then used=$max_cw; fi
    row_w[row_of[i]]=$used
  done
  hdr="$header"
  if [ "${#hdr}" -gt "$max_cw" ]; then
    hdr="${hdr:0:$((max_cw - 1))}…"
  fi
  printf -v dashes '%*s' "$((cw + 2))" ''
  dashes="${dashes// /─}"
  top="╭${dashes}╮"
  bottom="╰${dashes}╯"
  box_lines=$((rows + 3))
  _go_pick_draw() {
    local j r gap lpad rpad
    printf '\r\033[2K\033[38;5;39m%s\033[0m\n' "$top" >&2
    gap=$((cw - ${#hdr}))
    printf -v lpad '%*s' "$((gap / 2))" ''
    printf -v rpad '%*s' "$((gap - gap / 2))" ''
    printf '\r\033[2K\033[38;5;39m│\033[0m %s\033[1;38;5;220m%s\033[0m%s \033[38;5;39m│\033[0m\n' "$lpad" "$hdr" "$rpad" >&2
    for ((r=0;r<rows;r++)); do
      gap=$((cw - row_w[r]))
      printf -v lpad '%*s' "$((gap / 2))" ''
      printf -v rpad '%*s' "$((gap - gap / 2))" ''
      printf '\r\033[2K\033[38;5;39m│\033[0m %s' "$lpad" >&2
      for ((j=0;j<n;j++)); do
        [ "${row_of[j]}" -eq "$r" ] || continue
        if [ "$j" -eq "$cur" ]; then
          printf '\033[38;5;16;48;5;39m %s \033[0m' "${opts[$j]}" >&2
        else
          printf ' %s ' "${opts[$j]}" >&2
        fi
      done
      printf '%s \033[38;5;39m│\033[0m\n' "$rpad" >&2
    done
    printf '\r\033[2K\033[38;5;39m%s\033[0m\n' "$bottom" >&2
    printf '\r\033[%dA' "$box_lines" >&2
  }
  _go_pick_end() {
    printf '\r\033[%dB' "$box_lines" >&2
  }
  while true; do
    _go_pick_draw
    IFS= read -rsn1 key || { _go_pick_end; return 1; }
    if [ -z "$key" ]; then
      _go_pick_end
      printf '%s' "${opts[$cur]}"
      return 0
    fi
    case "$key" in
      $'\x1b')
        if IFS= read -rsn1 -t 0.05 key2; then
          if [ "$key2" = "[" ] || [ "$key2" = "O" ]; then
            IFS= read -rsn1 -t 0.05 key3 || key3=""
            case "$key3" in
              D|A) cur=$(( (cur + n - 1) % n )) ;;
              C|B) cur=$(( (cur + 1) % n )) ;;
            esac
          else
            _go_pick_end; return 1
          fi
        else
          _go_pick_end; return 1
        fi ;;
      h|k) cur=$(( (cur + n - 1) % n )) ;;
      l|j) cur=$(( (cur + 1) % n )) ;;
      q|Q) _go_pick_end; return 1 ;;
      [1-9])
        i=$((key - 1))
        if [ "$i" -lt "$n" ]; then
          _go_pick_end
          printf '%s' "${opts[$i]}"
          return 0
        fi ;;
    esac
  done
}

# Buka atau jalankan file sesuai jenisnya (shebang/ekstensi)
_go_open_run() {
  local f="$1" line ext low r p
  local -a sb cmd
  [ -f "./$f" ] || { _go_err "Bukan file: $f"; return 1; }
  if [ -x "./$f" ]; then
    cmd=("./$f")
  else
    IFS= read -r line < "./$f" 2>/dev/null || line=""
    if [[ $line == '#!'* ]]; then
      read -r -a sb <<< "${line#\#!}"
      if [ "${#sb[@]}" -gt 0 ] && [ "${sb[0]##*/}" = "env" ]; then
        sb=("${sb[@]:1}")
        while [ "${#sb[@]}" -gt 0 ] && [[ ${sb[0]} == -* ]]; do
          sb=("${sb[@]:1}")
        done
      fi
      if [ "${#sb[@]}" -gt 0 ]; then
        p="${sb[0]##*/}"
        if [ -x "${sb[0]}" ]; then
          cmd=("${sb[@]}" "./$f")
        elif command -v "$p" >/dev/null 2>&1; then
          cmd=("$p" "${sb[@]:1}" "./$f")
        fi
      fi
    fi
  fi
  if [ "${#cmd[@]}" -eq 0 ]; then
    ext="${f##*.}"
    low="${ext,,}"
    case "$low" in
      js|mjs|cjs|jsx)
        for r in node bun; do
          if command -v "$r" >/dev/null 2>&1; then
            [ "$r" = bun ] && cmd=(bun run "./$f") || cmd=(node "./$f")
            break
          fi
        done ;;
      ts|mts|cts|tsx)
        for r in bun tsx deno; do
          if command -v "$r" >/dev/null 2>&1; then
            case "$r" in
              bun) cmd=(bun run "./$f") ;;
              tsx) cmd=(tsx "./$f") ;;
              deno) cmd=(deno run "./$f") ;;
            esac
            break
          fi
        done ;;
      py|pyw)
        if command -v python >/dev/null 2>&1; then cmd=(python "./$f")
        elif command -v python3 >/dev/null 2>&1; then cmd=(python3 "./$f")
        fi ;;
      sh|bash) cmd=(bash "./$f") ;;
      zsh)
        if command -v zsh >/dev/null 2>&1; then cmd=(zsh "./$f")
        else cmd=(bash "./$f"); fi ;;
      php) command -v php >/dev/null 2>&1 && cmd=(php "./$f") ;;
      rb) command -v ruby >/dev/null 2>&1 && cmd=(ruby "./$f") ;;
      pl|pm) command -v perl >/dev/null 2>&1 && cmd=(perl "./$f") ;;
      lua) command -v lua >/dev/null 2>&1 && cmd=(lua "./$f") ;;
    esac
  fi
  if [ "${#cmd[@]}" -eq 0 ]; then
    gum pager < "./$f"
    return 0
  fi
  _go_ok "Menjalankan: $f"
  "${cmd[@]}"
  r=$?
  if [ "$r" -eq 0 ]; then _go_ok "Selesai: $f"
  else _go_err "Selesai dengan kode $r: $f"; fi
  _go_pause
}

_go_file() {
  local f="$1" new act
  _go_below_fzf
  act=$(_go_pick "Kelola file: $f" "Buka/jalankan" "Edit" "Ganti nama" "Hapus") || return
  case "$act" in
    "Buka/jalankan") _go_open_run "$f" ;;
    Edit)  "${EDITOR:-nano}" "./$f" ;;
    "Ganti nama")
      new=$(_go_ask "Nama baru" "$f") || return
      _go_validname "$new" || return
      [ -e "$new" ] && { _go_err "Sudah ada: $new"; return; }
      if mv -- "$f" "$new"; then
        _go_ok "Diganti: $new"
        focus="${PWD%/}/$new"  # fokus milik _go_browse (dynamic scope)
      fi ;;
    Hapus)
      if gum confirm --default=false "Hapus file $f?"; then
        rm -- "$f" && _go_ok "Dihapus" && focus=""
      fi ;;
  esac
}

_go_folder_item() {
  local name="$1" new act target="${PWD%/}/$1"
  _go_below_fzf
  act=$(_go_pick "Kelola folder: $name" "Pilih" "Bookmark" "Ganti nama" "Hapus") || return
  case "$act" in
    Pilih)
      cd -- "./$name" || { _go_err "Gagal membuka: $name"; sleep 0.7; return 1; }
      return 2 ;;  # keluar dari go, shell tetap di folder yang dipilih
    Bookmark)
      new=$(_go_ask "Nama bookmark" "$name") || return
      [ -n "$new" ] && _go_bm_add "$new" "$target" ;;
    "Ganti nama")
      new=$(_go_ask "Nama baru" "$name") || return
      _go_validname "$new" || return
      [ -e "$new" ] && { _go_err "Sudah ada: $new"; return; }
      if mv -- "./$name" "./$new"; then
        _go_ok "Diganti: $new"
        focus="${PWD%/}/$new"  # fokus milik _go_browse (dynamic scope)
      fi ;;
    Hapus)
      if _go_delete "$name" && [ ! -e "./$name" ]; then focus=""; fi ;;
  esac
}

_go_new() {
  local kind name
  _go_below_fzf
  kind=$(_go_pick "Buat baru:" "Folder" "File") || return
  name=$(_go_ask "Nama $kind" "") || return
  _go_validname "$name" || return
  [ -e "$name" ] && { _go_err "Sudah ada: $name"; return 1; }
  if [ "$kind" = "Folder" ]; then
    mkdir -- "$name" && cd -- "./$name"
  else
    touch -- "$name" && _go_ok "Dibuat: $name" && focus="${PWD%/}/$name"
  fi
}

_go_delete() {
  local t="$1" full="${PWD%/}/$1" what="file" ss="$HOME/storage/shared"
  case "$full" in
    "$GO_ROOT"|"$HOME/storage"|"$ss"|"$ss/Android"|"$ss/DCIM"|"$ss/Download"|"$ss/Pictures")
      _go_err "Folder ini dilindungi"; return 1 ;;
  esac
  [ -d "$t" ] && [ ! -L "$t" ] && what="folder beserta SELURUH isinya"
  gum confirm --default=false "Hapus $what: $t ?" || return 0
  rm -rf -- "./$t" && _go_ok "Dihapus: $t"
}

_go_pause() { gum input --placeholder "Enter untuk kembali" >/dev/null; }

# Ambil go*.sh terbaru dari folder Download. Return 0 jika terpasang.
_go_update() {
  local dir="$HOME/storage/shared/Download" src="" f ver
  for f in "$dir"/go.sh "$dir"/go\ *.sh "$dir"/go\(*.sh "$dir"/go-*.sh; do
    [ -f "$f" ] || continue
    if [ -z "$src" ] || [ "$f" -nt "$src" ]; then src="$f"; fi
  done
  [ -n "$src" ] || { _go_err "go.sh tidak ada di Download"; return 1; }
  cmp -s "$src" "$HOME/.go.sh" && { _go_info "Sudah versi terbaru"; return 1; }
  if ! bash -n "$src" || ! grep -q '^go() {' "$src"; then
    _go_err "File rusak atau bukan skrip go: ${src##*/}"; return 1
  fi
  ver=$(sed -n 's/^GO_VERSION="\([0-9.]*\)".*/\1/p' "$src" | head -n 1)
  ver=${ver:-tidak diketahui}
  _go_info "Terpasang : v$GO_VERSION"
  _go_info "Di Download: v$ver (${src##*/})"
  gum confirm "Pasang v$ver?" || return 1
  if [ -f "$HOME/.go.sh" ]; then
    cp "$HOME/.go.sh" "$HOME/.go.sh.bak" || { _go_err "Backup gagal"; return 1; }
  fi
  cp "$src" "$HOME/.go.sh" && . "$HOME/.go.sh" && _go_ok "Terpasang: v$ver"
}

_go_browse() {
  local start="$PWD" out key pick focus="" focus_name="" pos=0 i lines fzf_h
  local _go_hidden=0
  local -a items fzf_args
  [ -d "$HOME/storage/shared" ] && cd "$HOME/storage/shared"
  while true; do
    _go_collect
    items=("${_go_list[@]}")
    # Cari posisi folder/item terakhir yang dibuka/dipilih agar kursor langsung ke sana
    pos=0
    focus_name=""
    if [ -n "$focus" ] && [ "${focus%/*}" = "${PWD%/}" ]; then
      focus_name="${focus##*/}"
    fi
    if [ -n "$focus_name" ]; then
      for i in "${!items[@]}"; do
        if [ "${items[$i]}" = "📁 $focus_name" ] || [ "${items[$i]}" = "📄 $focus_name" ]; then
          pos=$((i + 1)); break
        fi
      done
    fi
    lines=${LINES:-$(tput lines 2>/dev/null || echo 24)}
    case "$lines" in ''|*[!0-9]*) lines=24 ;; esac
    fzf_h=$(( lines * 65 / 100 ))
    [ "$fzf_h" -ge 8 ] || fzf_h=8
    _go_fzf_h=$fzf_h
    _go_fzf_moved=0
    clear
    _go_header
    fzf_args=(
      --layout=reverse --height="$fzf_h" --no-clear --no-sort --prompt="Cari: "
      --footer="← naik  → buka  Enter aksi  ⌫ hapus"
      --highlight-line --color="fg+:16,bg+:39,hl+:16,pointer:39"
      --expect=left,right,ctrl-p,ctrl-n,ctrl-b,ctrl-t,ctrl-u,del
      --bind 'backward-eof:become(printf "del\n%s\n" {})'
    )
    [ "$pos" -gt 0 ] && fzf_args+=(--bind "load:pos($pos)")
    out=$(printf '%s\n' "${items[@]}" |
      sed '/^$/d' |
      fzf "${fzf_args[@]}") || { cd "$start"; return; }
    _go_below_fzf
    key=$(sed -n 1p <<<"$out"); pick=$(sed -n 2p <<<"$out")
    case "$key" in
      left) focus="$PWD"; cd ..; continue ;;
      ctrl-p) _go_co; _go_pause; continue ;;
      ctrl-n) if _go_new; then sleep 0.4; else sleep 1; fi; continue ;;
      ctrl-b) _go_bm_open; sleep 0.5; continue ;;
      ctrl-t) _go_hidden=$((1-_go_hidden)); continue ;;
      ctrl-u) _go_update && { sleep 1; return; }; sleep 1; continue ;;
      right) ;;
      del) if [[ $pick == "📁 "* || $pick == "📄 "* ]]; then
             _go_delete "${pick#* }" && focus=""
             sleep 0.7
           fi
           continue ;;
      *)  # Enter: kelola item terpilih (atau kembali jika di "..")
          case "$pick" in
            "⬆  ..") focus="$PWD"; cd .. ;;
            "📁 "*)
              focus="${PWD%/}/${pick#* }"
              _go_folder_item "${pick#* }"
              [ $? -eq 2 ] && return
              sleep 0.4 ;;
            "📄 "*) focus="${PWD%/}/${pick#* }"; _go_file "${pick#* }"; sleep 0.4 ;;
          esac
          continue ;;
    esac
    case "$pick" in
      "⬆  ..") focus="$PWD"; cd .. ;;
      "📁 "*) focus=""; cd -- "./${pick#* }" || sleep 1 ;;
      "📄 "*) focus="${PWD%/}/${pick#* }"; _go_file "${pick#* }"; sleep 0.5 ;;
    esac
  done
}

_go_bm_get() { awk -F'|' -v n="$1" '$1==n {sub(/^[^|]*\|/,""); print; exit}' "$GO_BM" 2>/dev/null; }

_go_bm_drop() {
  touch "$GO_BM"
  awk -F'|' -v n="$1" '$1!=n' "$GO_BM" > "$GO_BM.tmp" && mv "$GO_BM.tmp" "$GO_BM"
}

_go_bm_add() {
  local name="$1" path="${2:-$PWD}"
  case "$name" in *'|'*) _go_err "Nama tidak boleh memakai |"; return 1 ;; esac
  _go_bm_drop "$name"
  echo "$name|$path" >> "$GO_BM"
  _go_ok "Tersimpan: $name"
}

_go_bm_open() {
  local pick name act p
  [ -s "$GO_BM" ] || { _go_info "Belum ada bookmark"; return; }
  pick=$(sed 's/|/  →  /' "$GO_BM" | gum filter --header "Bookmark") || return
  name="${pick%%  →  *}"
  act=$(_go_pick "Bookmark: $name" "Buka" "Hapus bookmark") || return
  case "$act" in
    Buka)
      p=$(_go_bm_get "$name")
      cd -- "$p" || _go_err "Folder tidak ada: $p" ;;
    "Hapus"*)
      _go_bm_drop "$name" && _go_ok "Bookmark dihapus" ;;
  esac
}

_go_co() {
  local branch msg ahead behind
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    _go_err "Bukan folder git"
    _go_info "Jika muncul 'dubious ownership': git config --global --add safe.directory \"$PWD\""
    return 1
  fi
  if [ -z "$(git config user.name)" ] || [ -z "$(git config user.email)" ]; then
    _go_err "Isi dulu: git config --global user.name / user.email"; return 1
  fi
  git remote get-url origin >/dev/null 2>&1 || { _go_err "Remote origin belum ada"; return 1; }
  branch=$(git symbolic-ref --short -q HEAD) || { _go_err "Detached HEAD / rebase belum selesai"; return 1; }
  if [ -f "$(git rev-parse --git-path MERGE_HEAD)" ] ||
     [ -n "$(git diff --name-only --diff-filter=U)" ]; then
    _go_err "Ada merge/konflik belum selesai. Bereskan dulu."; return 1
  fi

  if [ -n "$(git status --porcelain)" ]; then
    git status --short
    gum confirm "Commit semua perubahan di atas?" || { _go_info "Dibatalkan"; return 1; }
    msg="$*"
    if [ -z "$msg" ]; then
      msg=$(gum input --header "Pesan commit" --placeholder "kosong = otomatis") || return 1
    fi
    [ -z "$msg" ] && msg="update $(date '+%Y-%m-%d %H:%M')"
    git add -A && git commit -q -m "$msg" || { _go_err "Commit gagal"; return 1; }
    _go_ok "Commit: $msg"
  fi

  _go_info "Menyelaraskan dengan GitHub..."
  if ! git fetch -q --prune origin; then
    _go_err "Fetch gagal. Commit tetap aman di lokal."; return 1
  fi
  if git rev-parse --verify -q "origin/$branch" >/dev/null; then
    behind=$(git rev-list --count "HEAD..origin/$branch")
    if [ "$behind" -gt 0 ]; then
      git pull --rebase --autostash origin "$branch" ||
        { _go_err "Rebase gagal. Selesaikan konflik lalu: git rebase --continue"; return 1; }
    fi
    ahead=$(git rev-list --count "origin/$branch..HEAD")
    [ "$ahead" -eq 0 ] && { _go_ok "Sudah sinkron dengan origin/$branch"; return 0; }
  fi
  git push -u origin "$branch" || { _go_err "Push gagal. Commit tetap aman di lokal."; return 1; }
  _go_ok "Terkirim ke origin/$branch"
  _go_info "Cloudflare Pages deploy otomatis sekitar 30-60 detik."
}

go() {
  if ! command -v gum >/dev/null || ! command -v fzf >/dev/null; then
    echo "Pasang dulu: pkg install gum fzf"; return 1
  fi
  local p
  local -x GUM_CHOOSE_CURSOR_FOREGROUND=16 GUM_CHOOSE_CURSOR_BACKGROUND=39
  local -x GUM_FILTER_CURSOR_TEXT_FOREGROUND=16 GUM_FILTER_CURSOR_TEXT_BACKGROUND=39
  case "$1" in
    "") _go_browse; clear ;;
    help) gum style --border rounded --padding "0 1" "go v$GO_VERSION" \
      "go              file manager" "go co [pesan]   commit & push" \
      "go new nama     proyek baru" "go nama         buka proyek/bookmark" \
      "go add nama     bookmark folder ini" "go del nama     hapus bookmark" \
      "go list         menu bookmark" "go up           update dari Download" "go acode | ss | home" ;;
    acode) cd "$GO_ROOT" ;;
    ss) cd "$HOME/storage/shared" ;;
    home) cd "$HOME" ;;
    co) shift; _go_co "$@" ;;
    up|update) _go_update ;;
    new) _go_validname "$2" && mkdir -p -- "$GO_ROOT/$2" && cd -- "$GO_ROOT/$2" && _go_ok "Dibuat: $PWD" ;;
    add) [ -n "$2" ] && _go_bm_add "$2" || _go_info "Pakai: go add nama" ;;
    del) [ -n "$2" ] && _go_bm_drop "$2" && _go_ok "Dihapus: $2" ;;
    list) _go_bm_open ;;
    *)
      if [ -d "$GO_ROOT/$1" ]; then cd -- "$GO_ROOT/$1"
      else
        p=$(_go_bm_get "$1")
        [ -n "$p" ] && [ -d "$p" ] && cd -- "$p" || { _go_err "Tidak ditemukan: $1"; return 1; }
      fi ;;
  esac
}
