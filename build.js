// build.js: membangun folder dist/ dari files/ dan img/. Tanpa dependensi, cukup Node.js.
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "files");
const IMG = path.join(__dirname, "img");
const OUT = path.join(__dirname, "dist");
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ALLOWED = [".md", ".html"];

const esc = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
// go-tools-termux -> Go Tools Termux
const toTitle = (slug) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

function fail(msg) {
  console.error("ERROR: " + msg);
  process.exit(1);
}

const THEME = `
:root{--glass:rgba(255,255,255,.5);--glass-strong:rgba(255,255,255,.8);--stroke:rgba(255,255,255,.75);--ink:#111216;--muted:rgba(60,60,67,.62);--sep:rgba(60,60,67,.16);--accent:#007AFF;--code:rgba(120,120,128,.14);--shadow:0 10px 40px rgba(20,30,60,.10);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--glass:rgba(44,44,50,.5);--glass-strong:rgba(58,58,64,.85);--stroke:rgba(255,255,255,.14);--ink:#F5F5F7;--muted:rgba(235,235,245,.6);--sep:rgba(84,84,88,.55);--accent:#0A84FF;--code:rgba(120,120,128,.24);--shadow:0 10px 40px rgba(0,0,0,.45);color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;color:var(--ink);font:17px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;-webkit-font-smoothing:antialiased;background:radial-gradient(60vmax 60vmax at 8% -10%,#BFD9FF 0%,transparent 70%),radial-gradient(50vmax 50vmax at 100% 25%,#FFD3EA 0%,transparent 70%),radial-gradient(60vmax 60vmax at 35% 110%,#FFE6BF 0%,transparent 70%),#EDF1F8;background-attachment:fixed}
@media (prefers-color-scheme:dark){body{background:radial-gradient(60vmax 60vmax at 8% -10%,#1E3A6E 0%,transparent 70%),radial-gradient(50vmax 50vmax at 100% 25%,#4A1F5C 0%,transparent 70%),radial-gradient(60vmax 60vmax at 35% 110%,#5C3A12 0%,transparent 70%),#0B0C12;background-attachment:fixed}}
a{color:var(--accent);text-decoration:none}
.glass{background:var(--glass);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);border-radius:26px;box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.45);overflow:hidden}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.glass{background:var(--glass-strong)}}
@media (prefers-reduced-transparency:reduce){.glass{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--glass-strong)}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;

const VIEWER_CSS = THEME + `
.bar{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 16px 10px;background:var(--glass-strong);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border-bottom:1px solid var(--stroke);font-size:15px}
.bar .back{color:var(--accent);font-weight:500}
.bar .title{color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pill{display:inline-block;padding:8px 16px;border-radius:999px;background:var(--glass-strong);border:1px solid var(--stroke);color:var(--accent);font-weight:500;font-size:15px}
.doc{max-width:760px;margin:0 auto;padding:20px 16px 56px}
.panel{padding:28px 26px;overflow-wrap:break-word;background:var(--glass);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);border-radius:26px;box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.45)}
@media (prefers-reduced-transparency:reduce){.panel{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--glass-strong)}}
@media (max-width:480px){.panel{padding:22px 18px}}
.panel h1{font-size:1.9rem;font-weight:700;letter-spacing:-.03em;line-height:1.15;margin:0 0 .5em}
.panel h2{font-size:1.35rem;font-weight:600;letter-spacing:-.02em;margin:1.8em 0 .5em;padding-bottom:.3em;border-bottom:1px solid var(--sep)}
.panel h3{font-size:1.1rem;font-weight:600;margin:1.5em 0 .4em}
.panel p,.panel ul,.panel ol,.panel blockquote,.panel table,.panel pre{margin:0 0 1em}
.panel ul,.panel ol{padding-left:1.4em}
.panel a{text-decoration:underline;text-underline-offset:3px}
.panel blockquote{margin-left:0;padding:2px 0 2px 16px;border-left:3px solid var(--accent);color:var(--muted)}
.panel code{font:.86em ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--code);padding:.1em .35em;border-radius:6px}
.panel pre{background:var(--code);padding:14px 16px;border-radius:16px;overflow-x:auto}
.panel pre code{background:none;padding:0;font-size:13px}
.panel table{display:block;overflow-x:auto;border-collapse:collapse}
.panel th,.panel td{border-bottom:1px solid var(--sep);padding:8px 12px;text-align:left}
.panel th{font-weight:600}
.panel img{max-width:100%;height:auto;border-radius:12px}
.panel hr{border:0;border-top:1px solid var(--sep);margin:2em 0}
`;

const LANDING_CSS = THEME + `
.topbar{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:50%;transform:translateX(-50%);z-index:20;display:flex;align-items:center;gap:10px;width:min(560px,calc(100% - 24px));padding:8px 18px 8px 8px;border-radius:999px}
.logo{display:block;width:36px;height:36px;border-radius:10px;flex-shrink:0}
.brand-name{font-size:17px;font-weight:600;letter-spacing:-.01em}
.wrap{max-width:560px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 84px) 16px 120px}
.search-row{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.search{flex:1;min-width:0;height:46px;padding:0 18px;border-radius:999px;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--ink);font:inherit;font-size:16px;box-shadow:var(--shadow);-webkit-appearance:none;appearance:none;outline:none}
.search::placeholder{color:var(--muted)}
.search:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sort{flex-shrink:0;width:46px;height:46px;border-radius:50%;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--accent);font:600 13px/1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;box-shadow:var(--shadow);cursor:pointer;transition:transform .2s cubic-bezier(.2,.9,.3,1.3)}
.sort:active{transform:scale(.92)}
.sort.bump{animation:bump .35s cubic-bezier(.2,.9,.3,1.3)}
.sort:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@keyframes bump{0%{transform:scale(.85)}60%{transform:scale(1.08)}100%{transform:scale(1)}}
.list{list-style:none;margin:0;padding:0}
.list li+li{border-top:1px solid var(--sep);margin-left:18px}
.list a{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px 14px 0;color:var(--ink);transition:background-color .2s}
.list li:first-child a{padding-left:18px}
.list li:not(:first-child) a{padding-left:0}
.list a:hover{background:rgba(255,255,255,.15)}
.list a:active{opacity:.7}
.list a:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.info{display:flex;flex-direction:column;min-width:0}
.name{font-size:17px;font-weight:500}
.slug{font-size:13px;color:var(--muted)}
.tag{flex-shrink:0;font-size:12px;font-weight:500;color:var(--muted);background:var(--code);padding:3px 9px;border-radius:999px}
.empty{padding:18px;color:var(--muted)}
.toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 56px);z-index:30;transform:translate(-50%,12px) scale(.96);opacity:0;pointer-events:none;padding:11px 20px;border-radius:999px;background:var(--glass-strong);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);box-shadow:var(--shadow);font-size:15px;font-weight:500;white-space:nowrap;transition:opacity .3s ease,transform .45s cubic-bezier(.2,.9,.3,1.25)}
.toast.show{opacity:1;transform:translate(-50%,0) scale(1)}
.foot{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 12px);text-align:center;font-size:12px;color:var(--muted)}
`;

// Script halaman utama: pencarian, tombol urutan bulat, dan toast.
const LANDING_JS = `
const ITEMS = JSON.parse(document.getElementById("data").textContent);
const MODES = [
  { label: "A–Z", toast: "Urutan: A ke Z" },
  { label: "Z–A", toast: "Urutan: Z ke A" },
  { label: "Tipe", toast: "Urutan: per tipe file" }
];
let mode = 0;
let timer = null;
const input = document.getElementById("q");
const btn = document.getElementById("sort");
const list = document.getElementById("list");
const toastEl = document.getElementById("toast");

