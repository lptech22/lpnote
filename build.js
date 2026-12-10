// build.js: membangun folder dist/ dari files/ dan img/. Tanpa dependensi, cukup Node.js.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const SRC = path.join(__dirname, "files");
const IMG = path.join(__dirname, "img");
const OUT = path.join(__dirname, "dist");
// Nama bebas: huruf besar/kecil, angka, spasi, titik, tanda hubung, garis bawah. Tidak boleh / \ ? # % : * " < > | atau karakter kontrol.
const NAME_BAD = /[\\/?#%:*"<>|\x00-\x1f]/;
const nameOk = (base) => base.length > 0 && !base.startsWith(".") && !NAME_BAD.test(base);
// Path URL: setiap bagian di-encode, sehingga spasi dan karakter Unicode tetap aman
const urlPath = (...parts) => parts.map((p) => encodeURIComponent(p)).join("/");
const pathUrl = (rel, ...parts) => "/" + urlPath(...rel.split("/"), ...parts);
const ALLOWED = [".md", ".html"];
const ASSET_EXT = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp", ".css", ".js", ".json"];
const VERSION = "1.3";

const esc = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
// go-tools-termux -> Go Tools Termux
const toTitle = (slug) =>
  slug.split(/[-_\s]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

// Waktu commit terakhir yang menyentuh file (dari git). Jika git tidak ada, pakai waktu modifikasi.
function lastChange(file, full) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%ct", "--", "files/" + file], {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim();
    if (out) return Number(out) * 1000;
  } catch (e) {}
  return fs.statSync(full).mtimeMs;
}

function fail(msg) {
  console.error("ERROR: " + msg);
  process.exit(1);
}

const ICON_MOON_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ICON_SUN_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

const LIGHT_VARS = `--glass:rgba(255,255,255,.5);--glass-strong:rgba(255,255,255,.8);--stroke:rgba(255,255,255,.75);--ink:#111216;--muted:rgba(60,60,67,.62);--sep:rgba(60,60,67,.16);--accent:#007AFF;--code:rgba(120,120,128,.14);--shadow:0 10px 40px rgba(20,30,60,.10);color-scheme:light`;
const DARK_VARS = `--glass:rgba(44,44,50,.5);--glass-strong:rgba(58,58,64,.85);--stroke:rgba(255,255,255,.14);--ink:#F5F5F7;--muted:rgba(235,235,245,.6);--sep:rgba(84,84,88,.55);--accent:#0A84FF;--code:rgba(120,120,128,.24);--shadow:0 10px 40px rgba(0,0,0,.45);color-scheme:dark`;
const LIGHT_BG = `radial-gradient(60vmax 60vmax at 8% -10%,#BFD9FF 0%,transparent 70%),radial-gradient(50vmax 50vmax at 100% 25%,#FFD3EA 0%,transparent 70%),radial-gradient(60vmax 60vmax at 35% 110%,#FFE6BF 0%,transparent 70%),#EDF1F8`;
const DARK_BG = `radial-gradient(60vmax 60vmax at 8% -10%,#1E3A6E 0%,transparent 70%),radial-gradient(50vmax 50vmax at 100% 25%,#4A1F5C 0%,transparent 70%),radial-gradient(60vmax 60vmax at 35% 110%,#5C3A12 0%,transparent 70%),#0B0C12`;

