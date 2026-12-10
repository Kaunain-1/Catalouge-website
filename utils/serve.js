// Zero-dependency static server so the demo runs without `npm install`:
//   npm start   ->  http://localhost:5174
// For production builds use `npm run build` + `npm run preview` (Vite).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const port = process.env.PORT || 5174;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/favicon.ico") { res.writeHead(204); return res.end(); }
    if (path === "/") path = "/index.html";
    if (path === "/sitemap.xml" || path === "/robots.txt") path = "/public" + path;
    const file = normalize(join(root, path));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end("Forbidden"); }
    const data = await readFile(file);
    res.writeHead(200, {
      "Content-Type": mime[extname(file)] || "application/octet-stream",
      "Cache-Control": path.endsWith(".html") ? "no-cache" : "public, max-age=3600"
    });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end("<h1>404 — Not found</h1>");
  }
}).listen(port, () => console.log(`Sample Catalogue running at http://localhost:${port}`));
