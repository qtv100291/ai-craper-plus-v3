import Article from '../models/Article.js';
import { crawlDevTo } from '../crawlers/devto.js';
import { crawlFreeCodeCamp } from '../crawlers/freecodecamp.js';

export async function runAllCrawlers() {
  console.log('[CrawlerService] Starting all crawlers...');
  const results = { succeeded: [], failed: [] };

  const crawlers = [
    { name: 'devto', fn: crawlDevTo },
    { name: 'freecodecamp', fn: crawlFreeCodeCamp },
  ];

  for (const { name, fn } of crawlers) {
    try {
      const articles = await fn();

      if (articles.length === 0) {
        console.log(`[CrawlerService] ${name}: no articles found`);
        results.succeeded.push({ source: name, upserted: 0, modified: 0 });
        continue;
      }

      // Bulk upsert in batches to avoid buffering timeout
      const BATCH_SIZE = 50;
      let totalUpserted = 0;
      let totalModified = 0;

      for (let i = 0; i < articles.length; i += BATCH_SIZE) {
        const batch = articles.slice(i, i + BATCH_SIZE);
        const ops = batch.map((a) => ({
          updateOne: {
            filter: { source: a.source, sourceId: a.sourceId },
            update: { $set: a },
            upsert: true,
          },
        }));

        const result = await Article.bulkWrite(ops, { ordered: false });
        totalUpserted += result.upsertedCount;
        totalModified += result.modifiedCount;
      }

      results.succeeded.push({
        source: name,
        upserted: totalUpserted,
        modified: totalModified,
      });

      console.log(
        `[CrawlerService] ${name}: upserted ${totalUpserted}, modified ${totalModified}`
      );
    } catch (error) {
      console.error(`[CrawlerService] ${name} failed:`, error.message);
      results.failed.push({ source: name, error: error.message });
    }
  }

  console.log('[CrawlerService] Crawl completed:', JSON.stringify(results));
  return results;
}
