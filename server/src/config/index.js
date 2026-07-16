export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-craper-plus-v3',
  crawler: {
    delayMs: parseInt(process.env.CRAWLER_DELAY_MS || '1000', 10),
    maxRetries: parseInt(process.env.CRAWLER_MAX_RETRIES || '3', 10),
    timeoutMs: parseInt(process.env.CRAWLER_TIMEOUT_MS || '15000', 10),
  },
};
