import cron from 'node-cron';
import { runAllCrawlers } from '../services/crawlerService.js';

export function scheduleCronJobs() {
  // Run at 9:00 AM every day
  cron.schedule('0 9 * * *', async () => {
    console.log('[Cron] Starting daily crawl at 09:00...');
    try {
      const results = await runAllCrawlers();
      console.log('[Cron] Crawl completed:', JSON.stringify(results));
    } catch (error) {
      console.error('[Cron] Crawl failed:', error);
    }
  });

  console.log('Scheduled daily crawl at 09:00');
}
