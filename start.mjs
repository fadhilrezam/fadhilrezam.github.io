/**
 * Server statis mini tanpa dependency.
 * Jalankan:  node start.mjs
 * Lalu buka:  http://localhost:8000
 * Ganti port dengan:  node start.mjs 3000
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PORT = Number(process.argv[2]) || 8000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".json": "application/json",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { ...SECURITY_HEADERS, Allow: "GET, HEAD" }).end("Method Not Allowed");
    return;
  }

  let rawPath;
  try {
    rawPath = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch {
    res.writeHead(400, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" }).end("Bad Request");
    return;
  }

  const cleanRel = rawPath.replace(/^[/\\]+/, "");
  const target = resolve(ROOT, rawPath.endsWith("/") ? `${cleanRel}index.html` : cleanRel);
  const rel = relative(ROOT, target);

  // Prevent directory traversal outside ROOT and block hidden dotfiles like .git
  if (rel.startsWith("..") || isAbsolute(rel) || rel.split(/[/\\]/).some((seg) => seg.startsWith("."))) {
    res.writeHead(403, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" }).end("Forbidden");
    return;
  }

  try {
    const data = await readFile(target);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": MIME[extname(target).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch {
    try {
      const notFoundHtml = await readFile(resolve(ROOT, "404.html"));
      res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/html; charset=utf-8" });
      res.end(req.method === "HEAD" ? undefined : notFoundHtml);
    } catch {
      res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/html; charset=utf-8" });
      res.end(`<h1>404</h1><p>File tidak ditemukan: <code>${escapeHtml(rawPath)}</code></p><p><a href="/">Kembali</a></p>`);
    }
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`\n  Portfolio berjalan di  ->  http://127.0.0.1:${PORT}`);
  console.log("  Tekan Ctrl+C untuk menghentikan.\n");
});
