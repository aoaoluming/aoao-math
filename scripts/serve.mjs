import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = process.cwd(),
  port = Number(process.env.PORT || 4173),
  host = process.env.AOAO_PREVIEW_HOST || "0.0.0.0";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".json": "application/json; charset=utf-8",
};
http
  .createServer((req, res) => {
    let file;
    try {
      file = path.resolve(
        root,
        "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      );
    } catch {
      res.writeHead(400);
      return res.end();
    }
    if (file !== root && !file.startsWith(root + path.sep)) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory())
      file = path.join(file, "index.html");
    fs.readFile(file, (e, b) => {
      if (e) {
        res.writeHead(404);
        res.end("Not found");
      } else {
        res.writeHead(200, {
          "Content-Type":
            mime[path.extname(file)] || "application/octet-stream",
          "Cache-Control": "no-cache",
        });
        res.end(b);
      }
    });
  })
  .listen(port, host, () =>
    console.log(`Aoao Math: http://localhost:${port}`),
  );
