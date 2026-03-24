const http = require("http");
const url = require("url");
const config = require("./config");

let students = [
  {
    id: 1,
    name: "Ivan",
    grades: [5, 4, 5],
    course: 2
  }
];

function logRequest(req, statusCode) {

  const level = statusCode >= 400 ? "ERROR" : "INFO";
  const userAgent = req.headers["user-agent"] || "Unknown";
  const ip = req.socket.remoteAddress;

  const log = `[${level}] ${req.method} ${req.url} | Status: ${statusCode} | Agent: ${userAgent} | IP: ${ip}`;

  if (config.NODE_ENV === "development") {
    console.log(log);
  } else {
    if (statusCode >= 400) {
      console.log(log);
    }
  }
}

const server = http.createServer((req, res) => {

  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;

  // HEALTH CHECK
  if (req.method === "GET" && path === "/health") {

    const data = {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage()
    };

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));

    logRequest(req, 200);
    return;
  }

  // GET students
  if (req.method === "GET" && path === "/students") {
    return;
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(students));

    logRequest(req, 200);
    
  }

  // POST student
  if (req.method === "POST" && path === "/students") {

    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {

      try {

        const newStudent = JSON.parse(body);

        if (!newStudent.name || !newStudent.grades || !newStudent.course) {

          res.writeHead(400);
          res.end(JSON.stringify({ error: "Invalid data" }));

          logRequest(req, 400);
          return;
        }

        newStudent.id = students.length + 1;

        students.push(newStudent);

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newStudent));

        logRequest(req, 201);

      } catch {

        res.writeHead(400);
        res.end(JSON.stringify({ error: "Invalid JSON" }));

        logRequest(req, 400);
      }

    });

    return;
  }

  // PUT update student
  if (req.method === "PUT" && path.startsWith("/students/")) {

    const id = parseInt(path.split("/")[2]);

    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {

      const index = students.findIndex(s => s.id === id);

      if (index === -1) {

        res.writeHead(404);
        res.end(JSON.stringify({ error: "Student not found" }));

        logRequest(req, 404);
        return;
      }

      const updatedStudent = JSON.parse(body);

      students[index] = { id, ...updatedStudent };

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(students[index]));

      logRequest(req, 200);

    });

    return;
  }

  // PATCH update student
  if (req.method === "PATCH" && path.startsWith("/students/")) {

    const id = parseInt(path.split("/")[2]);

    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {

      const student = students.find(s => s.id === id);

      if (!student) {

        res.writeHead(404);
        res.end(JSON.stringify({ error: "Student not found" }));

        logRequest(req, 404);
        return;
      }

      const updates = JSON.parse(body);

      Object.assign(student, updates);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(student));

      logRequest(req, 200);

    });

    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Route not found" }));

  logRequest(req, 404);

});

function gracefulShutdown(signal) {

  console.log(`Received ${signal}. Shutting down...`);

  server.close(err => {

    if (err) {

      console.error("Error during shutdown");
      process.exit(1);

    }

    console.log("Server closed");
    process.exit(0);

  });

  setTimeout(() => {

    console.error("Force shutdown");

    process.exit(1);

  }, 10000);

}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

process.on("uncaughtException", err => {

  console.error("Uncaught Exception:", err);

  gracefulShutdown("uncaughtException");

});

process.on("unhandledRejection", err => {

  console.error("Unhandled Rejection:", err);

  gracefulShutdown("unhandledRejection");

});

server.listen(config.PORT, config.HOSTNAME, () => {

  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);

});

new Promise ((resolve, reject) => {
  reject (new Error("помилка"));
})