import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const streamCache = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function handleStreamApi(reqUrl, res) {
  const qs = new URL(reqUrl, "http://127.0.0.1").searchParams;
  const id = qs.get("id") || "";
  const headers = { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" };
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) {
    res.writeHead(400, headers);
    return res.end(JSON.stringify({ error: "Invalid video id" }));
  }
  const hit = streamCache.get(id);
  if (hit && Date.now() - hit.ts < 900_000) {
    res.writeHead(200, headers);
    return res.end(JSON.stringify({ url: hit.url, audioUrl: hit.audioUrl, cached: true }));
  }
  const fmt = "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best";
  execFile("yt-dlp", ["--no-warnings", "-f", fmt, "-g", "--no-playlist", `https://www.youtube.com/watch?v=${id}`], { timeout: 12000 }, (err, stdout) => {
    const lines = (stdout || "").trim().split(/\r?\n/).filter((l) => l.startsWith("http"));
    if (err || lines.length === 0) {
      res.writeHead(502, headers);
      return res.end(JSON.stringify({ error: "Stream unavailable" }));
    }
    const payload = { url: lines[0], audioUrl: lines[1] || null };
    streamCache.set(id, { ...payload, ts: Date.now() });
    res.writeHead(200, headers);
    res.end(JSON.stringify(payload));
  });
}

const server = http.createServer((req, res) => {
  const reqPath = (req.url || "/").split("?")[0];
  if (reqPath === "/api/stream") return handleStreamApi(req.url, res);
  const rel = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
  const filePath = path.resolve(__dirname, rel);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (!path.extname(rel)) {
        return fs.readFile(path.resolve(__dirname, "index.html"), (e2, html) => {
          if (e2) { res.writeHead(404); res.end("Not Found"); return; }
          res.writeHead(200, { "Content-Type": MIME[".html"] });
          res.end(html);
        });
      }
      res.writeHead(404);
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`History Vault running at http://127.0.0.1:${PORT}`);
});
