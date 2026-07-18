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

// Load .env from project root (not server/) — only in local dev
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath });
// On Render/production, env vars are set in dashboard → dotenv silently no-ops if file missing

const app = new Hono();

// Middleware
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim())
  : ['http://localhost:5173'];
app.use(
  '*',
  cors({
    origin: (origin) => {
      if (!origin || ALLOWED_ORIGINS.includes('*')) return '*';
      if (ALLOWED_ORIGINS.includes(origin)) return origin;
      // In dev, allow localhost origins
      if (origin.startsWith('http://localhost')) return origin;
      return ALLOWED_ORIGINS[0];
    },
    credentials: true,
  })
);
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