function esc(s) {
  return s.replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function sortItems(arr) {
  const copy = arr.slice();
  if (mode === 0) copy.sort(function (a, b) { return a.title.localeCompare(b.title, "id"); });
  if (mode === 1) copy.sort(function (a, b) { return b.title.localeCompare(a.title, "id"); });
  if (mode === 2) copy.sort(function (a, b) {
    return a.type.localeCompare(b.type) || a.title.localeCompare(b.title, "id");
  });
  return copy;
}

function render() {
  const term = input.value.trim().toLowerCase();
  const rows = sortItems(ITEMS).filter(function (i) {
    return !term || i.title.toLowerCase().indexOf(term) !== -1 || i.slug.indexOf(term) !== -1;
  });
  if (rows.length === 0) {
    list.innerHTML = '<li class="empty">' + (ITEMS.length ? "Tidak ada yang cocok." : "Belum ada file di folder files/.") + "</li>";
    return;
  }
  list.innerHTML = rows.map(function (i) {
    return '<li><a href="/' + esc(i.slug) + '"><span class="info"><span class="name">' + esc(i.title) +
      '</span><span class="slug">/' + esc(i.slug) + '</span></span><span class="tag">' + esc(i.type) + "</span></a></li>";
  }).join("");
}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
}

btn.addEventListener("click", function () {
  mode = (mode + 1) % MODES.length;
  btn.textContent = MODES[mode].label;
  btn.classList.remove("bump");
  void btn.offsetWidth;
  btn.classList.add("bump");
  render();
  toast(MODES[mode].toast);
});

