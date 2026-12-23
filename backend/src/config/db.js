/**
 * Database Connection Adapter — ZYRA Backend
 * Supports: "mock" (default before DB credentials are given), "mysql", "postgres"
 */
require('dotenv').config();

const DB_CLIENT = (process.env.DB_CLIENT || 'mock').toLowerCase();

let pool = null;

async function connectDB() {
  if (DB_CLIENT === 'mock') {
    console.log('[DB] Running in MOCK mode (no credentials required yet).');
    return null;
  }

  if (DB_CLIENT === 'mysql') {
    const mysql = require('mysql2/promise');
    pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      database: process.env.DB_NAME || 'zyra_ads',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    const conn = await pool.getConnection();
    conn.release();
    console.log('[DB] Connected to MySQL database:', process.env.DB_NAME);
    return pool;
  }

  if (DB_CLIENT === 'postgres' || DB_CLIENT === 'postgresql') {
    const { Pool } = require('pg');
    pool = new Pool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'zyra_ads',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      max: 10,
    });
    await pool.query('SELECT 1');
    console.log('[DB] Connected to PostgreSQL database:', process.env.DB_NAME);
    return pool;
  }

  throw new Error(`Unsupported DB_CLIENT "${DB_CLIENT}". Use "mock", "mysql", or "postgres".`);
}

function getPool() {
  return pool;
}

function getDbMode() {
  return DB_CLIENT;
}

module.exports = { connectDB, getPool, getDbMode };
