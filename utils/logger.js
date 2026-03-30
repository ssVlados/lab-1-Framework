const config = require('../config');

const logRequest = (req, statusCode) => {
  const level = statusCode >= 400 ? 'ERROR' : 'INFO';
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const ip = req.socket.remoteAddress;

  const log = `[${level}] ${req.method} ${req.url} | Status: ${statusCode} | Agent: ${userAgent} | IP: ${ip}`;

  if (config.NODE_ENV === 'development') {
    console.log(log);
  } else {
    if (statusCode >= 400) {
      console.log(log);
    }
  }
};

module.exports = { logRequest };
