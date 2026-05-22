const mysql = require('mysql2');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'freshbasket_harvest',
  port: process.env.DB_PORT || 3306
};

// Placeholder only for this milestone. Do not connect yet.
function getDbConfig() {
  return dbConfig;
}

module.exports = {
  mysql,
  getDbConfig
};
