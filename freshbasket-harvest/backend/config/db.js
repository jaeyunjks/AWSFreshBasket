const mysql = require('mysql2/promise');

let pool;

function getRequiredEnv(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return String(value).trim();
}

function getPool() {
  if (!pool) {
    const host = getRequiredEnv('DB_HOST');
    const user = getRequiredEnv('DB_USER');
    const database = getRequiredEnv('DB_NAME');
    const dbPortRaw = getRequiredEnv('DB_PORT');
    const dbPort = Number(dbPortRaw);

    if (!Number.isInteger(dbPort) || dbPort <= 0) {
      throw new Error('Invalid DB_PORT. It must be a positive integer.');
    }

    pool = mysql.createPool({
      host,
      user,
      password: process.env.DB_PASSWORD || '',
      database,
      port: dbPort,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      decimalNumbers: true
    });
  }

  return pool;
}

async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

module.exports = {
  getPool,
  query
};
