import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync, createReadStream } from "node:fs";
import { createServer, request } from "node:http";
import { resolve, join } from "node:path";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const mode = process.argv[2] || "demo",
  cloud = mode === "cloud",
  windows = process.platform === "win32";
const java = process.env.JAVA_HOME
  ? join(process.env.JAVA_HOME, "bin", windows ? "java.exe" : "java")
  : "java";
const services = cloud
  ? [
      "eureka-server",
      "student-service",
      "course-service",
      "marks-service",
      "api-gateway",
    ]
  : ["monolith"];
const children = new Map();
const jar = (name) => "backend/" + name + "/target/" + name + "-1.0.jar";
const ports = {
  "eureka-server": 8761,
  "student-service": 8081,
  "course-service": 8082,
  "marks-service": 8083,
  "api-gateway": 8090,
  monolith: 8080,
};
async function available(port) {
  return new Promise((resolve) => {
    const test = createServer();
    test.once("error", () => resolve(false));
    test.listen(port, "127.0.0.1", () => test.close(() => resolve(true)));
  });
}
const offset = (
  await Promise.all(services.map((n) => available(ports[n])))
).includes(false)
  ? 10000
  : 0;
for (const name of services) {
  if (!(await available(ports[name] + offset)))
    throw Error("Port occupied: " + (ports[name] + offset));
  console.log(name, ports[name] + offset);
}
const port = (cloud ? 8090 : 8080) + offset;
const databases = {
  "student-service": "registrydb",
  "course-service": "coursedb",
  "marks-service": "marksdb",
  monolith: "studentdb",
};
function command(cmd, cwd = ".") {
  const result = spawnSync(cmd, { cwd, shell: true, stdio: "inherit" });
  if (result.status !== 0) throw Error("Command failed: " + cmd);
}
function start(name) {
  const env = {
    ...process.env,
    SERVER_PORT: String(ports[name] + offset),
    DISCOVERY: "http://127.0.0.1:" + (8761 + offset) + "/eureka/",
    BROKER: "127.0.0.1:19092",
    SERVER_ADDRESS: "127.0.0.1",
    EUREKA_INSTANCE_IP_ADDRESS: "127.0.0.1",
    SPRING_APPLICATION_JSON: JSON.stringify({
      "eureka.instance.ip-address": "127.0.0.1",
    }),
  };
  if (databases[name] && mode !== "demo") {
    Object.assign(env, {
      DB_URL:
        "jdbc:mysql://127.0.0.1:13306/" +
        databases[name] +
        "?allowPublicKeyRetrieval=true&useSSL=false&serverTimezone=UTC",
      DB_USER: "iris",
      DB_PASS: process.env.DB_PASS || "IrisLab123",
    });
  }
  const child = spawn(
    java,
    [
      "-Xmx384m",
      "-jar",
      mode === "demo" && existsSync("preview/iris.jar")
        ? "preview/iris.jar"
        : jar(name),
    ],
    { env, stdio: ["ignore", "inherit", "inherit"], windowsHide: true },
  );
  children.set(name, child);
  child.on("error", (e) => {
    console.error(e.message);
    stop(1);
  });
  child.on("exit", () => {
    if (children.get(name) === child) {
      console.error(name + " stopped unexpectedly");
      stop(1);
    }
  });
}
function stop(status = 0) {
  for (const child of children.values()) child.kill();
  process.exit(status);
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
process.on("uncaughtException", (e) => {
  console.error(e.message);
  stop(1);
});
if (!["cloud", "demo", "mysql"].includes(mode))
  throw Error("Use demo, cloud or mysql");
if (mode !== "demo")
  command("docker compose up -d --wait " + (cloud ? "" : "mysql"));
if (
  !(mode === "demo" && existsSync("preview/iris.jar")) &&
  services.some((name) => !existsSync(jar(name)))
)
  command("mvn -B -ntp package", "backend");
const site = resolve("preview/site");
if (!existsSync(join(site, "index.html")))
  throw Error("Build the preview first. See README.");
services.forEach(start);
if (!cloud) process.stdin.on("data", chunk => {
  if (chunk.toString().trim()==="quit") stop()
})
if (cloud) {
  console.log(
    "Type down or up and press Enter to stop or restart Course Service.",
  );
  process.stdin.on("data", (chunk) => {
    const cmd = chunk.toString().trim(),
      service = "course-service",
      child = children.get(service);
    if (cmd === "quit") stop();
    if (cmd === "down" && child) {
      children.delete(service);
      child.kill();
    }
    if (cmd === "up" && !child) start(service);
  });
}
const types = {
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  html: "text/html",
};
createServer((req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path.startsWith("/api/")) {
    const upstream = request(
      {
        host: "127.0.0.1",
        port,
        path: cloud ? req.url : req.url.slice(4),
        method: req.method,
        headers: req.headers,
      },
      (response) => {
        res.writeHead(response.statusCode, response.headers);
        response.pipe(res);
      },
    );
    upstream.on("error", () => {
      res.writeHead(503, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({ message: "API is starting. Try again shortly." }),
      );
    });
    req.pipe(upstream);
    return;
  }
  const file = join(
    site,
    /^\/(assets\/[\w.-]+|campus\.svg)$/.test(path) ? path : "index.html",
  );
  if (!existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "Content-Type",
    types[file.split(".").pop()] || "application/octet-stream",
  );
  createReadStream(file).pipe(res);
}).listen(5173, "127.0.0.1");
for (let i = 0; i < 240; i++) {
  try {
    const response = await fetch("http://127.0.0.1:5173/api/students");
    if (response.status === 401) {
      console.log(
        "\nIris is ready at http://127.0.0.1:5173  Â·  Press Ctrl+C to stop.\n",
      );
      break;
    }
  } catch {}
  await new Promise((r) => setTimeout(r, 1000));
}
