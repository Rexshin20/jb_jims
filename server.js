// ============================================================================
// SJIM — Server lokal (tanpa dependensi / tanpa npm install)
// Jalankan:  node server.js   ->  http://localhost:8080
//   - Situs publik : http://localhost:8080/
//   - Admin panel  : http://127.0.0.1:5500/admin  (aplikasi Laravel di folder
//                    D:\dokumen nafis\admin_jb_sjim, jalankan `php artisan serve`)
// ============================================================================
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || "127.0.0.1";
const DATA_FILE = path.join(ROOT, "js", "data.js");
const MAX_BODY = 40 * 1024 * 1024; // 40 MB

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
};

const DATA_HEADER = `/* ============================================================
   SJIM — Data toko (diedit lewat Admin Panel / admin.html)
   File ini di-generate ulang otomatis saat admin menekan Simpan.
   - config.waNumber / japostWaNumber / csNumber : nomor WhatsApp (62xxx)
   - products[].sold true = tampil stempel SOLD & tombol terkunci
   - rentals / japosts : array kosong = tampil empty state
   ============================================================ */
`;

const IMG_EXT = [".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".avif"];

function send(res, status, body, headers) {
  const h = Object.assign({ "Cache-Control": "no-store" }, headers || {});
  res.writeHead(status, h);
  res.end(body);
}
function sendJson(res, status, obj) {
  send(res, status, JSON.stringify(obj), { "Content-Type": "application/json; charset=utf-8" });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("Payload terlalu besar (maks 40 MB)."), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function parseDataFile(code) {
  const w = {};
  // File data.js buatan sendiri: window.SJIM_DATA = {...};
  new Function("window", code)(w);
  if (!w.SJIM_DATA || typeof w.SJIM_DATA !== "object") throw new Error("Format js/data.js tidak dikenali.");
  return w.SJIM_DATA;
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // request non-browser (curl / script)
  const host = req.headers.host || "";
  return origin === "http://" + host || origin === "https://" + host;
}

async function handleApi(req, res, pathname) {
  const method = req.method || "GET";

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, app: "sjim-admin", mode: "server", time: Date.now() });
  }

  // Semua API lain wajib header khusus + origin yang sama (cegah CSRF dari situs lain).
  if (req.headers["x-sjim-admin"] !== "1") {
    return sendJson(res, 403, { ok: false, error: "Header X-Sjim-Admin tidak ada. Buka admin lewat http://localhost:" + PORT + "/admin.html" });
  }
  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { ok: false, error: "Origin tidak diizinkan." });
  }

  if (pathname === "/api/data" && method === "GET") {
    try {
      const code = await fs.promises.readFile(DATA_FILE, "utf8");
      return sendJson(res, 200, { ok: true, data: parseDataFile(code) });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: "Gagal membaca js/data.js: " + err.message });
    }
  }

  if (pathname === "/api/data" && method === "POST") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || "{}");
      const data = body && body.data;
      if (!data || typeof data !== "object" || !data.config || !Array.isArray(data.products)) {
        return sendJson(res, 400, { ok: false, error: "Data tidak valid (harus punya config & products)." });
      }
      const code = DATA_HEADER + "window.SJIM_DATA = " + JSON.stringify(data, null, 2) + ";\n";
      // Pastikan hasil bisa dibaca ulang sebelum ditulis.
      parseDataFile(code);
      const tmp = DATA_FILE + ".tmp";
      await fs.promises.writeFile(tmp, code, "utf8");
      await fs.promises.rename(tmp, DATA_FILE);
      return sendJson(res, 200, { ok: true, savedAt: Date.now(), bytes: Buffer.byteLength(code) });
    } catch (err) {
      return sendJson(res, err.status || 500, { ok: false, error: "Gagal menyimpan data: " + err.message });
    }
  }

  if (pathname === "/api/upload" && method === "POST") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || "{}");
      const files = Array.isArray(body.files) ? body.files : [];
      if (!files.length) return sendJson(res, 400, { ok: false, error: "Tidak ada file yang dikirim." });
      const written = [];
      for (const f of files) {
        const rel = String(f.path || "").replace(/\\/g, "/");
        const ext = path.extname(rel).toLowerCase();
        if (!/^assets\/img\/[a-zA-Z0-9_\-./]+$/.test(rel) || rel.includes("..") || !IMG_EXT.includes(ext)) {
          return sendJson(res, 400, { ok: false, error: "Path gambar tidak diizinkan: " + rel });
        }
        const abs = path.join(ROOT, rel);
        if (!abs.startsWith(path.join(ROOT, "assets", "img"))) {
          return sendJson(res, 400, { ok: false, error: "Path di luar assets/img: " + rel });
        }
        const b64 = String(f.base64 || "").replace(/^data:[^;]+;base64,/, "");
        const buf = Buffer.from(b64, "base64");
        if (!buf.length) return sendJson(res, 400, { ok: false, error: "File kosong: " + rel });
        await fs.promises.mkdir(path.dirname(abs), { recursive: true });
        await fs.promises.writeFile(abs, buf);
        written.push(rel);
      }
      return sendJson(res, 200, { ok: true, written });
    } catch (err) {
      return sendJson(res, err.status || 500, { ok: false, error: "Gagal upload gambar: " + err.message });
    }
  }

  return sendJson(res, 404, { ok: false, error: "Endpoint API tidak ditemukan." });
}

const server = http.createServer(async (req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch (e) {
    return send(res, 400, "Bad Request");
  }

  if (urlPath.startsWith("/api/")) {
    try {
      await handleApi(req, res, urlPath);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  // Cegah akses ke file tersembunyi (git, vscode) dan file data sensitif.
  if (/(^|\/)\./.test(urlPath) || urlPath.endsWith("server.js") || urlPath.endsWith("package.json")) {
    return send(res, 403, "Forbidden");
  }

  // Alias lama: /admin_jb_sjim/* dialihkan ke Admin Panel Laravel.
  if (urlPath === "/admin_jb_sjim" || urlPath.startsWith("/admin_jb_sjim/")) {
    res.writeHead(302, { Location: process.env.ADMIN_URL || "http://127.0.0.1:5500/admin" });
    res.end();
    return;
  }
  const filePath = path.join(ROOT, urlPath === "/" ? "/index.html" : urlPath);
  if (!filePath.startsWith(ROOT)) return send(res, 403, "Forbidden");

  fs.readFile(filePath, (err, data) => {
    if (err) {
      send(res, 404, "404 Not Found: " + urlPath, { "Content-Type": "text/plain; charset=utf-8" });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    send(res, 200, data, { "Content-Type": MIME[ext] || "application/octet-stream" });
  });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error("Port " + PORT + " sudah dipakai. Tutup proses lain atau jalankan: $env:PORT=8081; node server.js");
  } else {
    console.error(err);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log("Sjim server jalan di http://localhost:" + PORT);
  console.log("  Situs publik : http://localhost:" + PORT + "/");
  console.log("  Admin panel  : http://127.0.0.1:5500/admin (Laravel)");
});
