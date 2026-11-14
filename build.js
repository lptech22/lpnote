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
:root{--bg:#FAFAF8;--ink:#161616;--muted:#77776F;--line:#E6E6E1;--code:#F0F0EC;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#111211;--ink:#ECECE7;--muted:#8C8D85;--line:#262826;--code:#1A1C1A;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Instrument Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--ink);text-underline-offset:3px}
.bar{display:flex;justify-content:space-between;align-items:center;gap:12px;max-width:720px;margin:0 auto;padding:18px 24px;font:14px "IBM Plex Mono",monospace;border-bottom:1px solid var(--line)}
.bar a{text-decoration:none}
.bar a:hover{text-decoration:underline}
.bar .dl{color:var(--muted)}
.doc,.wrap{max-width:720px;margin:0 auto;padding:40px 24px 80px;overflow-wrap:break-word}
.doc h1{font-size:2rem;font-weight:600;letter-spacing:-.025em;line-height:1.15;margin:0 0 .6em}
.doc h2{font-size:1.4rem;font-weight:600;letter-spacing:-.015em;margin:2em 0 .5em}
.doc h3{font-size:1.1rem;font-weight:600;margin:1.6em 0 .4em}
.doc p,.doc ul,.doc ol,.doc blockquote,.doc table,.doc pre{margin:0 0 1.1em}
.doc a{text-decoration:underline;text-underline-offset:3px}
.doc blockquote{margin-left:0;padding-left:16px;border-left:2px solid var(--ink);color:var(--muted)}
.doc code{font:.86em "IBM Plex Mono",monospace;background:var(--code);padding:.1em .35em;border-radius:4px}
.doc pre{background:var(--code);padding:16px 18px;border-radius:8px;overflow-x:auto}
.doc pre code{background:none;padding:0;font-size:13px}
.doc table{display:block;overflow-x:auto;border-collapse:collapse}
.doc th,.doc td{border-bottom:1px solid var(--line);padding:8px 12px;text-align:left}
.doc th{font-weight:600}
.doc img{max-width:100%;height:auto}
.doc hr{border:0;border-top:1px solid var(--line);margin:2.2em 0}
.list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.list li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--line)}
.list a{text-decoration:none}
.list a:hover{text-decoration:underline}
.tag{font:12px "IBM Plex Mono",monospace;color:var(--muted)}
`;

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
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
<header class="bar"><a href="/">← lpnote</a><a class="dl" href="./${esc(file)}" download>Unduh .md</a></header>
<main class="doc" id="content"></main>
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
<header class="bar"><a href="/">← lpnote</a><span>semua file</span></header>
<main class="wrap"><ul class="list">${rows || "<li>Belum ada file di folder files/.</li>"}</ul></main>`);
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