// Tema: ikut sistem secara default, bisa dipaksa lewat data-theme="light" atau "dark".
const THEME = `
:root{${LIGHT_VARS}}
:root[data-theme=dark]{${DARK_VARS}}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${DARK_VARS}}}
body{margin:0;min-height:100vh;color:var(--ink);font:17px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;-webkit-font-smoothing:antialiased;background:${LIGHT_BG};background-attachment:fixed}
:root[data-theme=dark] body{background:${DARK_BG};background-attachment:fixed}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) body{background:${DARK_BG};background-attachment:fixed}}
*{box-sizing:border-box}
a{color:var(--accent);text-decoration:none}
.glass{background:var(--glass);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);border-radius:26px;box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.45);overflow:hidden}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.glass{background:var(--glass-strong)}}
@media (prefers-reduced-transparency:reduce){.glass{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--glass-strong)}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
.toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 56px);z-index:30;transform:translate(-50%,12px) scale(.96);opacity:0;pointer-events:none;padding:11px 20px;border-radius:999px;background:var(--glass-strong);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);box-shadow:var(--shadow);font-size:15px;font-weight:500;white-space:nowrap;transition:opacity .3s ease,transform .45s cubic-bezier(.2,.9,.3,1.25)}
.toast.show{opacity:1;transform:translate(-50%,0) scale(1)}
`;

const VIEWER_CSS = THEME + `
.bar{position:sticky;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:10;display:flex;align-items:center;gap:10px;width:min(1100px,calc(100% - 32px));margin:calc(env(safe-area-inset-top,0px) + 8px) auto 0;padding:4px 5px;border-radius:999px;background:var(--glass-strong);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);box-shadow:var(--shadow)}
.back-btn,.icon-btn{flex-shrink:0;display:grid;place-items:center;width:clamp(30px,4vw,38px);height:clamp(30px,4vw,38px);padding:0;border-radius:50%;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--ink);box-shadow:var(--shadow);cursor:pointer}
.actions{display:flex;align-items:center;gap:8px}
.icon-btn[aria-pressed=true]{color:var(--accent);border-color:var(--accent)}
.back-btn:active{transform:scale(.92)}
.back-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.bar .title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(14px,2vw,17px);font-weight:600;letter-spacing:-.01em;color:var(--ink)}
.pill{display:inline-block;padding:8px 16px;border-radius:999px;background:var(--glass-strong);border:1px solid var(--stroke);color:var(--accent);font-weight:500;font-size:15px}
.doc{width:min(1100px,calc(100% - 32px));margin:0 auto;padding:20px 0 56px}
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
.icon-btn:active,.back-btn:active{transform:scale(.92)}
.icon-btn:focus-visible,.back-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
body.wide{height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden}
body.wide .doc{flex:1;min-height:0;width:100%;max-width:none;overflow:auto;padding:16px;touch-action:pan-x pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
body.wide .panel{min-width:1000px}
.icon-btn.disabled{opacity:.35;cursor:default}
.icon-btn.disabled:active{transform:none}
.panel,.panel *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
.codebox{position:relative;margin:0 0 1em}
.codebox pre{margin:0}
.copy{position:absolute;top:8px;right:8px;padding:4px 11px;border-radius:999px;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--accent);font:500 12px/1.4 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;cursor:pointer}
.copy:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
`;

