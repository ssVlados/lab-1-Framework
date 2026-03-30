const http = require('http');
const url = require('url');
const config = require('./config');

// було:
// const { logRequest } = require('./utils/logger');
// const { studentRoutes } = require('./routes/student.routes');

// стало:
const { logRequest } = require('#utils/logger');
const { studentRoutes } = require('#routes/student.routes');

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;

  if (req.method === 'GET' && path === '/health') {
    const data = {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
    logRequest(req, 200);
    return;
  }

  const handled = studentRoutes(req, res, path);

  if (!handled) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Route not found' }));
    logRequest(req, 404);
  }
});

function gracefulShutdown(signal) {
  console.log(`Received ${signal}. Shutting down...`);
  server.close((err) => {
    if (err) {
      console.error('Error during shutdown');
      process.exit(1);
    }
    console.log('Server closed');
    process.exit(0);
  });
  setTimeout(() => {
    console.error('Force shutdown');
    process.exit(1);
  }, 10000);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  gracefulShutdown('uncaughtException');
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  gracefulShutdown('unhandledRejection');
});

server.listen(config.PORT, config.HOSTNAME, () => {
  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);
});
