const { createServer } = require("node:http");

// Масив студентів в пам'яті
let STUDENTS = [
  { id: 1, name: "Ivan", grades: [5, 4, 5], course: 2 }
];

const PORT = 3000;
const HOSTNAME = "localhost";

// Сервер
const server = createServer((req, res) => {
  const method = req.method;
  const url = req.url;

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  // -------- GET /students --------
  if (method === "GET" && url.startsWith("/students")) {
    const u = new URL(req.url, `http://${req.headers.host}`);
    const course = u.searchParams.get("course");
    let result = [...STUDENTS];
    if (course) result = result.filter(s => s.course === parseInt(course));
    return res.end(JSON.stringify({ count: result.length, items: result }));
  }

  // -------- POST /students --------
  if (method === "POST" && url === "/students") {
    let body = "";
    req.on("data", chunk => body += chunk.toString());
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        if (!data.name || !Array.isArray(data.grades) || !data.course) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "name, grades, course required" }));
        }
        const newStudent = {
          id: STUDENTS.length ? STUDENTS[STUDENTS.length-1].id + 1 : 1,
          name: data.name,
          grades: data.grades,
          course: data.course
        };
        STUDENTS.push(newStudent);
        res.statusCode = 201;
        return res.end(JSON.stringify({ message: "Created", student: newStudent }));
      } catch {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
    return;
  }

  // -------- PATCH /students/{id} --------
  if (method === "PATCH" && url.startsWith("/students/")) {
    const id = parseInt(url.split("/")[2]);
    const student = STUDENTS.find(s => s.id === id);
    if (!student) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: "Not Found" }));
    }
    let body = "";
    req.on("data", chunk => body += chunk.toString());
    req.on("end", () => {
      try {
        const updates = JSON.parse(body);
        delete updates.id; // не змінюємо id
        Object.assign(student, updates);
        return res.end(JSON.stringify({ message: "Updated", student }));
      } catch {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
    return;
  }

  // -------- DELETE /students (через body) --------
  if (method === "DELETE" && url === "/students") {
    let body = "";
    req.on("data", chunk => body += chunk.toString());
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        if (!data.id) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "id is required in body" }));
        }
        const originalLength = STUDENTS.length;
        STUDENTS = STUDENTS.filter(s => s.id !== data.id);
        if (STUDENTS.length < originalLength) {
          return res.end(JSON.stringify({ message: "Deleted" }));
        } else {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: "Not Found" }));
        }
      } catch {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
    return;
  }

  // -------- 404 --------
  res.statusCode = 404;
  return res.end(JSON.stringify({ error: "Route not found" }));
});

// -------- Запуск сервера --------
server.listen(PORT, HOSTNAME, () => {
  console.log(`Server running at http://${HOSTNAME}:${PORT}/`);
});