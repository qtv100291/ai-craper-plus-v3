import { fetchJSON, delay } from './base.js';

export async function crawlDevTo() {
  const articles = [];
  let page = 1;
  let hasMore = true;

  while (hasMore && page <= 5) {
    console.log(`[dev.to] Crawling page ${page}...`);

    let data;
    try {
      data = await fetchJSON(
        `https://dev.to/api/articles?tag=javascript&tag=react&per_page=50&page=${page}`
      );
    } catch (error) {
      console.error(`[dev.to] Failed to fetch page ${page}:`, error.message);
      break;
    }

    if (!Array.isArray(data) || data.length === 0) {
      hasMore = false;
      break;
    }

    for (const item of data) {
      articles.push({
        sourceId: String(item.id),
        title: item.title || 'Untitled',
        author: item.user?.name || 'Unknown',
        date: new Date(item.published_at),
        summary: item.description || '',
        url: item.url || `https://dev.to${item.path}`,
        source: 'devto',
      });
    }

    console.log(`[dev.to] Page ${page}: found ${data.length} articles`);
    page++;
    await delay(1000);
  }

  console.log(`[dev.to] Total collected: ${articles.length} articles`);
  return articles;
}
