const fs = require("fs");

const env = fs.readFileSync(".env", "utf8").split("\n");

env.forEach(line => {
  const [key, value] = line.split("=");

  if (key && value) {
    process.env[key.trim()] = value.trim();
  }
});

if (!process.env.HOSTNAME || !process.env.PORT) {
  throw new Error("Missing environment variables");
}

module.exports = {
  HOSTNAME: process.env.HOSTNAME,
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV || "development"
};