const mysql = require('mysql2/promise');

// Setup database connection pool
// Note: In a real-world scenario, you would use environment variables (e.g., process.env.DB_PASSWORD)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Hai++++@1',
  database: process.env.DB_NAME || 'library_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
