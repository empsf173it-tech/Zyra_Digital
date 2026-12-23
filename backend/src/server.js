/**
 * ZYRA Backend Server Entry Point
 * Run `npm install && npm run dev` after installing Node.js and configuring `.env`.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getDbMode } = require('./config/db');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '5mb' }));

app.use('/api', apiRoutes);

app.get('/', (_req, res) => {
  res.json({
    name: 'ZYRA API',
    status: 'running',
    dbMode: getDbMode(),
    docs: 'See database/DATABASE_SCHEMA.md for the 13 database tables.',
  });
});

app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: 'Internal server error', details: process.env.NODE_ENV === 'development' ? err.message : undefined });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`ZYRA API listening on http://localhost:${PORT} (DB mode: ${getDbMode()})`);
    });
  })
  .catch((err) => {
    console.error('[DB Connection Failed]', err.message);
    process.exit(1);
  });
