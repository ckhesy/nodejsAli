const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'mysql2.sqlpub.com',
  port: 3307,
  user: 'user_test_1',
  password: 'JZu3LpDkYvGSSVQj',
  database: 'lxy_test_sql',
  connectionLimit: 10,
  waitForConnections: true,
  charset: 'utf8mb4'
});

module.exports = { pool };


