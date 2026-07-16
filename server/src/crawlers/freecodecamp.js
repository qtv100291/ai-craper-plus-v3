import * as cheerio from 'cheerio';
import { fetchHTML, delay } from './base.js';

export async function crawlFreeCodeCamp() {
  const articles = [];
  const tags = ['javascript', 'react'];

  for (const tag of tags) {
    console.log(`[freeCodeCamp] Crawling tag: ${tag}...`);

    let html;
    try {
      html = await fetchHTML(`https://www.freecodecamp.org/news/tag/${tag}/`);
    } catch (error) {
      console.error(`[freeCodeCamp] Failed to fetch tag "${tag}":`, error.message);
      continue;
    }

    const $ = cheerio.load(html);
    let foundOnPage = 0;

    // freeCodeCamp uses various article card selectors — try multiple fallbacks
    $('article, .post-card, [class*="post-card"], [class*="post"]').each((_, el) => {
      const titleEl = $(el).find('h2, h3').first();
      const linkEl = $(el).find('a').first();
      const authorEl = $(el).find('[class*="author"]').first();
      const dateEl = $(el).find('time').first();
      const descEl = $(el).find('p, [class*="description"], [class*="excerpt"]').first();
      const link = linkEl.attr('href') || '';

      if (!link) return;
      if (link.includes('/news/') === false && link.includes('/tag/') === false) return;

      const title = titleEl.text().trim();
      if (!title) return;

      // Derive sourceId from the URL path
      let urlPath;
      try {
        urlPath = link.startsWith('http') ? new URL(link).pathname : link;
      } catch {
        urlPath = link;
      }

      articles.push({
        sourceId: urlPath.replace(/\/$/, ''),
        title,
        author: authorEl.text().trim() || 'freeCodeCamp',
        date: new Date(dateEl.attr('datetime') || dateEl.text().trim() || Date.now()),
        summary: descEl.text().trim() || '',
        url: link.startsWith('http') ? link : `https://www.freecodecamp.org${link}`,
        source: 'freecodecamp',
      });
      foundOnPage++;
    });

    console.log(`[freeCodeCamp] Tag "${tag}": found ${foundOnPage} articles`);
    await delay(1500);
  }

  console.log(`[freeCodeCamp] Total collected: ${articles.length} articles`);
  return articles;
}
