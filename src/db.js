import mysql from 'mysql2/promise';
import 'dotenv/config';

// Connection config, in priority order:
// 1. MYSQL_URL (Railway's full MySQL connection string)
// 2. Railway MySQL service variables (MYSQLHOST / MYSQLPORT / ...)
// 3. Local/generic DB_* variables
function buildConfig() {
  if (process.env.MYSQL_URL) {
    const url = new URL(process.env.MYSQL_URL);
    return {
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, '') || 'railway',
    };
  }

  return {
    host: process.env.MYSQLHOST || process.env.DB_HOST || 'localhost',
    port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
    user: process.env.MYSQLUSER || process.env.DB_USER || 'root',
    password: process.env.MYSQLPASSWORD ?? process.env.DB_PASSWORD ?? '',
    database: process.env.MYSQLDATABASE || process.env.DB_NAME || 'koreexpense',
  };
}

export const pool = mysql.createPool({
  ...buildConfig(),
  waitForConnections: true,
  connectionLimit: 10,
});

// tiny helper so routes can just use `db(sql, params)`
export async function db(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}
