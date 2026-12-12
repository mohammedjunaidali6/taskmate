import 'dotenv/config';
import app from './src/app.js';
import { env } from './src/config/env.js';
import { pool } from './src/config/database.js';

const startServer = async () => {
  await pool.query('SELECT 1');

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`TaskMate API listening on port ${env.port}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down gracefully.`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });

    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch(async (error) => {
  console.error('Failed to start TaskMate API:', error.message);
  await pool.end();
  process.exit(1);
});
