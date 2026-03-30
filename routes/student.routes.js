// було (CJS):
// const studentController = require('#controllers/student.controller');
// module.exports = { studentRoutes };

// стало (ESM):
import * as studentController from '#controllers/student.controller';

const studentRoutes = (req, res, path) => {
  if (req.method === 'GET' && path === '/students') {
    studentController.getAll(req, res);
    return true;
  }

  if (req.method === 'GET' && path.startsWith('/students/')) {
    const id = parseInt(path.split('/')[2]);
    studentController.getById(req, res, id);
    return true;
  }

  if (req.method === 'POST' && path === '/students') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        studentController.create(req, res, parsed);
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return true;
  }

  if (req.method === 'PUT' && path.startsWith('/students/')) {
    const id = parseInt(path.split('/')[2]);
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const parsed = JSON.parse(body);
      studentController.update(req, res, id, parsed);
    });
    return true;
  }

  if (req.method === 'PATCH' && path.startsWith('/students/')) {
    const id = parseInt(path.split('/')[2]);
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const parsed = JSON.parse(body);
      studentController.patch(req, res, id, parsed);
    });
    return true;
  }

  return false;
};

export { studentRoutes };