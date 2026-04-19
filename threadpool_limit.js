const fs = require("node:fs/promises");
const http = require("http");
const crypto = require("node:crypto");

const port = process.argv[2];

function runHashTask() {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2("secret", "salt", 100000, 64, "sha512", (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const fullUrl = new URL(req.url, `http://localhost:${port}`);

  if (req.method === "GET" && fullUrl.pathname === "/threadpool-limit") {
    const startTime = Date.now();
    const tasksCount = 8;

    try {
      const tasksArray = Array.from({ length: tasksCount }, () => runHashTask());

      await Promise.all(tasksArray);

      const duration = Date.now() - startTime;
      const responseData = {
        tasks: tasksCount,
        durationMs: duration,
      };
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(responseData));
    } catch (error) {
      res.writeHead(500);
      res.end("Internal Server Error");
    }
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server.listen(port);