input.addEventListener("input", render);
render();
`;

function page(title, css, body) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<link rel="icon" href="/img/icon-512.png">
<link rel="apple-touch-icon" href="/img/icon-512.png">
<style>${css}</style>
</head>
<body>${body}
</body>
</html>`;
}

// Halaman viewer untuk .md. Isi Markdown disisipkan sebagai JSON, lalu dirender di browser.
function viewerPage(base, file, md) {
  const name = toTitle(base);
  return page(`${name} · LP Note`, VIEWER_CSS, `
<header class="bar"><a class="back" href="/">← LP Note</a><span class="title">${esc(name)}</span><a class="pill" href="./${esc(file)}" download>Unduh</a></header>
<main class="doc"><article class="panel" id="content"></article></main>
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js"></script>
<script type="application/json" id="md-data">${json(md)}</script>
<script>
  const md = JSON.parse(document.getElementById("md-data").textContent);
  document.getElementById("content").innerHTML = DOMPurify.sanitize(marked.parse(md));
</script>`);
}

function landingPage(items) {
  const data = items.map((i) => ({ title: toTitle(i.base), slug: i.base, type: i.ext.slice(1) }));
  return page("LP Note", LANDING_CSS, `
<header class="topbar glass">
  <img class="logo" src="/img/icon-512.png" alt="" width="36" height="36">
  <span class="brand-name">LP Note</span>
</header>
<main class="wrap">
  <div class="search-row">
    <input id="q" class="search" type="search" placeholder="Cari file" aria-label="Cari file" autocomplete="off">
    <button id="sort" class="sort" type="button" aria-label="Ubah urutan">A–Z</button>
  </div>
  <section class="glass">
    <ul class="list" id="list"></ul>
  </section>
</main>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<footer class="foot">Powered by LP Tech</footer>
<script type="application/json" id="data">${json(data)}</script>
<script>${LANDING_JS}</script>`);
}

// 1. Kumpulkan dan periksa file
const items = [];
const seen = new Map();

for (const file of fs.readdirSync(SRC).sort()) {
  if (file.startsWith(".")) continue;
  if (!fs.statSync(path.join(SRC, file)).isFile()) continue;

  const ext = path.extname(file).toLowerCase();
  const base = path.basename(file, path.extname(file));

  if (!ALLOWED.includes(ext)) {
    console.warn("Dilewati (bukan .md atau .html): " + file);
    continue;
  }
  if (base === "index") {
    console.warn('Dilewati: "' + file + '" dipakai untuk halaman utama, yang dibuat otomatis.');
    continue;
  }
  if (!SLUG_RE.test(base)) {
    fail(`"${file}" harus huruf kecil, angka, dan tanda hubung. Contoh: go-tools-termux.html`);
  }
  if (seen.has(base)) {
    fail(`"${file}" bentrok dengan "${seen.get(base)}". Pakai salah satu nama saja.`);
  }
  seen.set(base, file);
  items.push({ file, base, ext });
}

// 2. Bangun ulang dist/
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const it of items) {
  const src = path.join(SRC, it.file);
  const dir = path.join(OUT, it.base);
  fs.mkdirSync(dir, { recursive: true });

  if (it.ext === ".html") {
    fs.copyFileSync(src, path.join(dir, "index.html"));
  } else {
    fs.writeFileSync(path.join(dir, "index.html"), viewerPage(it.base, it.file, fs.readFileSync(src, "utf8")));
    fs.copyFileSync(src, path.join(dir, it.file));
  }
}

// 3. Salin logo dan aset dari img/
if (fs.existsSync(IMG)) {
  fs.cpSync(IMG, path.join(OUT, "img"), { recursive: true });
} else {
  console.warn("Folder img/ tidak ditemukan. Logo tidak akan tampil.");
}

// 4. Halaman utama
fs.writeFileSync(path.join(OUT, "index.html"), landingPage(items));

console.log(`Selesai: ${items.length} file. Halaman utama dibuat di /`);
