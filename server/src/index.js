import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from './config/database.js';
import { scheduleCronJobs } from './jobs/scheduler.js';
import articlesRouter from './routes/articles.js';

// Load .env from project root (not server/)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger());

// Health check
app.get('/api/health', (c) => c.json({ status: 'ok' }));

// Routes
app.route('/api/articles', articlesRouter);

// 404
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// Error handler
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

// Start server
const PORT = process.env.PORT || 3001;
serve({ fetch: app.fetch, port: PORT }, async (info) => {
  console.log(`Server running on http://localhost:${info.port}`);
  await connectDatabase();
  scheduleCronJobs();
});
