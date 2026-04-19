const fs = require("node:fs/promises");
const http = require("http");

const port = process.argv[2];

const server = http.createServer(async function (req, res) {
  const fullUrl = new URL(req.url, `http://localhost:${port}`);

  if (req.method === "POST" && fullUrl.pathname === "/error-handling") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", async () => {
      try {
        const filenames = JSON.parse(body);

        if (!Array.isArray(filenames)) {
          res.writeHead(400);
          return res.end("Payload must be an array");
        }

        const result = await Promise.allSettled(
          filenames.map((name) => fs.readFile(name, "utf-8"))
        );

        const successes = [];
        const failures = [];

        result.forEach((result, index) => {
          if (result.status === "fulfilled") {
            successes.push(result.value);
          } else {
            failures.push(filenames[index]);
          }
        });

        const responseData = {
          successes,
          failures,
          total: filenames.length,
        };

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(responseData));
      } catch (error) {
        res.writeHead(400);
        res.end("Invalid JSON");
      }
    });
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server.listen(port);
