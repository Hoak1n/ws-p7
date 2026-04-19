const fs = require("node:fs/promises");
const http = require("http");

const port = process.argv[2];

const server = http.createServer(async function (req, res) {
  const fullUrl = new URL(req.url, `http://localhost:${port}`);

  if (req.method === "GET" && fullUrl.pathname === "/sequential") {
    const startTime = Date.now();

    try {
      const fileA = await fs.readFile("a.txt", "utf8");
      const fileB = await fs.readFile("b.txt", "utf8");
      const fileC = await fs.readFile("c.txt", "utf8");

      const combinedText = fileA + fileB + fileC;

      const endTime = Date.now();
      const duration = endTime - startTime;

      const responseData = {
        combined: combinedText,
        elapsedMs: duration,
      };

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(responseData));
    } catch (error) {
      res.writeHead(500);
      res.end("Error reading files");
    }
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server.listen(port);
