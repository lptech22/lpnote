// dev-server.js: membangun lalu menyajikan dist/ di localhost, dan memuat ulang otomatis saat file berubah.
// Jalankan: node dev-server.js  lalu buka http://localhost:3000
// Port lain: PORT=8080 node dev-server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = __dirname;
const DIST = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "localhost";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// Skrip kecil yang disisipkan ke setiap halaman HTML untuk muat ulang otomatis.
const RELOAD_SCRIPT =
  '<script>(function(){var es=new EventSource("/__reload");es.onmessage=function(){location.reload()};})();</script>';

const clients = new Set();

function build() {
  const start = Date.now();
  try {
    const out = execFileSync(process.execPath, [path.join(ROOT, "build.js")], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    process.stdout.write(out);
    console.log(`  selesai dalam ${Date.now() - start} ms`);
    return true;
  } catch (err) {
    console.error("Build gagal:\n" + (err.stderr || err.stdout || err.message));
    return false;
  }
}

function notifyClients() {
  for (const res of clients) res.write("data: reload\n\n");
}

// Mengubah URL menjadi path file di dist/. "/note" -> dist/note/index.html
function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const full = path.normalize(path.join(DIST, p));
  if (full !== DIST && !full.startsWith(DIST + path.sep)) return null;
  if (fs.existsSync(full) && fs.statSync(full).isDirectory()) return path.join(full, "index.html");
  if (!path.extname(full)) return path.join(full, "index.html");
  return full;
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";

  if (url.split("?")[0] === "/__reload") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write("\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  let file = null;
  try {
    file = resolveFile(url);
  } catch (e) {
    file = null;
  }

  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end('<meta charset="utf-8"><h1>404</h1><p>Halaman tidak ditemukan.</p>');
    return;
  }

  const ext = path.extname(file).toLowerCase();
  let body = fs.readFileSync(file);
  if (ext === ".html") {
    body = Buffer.from(body.toString("utf8").replace("</body>", RELOAD_SCRIPT + "</body>"));
  }
  res.writeHead(200, {
    "Content-Type": TYPES[ext] || "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  res.end(body);
});

// Pantau files/, img/, dan build.js. Perubahan dikumpulkan sebentar lalu dibangun sekali.
let timer = null;
function scheduleBuild(what) {
  clearTimeout(timer);
  timer = setTimeout(function () {
    console.log(`\nBerubah: ${what}. Membangun ulang...`);
    if (build()) notifyClients();
  }, 150);
}

function watchDir(dir) {
  if (!fs.existsSync(dir)) return;
  try {
    fs.watch(dir, function (event, name) {
      if (name && !name.startsWith(".")) scheduleBuild(name);
    });
  } catch (e) {
    console.warn("Tidak bisa memantau " + dir + ": " + e.message);
  }
}

watchDir(path.join(ROOT, "files"));
watchDir(path.join(ROOT, "img"));
try {
  fs.watch(ROOT, function (event, name) {
    if (name === "build.js") scheduleBuild(name);
  });
} catch (e) {
  console.warn("Tidak bisa memantau build.js: " + e.message);
}

console.log("Membangun awal...");
build();

server.listen(PORT, HOST, function () {
  console.log(`\nLP Note dev: http://${HOST}:${PORT}`);
  console.log("Berhenti dengan Ctrl+C.");
});
