import { Hono } from 'hono';
import Article from '../models/Article.js';

const router = new Hono();

// GET /api/articles — Get articles, optionally filtered by date and/or source
router.get('/', async (c) => {
  const { date, source, page = '1', limit = '50' } = c.req.query();
  const query = {};

  // Date filter: convert to start/end of day range
  if (date) {
    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    query.date = { $gte: start, $lt: end };
  }

  if (source) {
    query.source = source;
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [articles, total] = await Promise.all([
    Article.find(query).sort({ date: -1 }).skip(skip).limit(limitNum).lean(),
    Article.countDocuments(query),
  ]);

  return c.json({ data: articles, total, page: pageNum, limit: limitNum });
});

// GET /api/articles/latest-date — Get the most recent date with articles
router.get('/latest-date', async (c) => {
  const article = await Article.findOne().sort({ date: -1 }).select('date').lean();
  return c.json({ date: article?.date || null });
});

// GET /api/articles/available-dates — Get all distinct dates that have articles
router.get('/available-dates', async (c) => {
  const dates = await Article.distinct('date');
  // Sort descending, return as ISO strings
  const sorted = dates.sort((a, b) => b - a);
  return c.json({ dates: sorted });
});

export default router;