const LANDING_CSS = THEME + `
.topbar{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:50%;transform:translateX(-50%);z-index:20;display:flex;align-items:center;gap:8px;width:min(1200px,calc(100% - 32px));padding:8px 8px 8px 8px;border-radius:999px}
.logo{display:block;width:clamp(32px,4.5vw,42px);height:clamp(32px,4.5vw,42px);border-radius:10px;flex-shrink:0}
.brand{display:flex;flex-direction:column;min-width:0;flex:1 1 auto;line-height:1.25}
.brand-name{font-size:clamp(15px,2vw,18px);font-weight:600;letter-spacing:-.01em}
.brand-sub{font-size:clamp(11px,1.5vw,13px);color:var(--muted)}
.theme{flex-shrink:0;margin-left:auto;display:grid;place-items:center;width:clamp(34px,4.5vw,42px);height:clamp(34px,4.5vw,42px);padding:0;border-radius:50%;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--ink);cursor:pointer;transition:transform .2s cubic-bezier(.2,.9,.3,1.3)}
.theme:active{transform:scale(.92)}
.theme:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.wrap{width:min(1200px,calc(100% - 32px));margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 88px) 0 120px}
.search-row{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.search{flex:1;min-width:0;height:48px;padding:0 18px;border-radius:999px;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--ink);font:inherit;font-size:16px;box-shadow:var(--shadow);-webkit-appearance:none;appearance:none;outline:none}
.search::placeholder{color:var(--muted)}
.search:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sort{flex-shrink:0;display:grid;place-items:center;width:52px;height:52px;padding:0;border-radius:50%;border:1px solid var(--stroke);background:var(--glass-strong);color:var(--accent);box-shadow:var(--shadow);cursor:pointer;transition:transform .2s cubic-bezier(.2,.9,.3,1.3)}
.sort:active{transform:scale(.92)}
.sort.bump{animation:bump .35s cubic-bezier(.2,.9,.3,1.3)}
.sort:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@keyframes bump{0%{transform:scale(.85)}60%{transform:scale(1.08)}100%{transform:scale(1)}}
.meta{margin:0 6px 12px;font-size:13px;color:var(--muted)}
.list{list-style:none;margin:0;padding:0}
.list li+li{border-top:1px solid var(--sep)}
.list a{display:flex;align-items:center;gap:12px;padding:14px 18px 14px 12px;color:var(--ink);transition:background-color .2s}
.list a:hover{background:rgba(255,255,255,.12)}
.list a:active{opacity:.7}
.list a:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.num{flex-shrink:0;width:18px;text-align:right;font-size:14px;font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums}
.info{display:flex;flex-direction:column;min-width:0;flex:1}
.name{font-size:17px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.slug{font-size:13px;color:var(--muted)}
.tag{flex-shrink:0;font-size:12px;font-weight:500;color:var(--muted);background:var(--code);padding:3px 9px;border-radius:999px}
.empty{padding:18px;color:var(--muted)}
.ico{flex-shrink:0;width:40px;height:40px;border-radius:9px;display:grid;place-items:center;overflow:hidden;color:#fff;font-size:10px;font-weight:700;letter-spacing:.02em}
.ico b{font-weight:700}
.ico.folder{background:none;color:var(--accent)}
.ico.folder svg{width:40px;height:40px;display:block}
.ico.thumb{background:var(--code)}
.ico.thumb img{width:40px;height:40px;object-fit:cover;display:block}
.chev{flex-shrink:0;color:var(--muted);font-size:22px;line-height:1;margin-left:4px}
.foot{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 12px);text-align:center;font-size:12px;color:var(--muted)}
@media (min-width:860px){
.listwrap{background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;overflow:visible}
.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.list li{background:var(--glass);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid var(--stroke);border-radius:22px;box-shadow:var(--shadow);overflow:hidden}
.list li+li{border-top:1px solid var(--stroke)}
.list .empty{grid-column:1/-1;background:none;border:0;box-shadow:none}
}
@media (min-width:1200px){.list{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

// Script halaman utama: pencarian, urutan, nomor, toast, dan tombol tema.
const LANDING_JS = `
const DATA = JSON.parse(document.getElementById("data").textContent);
const folderKey = decodeURIComponent(location.search.replace(/^\\?/, "")).split("&")[0];
const inFolder = folderKey && Object.prototype.hasOwnProperty.call(DATA.folders, folderKey) ? DATA.folders[folderKey] : null;
const ITEMS = inFolder ? inFolder.items : DATA.items;
const MODES = [
  { label: "A–Z", name: "A ke Z", toast: "Urutan: A ke Z" },
  { label: "Z–A", name: "Z ke A", toast: "Urutan: Z ke A" },
  { label: "Baru", name: "terbaru dulu", toast: "Urutan: terbaru dulu" },
  { label: "Lama", name: "terlama dulu", toast: "Urutan: terlama dulu" },
  { label: "Tipe", name: "per tipe file", toast: "Urutan: per tipe file" },
  { label: "Besar", name: "terbesar dulu", toast: "Urutan: file terbesar dulu" }
];
const ICON_MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ICON_SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

