const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'library_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection((err, conn) => {
    if(err) {
        console.error('Error connecting to MySQL: ', err.message);
        console.error('Did you forget to start MySQL or run schema.sql?');
    } else {
        console.log('Connected to MySQL successfully.');
        conn.release();
    }
});

module.exports = pool.promise();
