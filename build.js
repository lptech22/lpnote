// build.js: membangun folder dist/ dari files/. Tanpa dependensi, cukup Node.js.
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "files");
const OUT = path.join(__dirname, "dist");
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED = ["semua"];
const ALLOWED = [".md", ".html"];

const esc = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function fail(msg) {
  console.error("ERROR: " + msg);
  process.exit(1);
}

const BASE_CSS = `
:root{--glass:rgba(255,255,255,.5);--glass-strong:rgba(255,255,255,.8);--stroke:rgba(255,255,255,.75);--ink:#111216;--muted:rgba(60,60,67,.62);--sep:rgba(60,60,67,.16);--accent:#007AFF;--code:rgba(120,120,128,.14);--shadow:0 10px 40px rgba(20,30,60,.10);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--glass:rgba(44,44,50,.5);--glass-strong:rgba(58,58,64,.85);--stroke:rgba(255,255,255,.14);--ink:#F5F5F7;--muted:rgba(235,235,245,.6);--sep:rgba(84,84,88,.55);--accent:#0A84FF;--code:rgba(120,120,128,.24);--shadow:0 10px 40px rgba(0,0,0,.45);color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;color:var(--ink);font:17px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;-webkit-font-smoothing:antialiased;background:radial-gradient(60vmax 60vmax at 8% -10%,#BFD9FF 0%,transparent 70%),radial-gradient(50vmax 50vmax at 100% 25%,#FFD3EA 0%,transparent 70%),radial-gradient(60vmax 60vmax at 35% 110%,#FFE6BF 0%,transparent 70%),#EDF1F8;background-attachment:fixed}
@media (prefers-color-scheme:dark){body{background:radial-gradient(60vmax 60vmax at 8% -10%,#1E3A6E 0%,transparent 70%),radial-gradient(50vmax 50vmax at 100% 25%,#4A1F5C 0%,transparent 70%),radial-gradient(60vmax 60vmax at 35% 110%,#5C3A12 0%,transparent 70%),#0B0C12;background-attachment:fixed}}
a{color:var(--accent);text-decoration:none}
.glass{background:var(--glass);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);border-radius:26px;box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.45);overflow:hidden}
@media (prefers-reduced-transparency:reduce){.glass{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--glass-strong)}}
.bar{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0) + 10px) 16px 10px;background:var(--glass-strong);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border-bottom:1px solid var(--stroke);font-size:15px}
.bar .back{font-weight:500}
.bar .title{color:var(--muted);font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pill{display:inline-block;padding:8px 16px;border-radius:999px;background:var(--glass-strong);border:1px solid var(--stroke);color:var(--accent);font-weight:500;font-size:15px}
.doc,.wrap{max-width:760px;margin:0 auto;padding:20px 16px 56px}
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
.list{list-style:none;margin:0;padding:0}
.list li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 18px}
.list li+li{border-top:1px solid var(--sep);margin-left:18px;padding-left:0}
.list a{color:var(--ink);font-weight:500}
.list a:hover{opacity:.7}
.tag{font-size:12px;font-weight:500;color:var(--muted);background:var(--code);padding:3px 9px;border-radius:999px}
.empty{padding:18px;color:var(--muted)}
`;

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<link rel="icon" href="/img/icon-512.png">
<link rel="apple-touch-icon" href="/img/icon-512.png">
<style>${BASE_CSS}</style>
</head>
<body>${body}
</body>
</html>`;
}

// Halaman viewer untuk .md. Isi Markdown disisipkan sebagai JSON, lalu dirender di browser.
function viewerPage(base, file, md) {
  const data = JSON.stringify(md).replace(/</g, "\\u003c");
  return page(`${base} · lpnote`, `
<header class="bar"><a class="back" href="/">← lpnote</a><span class="title">${esc(base)}</span><a class="pill" href="./${esc(file)}" download>Unduh</a></header>
<main class="doc"><article class="panel" id="content"></article></main>
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js"></script>
<script type="application/json" id="md-data">${data}</script>
<script>
  const md = JSON.parse(document.getElementById("md-data").textContent);
  document.getElementById("content").innerHTML = DOMPurify.sanitize(marked.parse(md));
</script>`);
}

function listPage(items) {
  const rows = items
    .slice()
    .sort((a, b) => a.base.localeCompare(b.base))
    .map((i) => `<li><a href="/${esc(i.base)}">${esc(i.base)}</a><span class="tag">${i.ext.slice(1)}</span></li>`)
    .join("");
  return page("Semua file · lpnote", `
<header class="bar"><a class="back" href="/">← lpnote</a><span class="title">Semua file</span><span></span></header>
<main class="wrap"><section class="glass"><ul class="list">${rows || '<li class="empty">Belum ada file di folder files/.</li>'}</ul></section></main>`);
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
  if (!SLUG_RE.test(base)) {
    fail(`"${file}" harus huruf kecil, angka, dan tanda hubung. Contoh: go-tools.html`);
  }
  if (RESERVED.includes(base)) {
    fail(`"${file}" memakai nama yang dicadangkan. Ganti namanya.`);
  }
  if (seen.has(base)) {
    fail(`"${file}" bentrok dengan "${seen.get(base)}". Pakai salah satu nama saja.`);
  }
  seen.set(base, file);
  items.push({ file, base, ext, isIndex: base === "index" });
}

// 2. Bangun ulang dist/
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const it of items) {
  const src = path.join(SRC, it.file);
  const dir = it.isIndex ? OUT : path.join(OUT, it.base);
  fs.mkdirSync(dir, { recursive: true });

  if (it.ext === ".html") {
    fs.copyFileSync(src, path.join(dir, "index.html"));
  } else {
    const md = fs.readFileSync(src, "utf8");
    fs.writeFileSync(path.join(dir, "index.html"), viewerPage(it.base, it.file, md));
    fs.copyFileSync(src, path.join(dir, it.file));
  }
}

// 2b. Salin aset gambar dari img/ (di root repo) ke dist/img/
const IMG_SRC = path.join(__dirname, "img");
if (fs.existsSync(IMG_SRC)) {
  fs.cpSync(IMG_SRC, path.join(OUT, "img"), { recursive: true });
} else {
  console.warn("Folder img/ tidak ditemukan. Logo tidak akan tampil.");
}

// 3. Halaman daftar: di root jika tidak ada landing, selain itu di /semua
const hasIndex = items.some((i) => i.isIndex);
const others = items.filter((i) => !i.isIndex);
const listDir = hasIndex ? path.join(OUT, "semua") : OUT;
fs.mkdirSync(listDir, { recursive: true });
fs.writeFileSync(path.join(listDir, "index.html"), listPage(others));

// 4. Isi daftar otomatis di landing page (penanda <!-- LIST -->)
if (hasIndex) {
  const landing = path.join(OUT, "index.html");
  const rows = others
    .slice()
    .sort((a, b) => a.base.localeCompare(b.base))
    .map((i) => {
      const jenis = i.ext === ".md" ? "markdown" : "html";
      return `<li><a href="/${esc(i.base)}"><span class="path">/${esc(i.base)}</span><span class="desc">${jenis}</span></a></li>`;
    })
    .join("\n    ");
  const html = fs.readFileSync(landing, "utf8").replace("<!-- LIST -->", rows);
  fs.writeFileSync(landing, html);
}

console.log(`Selesai: ${items.length} file. Daftar ada di /${hasIndex ? "semua" : ""}`);
