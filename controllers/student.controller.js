// було (CJS):
// const studentService = require('#services/student.service');
// const { validateBody, validateParams, validateQuery } = require('#schemas/student.schema');
// module.exports = { getAll, getById, create, update, patch };

// стало (ESM):
import * as studentService from '#services/student.service';
import { validateBody, validateParams, validateQuery } from '#schemas/student.schema';

const getAll = (req, res) => {
  const valid = validateQuery({ ...req.query });
  if (!valid) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Invalid query parameters' }));
    return;
  }
  const students = studentService.getAll();
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(students));
};

const getById = (req, res, id) => {
  const valid = validateParams({ id: String(id) });
  if (!valid) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Invalid params' }));
    return;
  }
  const student = studentService.getById(id);
  if (!student) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Student not found' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(student));
};

const create = (req, res, body) => {
  const valid = validateBody(body);
  if (!valid) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Invalid data' }));
    return;
  }
  const student = studentService.create(body);
  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(student));
};

const update = (req, res, id, body) => {
  const student = studentService.update(id, body);
  if (!student) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Student not found' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(student));
};

const patch = (req, res, id, body) => {
  const student = studentService.patch(id, body);
  if (!student) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Student not found' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(student));
};

export { getAll, getById, create, update, patch };