const root = document.documentElement;
const input = document.getElementById("q");
const btn = document.getElementById("sort");
const list = document.getElementById("list");
const meta = document.getElementById("meta");
const toastEl = document.getElementById("toast");
const themeBtn = document.getElementById("theme");
const brandName = document.querySelector(".brand-name");
const brandSub = document.querySelector(".brand-sub");
if (inFolder) {
  document.title = inFolder.title + " · LP Note";
  brandName.textContent = inFolder.title;
  brandSub.textContent = "Folder · " + folderKey;
}
let mode = 0;
let timer = null;

function esc(s) {
  return s.replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function fmt(n) {
  if (n < 1024) return n + " B";
  if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
  return (n / 1048576).toFixed(1) + " MB";
}

function sortItems(arr) {
  const copy = arr.slice();
  const byTitle = function (a, b) { return a.title.localeCompare(b.title, "id"); };
  if (mode === 0) copy.sort(byTitle);
  if (mode === 1) copy.sort(function (a, b) { return b.title.localeCompare(a.title, "id"); });
  if (mode === 2) copy.sort(function (a, b) { return b.updated - a.updated || byTitle(a, b); });
  if (mode === 3) copy.sort(function (a, b) { return a.updated - b.updated || byTitle(a, b); });
  if (mode === 4) copy.sort(function (a, b) { return a.type.localeCompare(b.type) || byTitle(a, b); });
  if (mode === 5) copy.sort(function (a, b) { return b.size - a.size || byTitle(a, b); });
  return copy;
}

const TYPE_COLORS = { html: "#FF9F0A", md: "#0A84FF", css: "#AF52DE", js: "#FFD60A", json: "#8E8E93", txt: "#8E8E93", pdf: "#FF3B30" };
const IMG_TYPES = ["png", "jpg", "jpeg", "gif", "webp", "svg", "ico"];
const FOLDER_SVG = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M2 8a4 4 0 0 1 4-4h12l5 5h19a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="currentColor"/></svg>';

function iconHtml(i) {
  if (i.kind === "folder") return '<span class="ico folder">' + FOLDER_SVG + "</span>";
  if (IMG_TYPES.indexOf(i.type) !== -1) return '<span class="ico thumb"><img src="' + esc(i.href) + '" alt="" loading="lazy" decoding="async"></span>';
  const color = TYPE_COLORS[i.type] || "#8E8E93";
  return '<span class="ico" style="background:' + color + '"><b>' + esc(i.type.toUpperCase().slice(0, 4)) + "</b></span>";
}

function render() {
  const term = input.value.trim().toLowerCase();
  const sorted = sortItems(ITEMS).filter(function (i) {
    return !term || i.title.toLowerCase().indexOf(term) !== -1 || i.slug.toLowerCase().indexOf(term) !== -1;
  });
  // Folder selalu di atas, lalu file. Urutan di dalam tiap kelompok mengikuti pilihan Urut.
  const rows = sorted.filter(function (i) { return i.kind === "folder"; })
    .concat(sorted.filter(function (i) { return i.kind !== "folder"; }));
  meta.textContent = rows.length + " file · Urut: " + MODES[mode].name;
  if (rows.length === 0) {
    let msg = "Belum ada file di folder files/.";
    if (ITEMS.length) msg = "Tidak ada yang cocok.";
    else if (inFolder) msg = "Belum ada file di folder ini.";
    list.innerHTML = '<li class="empty">' + msg + "</li>";
    return;
  }
  list.innerHTML = rows.map(function (i) {
    const sub = i.kind === "folder" ? i.count + " item" : "/" + i.slug + " · " + fmt(i.size);
    return '<li><a href="' + esc(i.href) + '">' + iconHtml(i) +
      '<span class="info"><span class="name">' + esc(i.title) + '</span>' +
      '<span class="slug">' + esc(sub) + "</span></span>" +
      (i.kind === "folder" ? '<span class="chev" aria-hidden="true">›</span>' : "") +
      "</a></li>";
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
  btn.classList.remove("bump");
  void btn.offsetWidth;
  btn.classList.add("bump");
  render();
  toast(MODES[mode].toast);
});

function isDark() {
  const t = root.getAttribute("data-theme");
  if (t) return t === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function paintTheme() {
  themeBtn.innerHTML = isDark() ? ICON_SUN : ICON_MOON;
  themeBtn.setAttribute("aria-label", isDark() ? "Ganti ke mode terang" : "Ganti ke mode gelap");
}

themeBtn.addEventListener("click", function () {
  const next = isDark() ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("lpnote-theme", next); } catch (e) {}
  paintTheme();
});

input.addEventListener("input", render);
function applyStoredTheme() {
  try {
    const t = localStorage.getItem("lpnote-theme");
    if (t) { root.setAttribute("data-theme", t); paintTheme(); }
  } catch (e) {}
}
window.addEventListener("pageshow", applyStoredTheme);
window.addEventListener("storage", function (e) { if (e.key === "lpnote-theme") applyStoredTheme(); });
paintTheme();
render();
`;

// Dijalankan di <head> agar tema tersimpan langsung terpakai tanpa kedip.
const THEME_BOOT = `<script>try{var t=localStorage.getItem("lpnote-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>`;

function page(title, css, body, head = "") {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<link rel="icon" href="/img/icon-512.png">
<link rel="apple-touch-icon" href="/img/icon-512.png">
${head}
<style>${css}</style>
</head>
<body>${body}
</body>
</html>`;
}

// Alamat lama dengan .html dialihkan ke alamat tanpa .html (contoh: /radio-fm.html -> /radio-fm)
function redirectPage(target) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
<link rel="canonical" href="${esc(target)}">
<title>Mengalihkan…</title>
</head>
<body>
<script>location.replace(${json(target)} + location.search + location.hash);</script>
</body>
</html>`;
}

// Halaman viewer untuk .md. Isi Markdown disisipkan sebagai JSON, lalu dirender di browser.
function viewerPage(base, file, md) {
  const name = toTitle(base);
  return page(`${name} · LP Note`, VIEWER_CSS, `
<header class="bar">
<a class="back-btn" href="/" aria-label="Kembali ke LP Note"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
<span class="title">${esc(name)}</span>
<div class="actions">
<button id="theme" class="icon-btn" type="button" aria-label="Ganti tema"></button>
<button id="wide" class="icon-btn" type="button" aria-label="Tampilan desktop" aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></button>
<a class="icon-btn" href="./${esc(encodeURIComponent(file))}" download aria-label="Unduh file"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg></a>
</div>
</header>
<main class="doc"><article class="panel" id="content"></article></main>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js"></script>
<script type="application/json" id="md-data">${json(md)}</script>
<script>
  const md = JSON.parse(document.getElementById("md-data").textContent);
  document.getElementById("content").innerHTML = DOMPurify.sanitize(marked.parse(md));
  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error("copy"));
    });
  }
  document.querySelectorAll("#content pre").forEach(function (pre) {
    const box = document.createElement("div");
    box.className = "codebox";
    pre.parentNode.insertBefore(box, pre);
    box.appendChild(pre);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "copy";
    b.textContent = "Salin";
    b.addEventListener("click", function () {
      copyText(pre.textContent).then(function () {
        showToast("Kode tersalin");
      }, function () {
        showToast("Gagal menyalin");
      });
    });
    box.appendChild(b);
  });
  const root = document.documentElement;
  const ICON_MOON = ${json(ICON_MOON_SVG)};
  const ICON_SUN = ${json(ICON_SUN_SVG)};
  const themeBtn = document.getElementById("theme");
  function isDark() {
    const t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function paintTheme() {
    themeBtn.innerHTML = isDark() ? ICON_SUN : ICON_MOON;
    themeBtn.setAttribute("aria-label", isDark() ? "Ganti ke mode terang" : "Ganti ke mode gelap");
  }
  themeBtn.addEventListener("click", function () {
    const next = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("lpnote-theme", next); } catch (e) {}
    paintTheme();
  });
  paintTheme();
  function applyStoredTheme() {
    try {
      const t = localStorage.getItem("lpnote-theme");
      if (t) { root.setAttribute("data-theme", t); paintTheme(); }
    } catch (e) {}
  }
  window.addEventListener("pageshow", applyStoredTheme);
  window.addEventListener("storage", function (e) { if (e.key === "lpnote-theme") applyStoredTheme(); });
  const wideBtn = document.getElementById("wide");
  const panelEl = document.getElementById("content");
  const docEl = document.querySelector(".doc");
  let scale = 1;
  let pinch = null;
  // Skala agar seluruh card pas dengan lebar layar
  function fitScale() {
    const saved = panelEl.style.zoom;
    panelEl.style.zoom = "";
    const base = panelEl.offsetWidth || 1000;
    panelEl.style.zoom = saved;
    const avail = docEl.clientWidth - 32;
    return Math.min(1, Math.max(0.2, avail / base));
  }
  function touchDist(t) {
    return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  }
  const bigScreen = window.matchMedia("(min-width:768px)");
  function syncWideButton() {
    if (bigScreen.matches) {
      document.body.classList.remove("wide");
      scale = 1;
      panelEl.style.zoom = "";
      wideBtn.classList.add("disabled");
      wideBtn.setAttribute("aria-disabled", "true");
      wideBtn.setAttribute("aria-pressed", "false");
    } else {
      wideBtn.classList.remove("disabled");
      wideBtn.removeAttribute("aria-disabled");
    }
  }
  bigScreen.addEventListener("change", syncWideButton);
  window.addEventListener("resize", function () {
    if (!document.body.classList.contains("wide")) return;
    scale = Math.max(fitScale(), Math.min(scale, 3));
    panelEl.style.zoom = String(scale);
  });
  syncWideButton();
  wideBtn.addEventListener("click", function () {
    if (bigScreen.matches) {
      showToast("Tidak tersedia di layar ini");
      return;
    }
    const on = document.body.classList.toggle("wide");
    wideBtn.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) {
      scale = fitScale();
      panelEl.style.zoom = String(scale);
    } else {
      scale = 1;
      panelEl.style.zoom = "";
    }
  });
  docEl.addEventListener("touchstart", function (e) {
    if (!document.body.classList.contains("wide") || e.touches.length !== 2) return;
    pinch = { d: touchDist(e.touches), s: scale, min: fitScale() };
  }, { passive: true });
  docEl.addEventListener("touchmove", function (e) {
    if (!document.body.classList.contains("wide") || e.touches.length !== 2 || !pinch) return;
    e.preventDefault();
    scale = Math.min(3, Math.max(pinch.min, pinch.s * touchDist(e.touches) / pinch.d));
    panelEl.style.zoom = String(scale);
  }, { passive: false });
  docEl.addEventListener("touchend", function (e) {
    if (e.touches.length < 2) pinch = null;
  }, { passive: true });
</script>`, THEME_BOOT);
}

function landingPage(rootItems, folders) {
  return page("LP Note", LANDING_CSS, `
<header class="topbar glass">
  <img class="logo" src="/img/icon-512.png" alt="" width="36" height="36">
  <div class="brand">
    <span class="brand-name">LP Note</span>
    <span class="brand-sub">Catatan &amp; Alat Kecil</span>
  </div>
  <button id="theme" class="theme" type="button" aria-label="Ganti tema"></button>
</header>
<main class="wrap">
  <div class="search-row">
    <input id="q" class="search" type="search" placeholder="Cari file" aria-label="Cari file" autocomplete="off">
    <button id="sort" class="sort" type="button" aria-label="Ubah urutan"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg></button>
  </div>
  <p id="meta" class="meta"></p>
  <section class="glass listwrap">
    <ul class="list" id="list"></ul>
  </section>
</main>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<footer class="foot">Powered by LP Tech · v${VERSION}</footer>
<script type="application/json" id="data">${json({ items: rootItems, folders })}</script>
<script>${LANDING_JS}</script>`, THEME_BOOT);
}

// 1. Kumpulkan dan periksa file serta folder (rekursif, seperti file manager)
const items = [];   // file tunggal di root files/
const roots = [];   // folder di root files/
const seen = new Map();

function claim(base, label) {
  const key = base.toLowerCase();
  if (seen.has(key)) fail(`"${label}" bentrok dengan "${seen.get(key)}" (nama tidak peka huruf besar/kecil). Pakai salah satu nama saja.`);
  seen.set(key, label);
}

// Baca satu folder. Folder boleh tanpa index; subfolder dibaca juga.
function walkDir(full, rel, name, depth) {
  const node = { rel, name, full, depth, title: depth === 0 ? toTitle(name) : name, index: null, pages: [], dirs: [], assets: [] };
  const names = new Map();
  const claimIn = (label) => {
    const key = label.toLowerCase();
    if (names.has(key)) fail(`"${rel}/${label}" bentrok dengan "${names.get(key)}" di folder yang sama (nama tidak peka huruf besar/kecil).`);
    names.set(key, label);
  };
  for (const f of fs.readdirSync(full).filter((x) => !x.startsWith(".")).sort()) {
    const ffull = path.join(full, f);
    const st = fs.statSync(ffull);
    const frel = rel + "/" + f;
    if (st.isDirectory()) {
      if (!nameOk(f)) fail(`Folder "${frel}" mengandung karakter yang tidak diizinkan (/ \\ ? # % : * " < > |).`);
      claimIn(f);
      node.dirs.push(walkDir(ffull, frel, f, depth + 1));
      continue;
    }
    const ext = path.extname(f).toLowerCase();
    const base = path.basename(f, path.extname(f));
    if (ALLOWED.includes(ext)) {
      if (base === "index") {
        if (node.index) fail(`Folder "${rel}" punya dua index. Pilih index.html atau index.md saja.`);
        node.index = { file: f, ext, full: ffull, size: st.size, updated: lastChange(frel, ffull) };
        continue;
      }
      if (!nameOk(base)) fail(`"${frel}" mengandung karakter yang tidak diizinkan (/ \\ ? # % : * " < > |).`);
      claimIn(base);
      node.pages.push({ file: f, base, ext, full: ffull, size: st.size, updated: lastChange(frel, ffull) });
      continue;
    }
    if (ASSET_EXT.includes(ext)) {
      node.assets.push({ file: f, ext, full: ffull, size: st.size, updated: st.mtimeMs });
      continue;
    }
    console.warn("Dilewati (tipe tidak diizinkan): " + frel);
  }
  return node;
}

// Isi daftar untuk satu folder: Index, subfolder, halaman, lalu aset
function listingOf(node) {
  const out = [];
  if (node.index) out.push({ kind: "file", title: "Index", slug: "index", href: pathUrl(node.rel), type: node.index.ext.slice(1), size: node.index.size, updated: node.index.updated });
  for (const d of node.dirs) out.push({ kind: "folder", title: d.title, slug: d.name, href: "/?" + encodeURIComponent(d.rel), type: "folder", size: 0, count: listingOf(d).length, updated: 0 });
  for (const p of node.pages) out.push({ kind: "file", title: toTitle(p.base), slug: p.base, href: pathUrl(node.rel, p.base), type: p.ext.slice(1), size: p.size, updated: p.updated });
  for (const a of node.assets) out.push({ kind: "file", title: a.file, slug: a.file, href: pathUrl(node.rel, a.file), type: a.ext.slice(1), size: a.size, updated: a.updated });
  return out;
}

// Tulis halaman untuk satu file (index atau halaman): .html disalin, .md dirender lewat viewer
function emitFile(f, outDir, title) {
  fs.mkdirSync(outDir, { recursive: true });
  if (f.ext === ".html") {
    fs.copyFileSync(f.full, path.join(outDir, "index.html"));
  } else {
    fs.writeFileSync(path.join(outDir, "index.html"), viewerPage(title, f.file, fs.readFileSync(f.full, "utf8")));
    fs.copyFileSync(f.full, path.join(outDir, f.file));
  }
}

// Bangun satu folder: index, halaman, aset, lalu subfolder secara rekursif
function emitNode(node) {
  const dir = path.join(OUT, node.rel);
  fs.mkdirSync(dir, { recursive: true });
  if (node.index) emitFile(node.index, dir, node.name);
  for (const p of node.pages) {
    emitFile(p, path.join(dir, p.base), p.base);
    if (p.ext === ".html") fs.writeFileSync(path.join(dir, p.base + ".html"), redirectPage(pathUrl(node.rel, p.base)));
  }
  for (const a of node.assets) fs.copyFileSync(a.full, path.join(dir, a.file));
  for (const d of node.dirs) emitNode(d);
}

for (const file of fs.readdirSync(SRC).sort()) {
  if (file.startsWith(".")) continue;
  const full = path.join(SRC, file);
  if (fs.statSync(full).isDirectory()) {
    if (!nameOk(file)) fail(`Folder "${file}" mengandung karakter yang tidak diizinkan (/ \\ ? # % : * " < > |).`);
    claim(file, file + "/");
    roots.push(walkDir(full, file, file, 0));
    continue;
  }
  if (!fs.statSync(full).isFile()) continue;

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
  if (!nameOk(base)) {
    fail(`"${file}" mengandung karakter yang tidak diizinkan (/ \\ ? # % : * " < > |).`);
  }
  claim(base, file);
  items.push({ kind: "file", file, base, ext, size: fs.statSync(full).size, updated: lastChange(file, full) });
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
    fs.writeFileSync(path.join(OUT, it.base + ".html"), redirectPage("/" + urlPath(it.base)));
  } else {
    fs.writeFileSync(path.join(dir, "index.html"), viewerPage(it.base, it.file, fs.readFileSync(src, "utf8")));
    fs.copyFileSync(src, path.join(dir, it.file));
  }
}

for (const r of roots) emitNode(r);

// 3. Salin logo dan aset dari img/ (logo LP Note di root)
if (fs.existsSync(IMG)) {
  fs.cpSync(IMG, path.join(OUT, "img"), { recursive: true });
} else {
  console.warn("Folder img/ tidak ditemukan. Logo tidak akan tampil.");
}

// 3b. Service worker harus berada di root situs
if (fs.existsSync(path.join(__dirname, "sw.js"))) {
  fs.copyFileSync(path.join(__dirname, "sw.js"), path.join(OUT, "sw.js"));
}

// 4. Halaman utama: file tunggal dan folder. Isi setiap folder (termasuk subfolder) dikirim sebagai data
const folders = {};
function collect(node) {
  folders[node.rel] = { title: node.title, items: listingOf(node) };
  node.dirs.forEach(collect);
}
roots.forEach(collect);

const rootItems = [
  ...items.map((it) => ({ kind: "file", title: toTitle(it.base), slug: it.base, href: "/" + urlPath(it.base), type: it.ext.slice(1), size: it.size, updated: it.updated })),
  ...roots.map((r) => {
    const list = listingOf(r);
    return { kind: "folder", title: r.title, slug: r.name, href: "/?" + encodeURIComponent(r.rel), type: "folder", size: 0, count: list.length, updated: 0 };
  }),
];

fs.writeFileSync(path.join(OUT, "index.html"), landingPage(rootItems, folders));

console.log(`Selesai: ${items.length} file dan ${roots.length} folder. Halaman utama dibuat di /`);
