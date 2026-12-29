import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream";
createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.url === "/students" && req.method === "GET") {
    pipeline(
      createReadStream(new URL("./students.json", import.meta.url)),
      res,
      (err) => {
        if (err) console.error(err.message);
      },
    );
  } else {
    res.writeHead(404);
    res.end(Buffer.from(JSON.stringify({ error: "Use GET /students" })));
  }
}).listen(3000, "127.0.0.1", () =>
  console.log("http://127.0.0.1:3000/students"),
);
