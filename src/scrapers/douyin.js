import axios from 'axios';
import { config } from '../config.js';
import { passesFilters, log, sleep } from '../utils.js';

/**
 * Douyin (抖音) Scraper
 * Douyin is the Chinese version of TikTok
 */
export async function scrapeDouyin() {
  log('Douyin', 'Starting scrape...');
  const results = [];

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: config.userAgent,
      locale: 'zh-CN',
    });
    const page = await context.newPage();

    // Search keywords in Chinese
    const chineseKeywords = ['麻将', 'mahjong', '麻雀'];

    for (const keyword of chineseKeywords) {
      const searchUrl = `https://www.douyin.com/search/${encodeURIComponent(keyword)}?type=video`;
      log('Douyin', `Navigating to: ${searchUrl}`);

      try {
        await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
        await sleep(3000);

        // Scroll to load more videos
        for (let i = 0; i < 3; i++) {
          await page.evaluate(() => window.scrollBy(0, window.innerHeight));
          await sleep(2000);
        }

        // Extract video data
        const videos = await page.evaluate(() => {
          const extracted = [];
          const videoCards = document.querySelectorAll('[data-e2e="search-result-item"]') ||
                           document.querySelectorAll('li[class*="video"]');

          videoCards.forEach(card => {
            try {
              const link = card.querySelector('a[href*="/video/"]');
              const title = card.querySelector('[class*="title"]')?.textContent || '';
              const author = card.querySelector('[class*="author"]')?.textContent || '';
              const likes = card.querySelector('[class*="like"]')?.textContent || '0';
              const views = card.querySelector('[class*="view"]')?.textContent || '0';

              if (link) {
                extracted.push({
                  url: link.href.startsWith('http') ? link.href : `https://www.douyin.com${link.href}`,
                  title: title.trim(),
                  author: author.trim(),
                  likes,
                  views,
                });
              }
            } catch (e) {
              console.error('Error extracting Douyin video:', e);
            }
          });

          return extracted;
        });

        // Process videos
        for (const video of videos) {
          const videoData = {
            platform: 'douyin',
            url: video.url,
            title: video.title,
            description: video.title,
            likes: parseEngagementNumber(video.likes),
            views: parseEngagementNumber(video.views),
            author: video.author,
            thumbnail: '',
          };

          const filterResult = passesFilters(videoData);
          if (filterResult.passed) {
            results.push(videoData);
            log('Douyin', `✅ Found: ${videoData.title.substring(0, 50)}...`, 'success');
          }

          if (results.length >= config.maxResultsPerPlatform) break;
        }

        await sleep(3000); // Rate limiting
      } catch (error) {
        log('Douyin', `Error searching for "${keyword}": ${error.message}`, 'error');
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    await browser.close();
    log('Douyin', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('Douyin', `Error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Parse Chinese engagement numbers (e.g., "1.2万" -> 12000, "5.3万" -> 53000)
 */
function parseEngagementNumber(str) {
  if (!str) return 0;
  str = str.toString().trim();

  // Chinese number suffixes
  if (str.includes('万')) {
    const num = parseFloat(str.replace('万', ''));
    return Math.round(num * 10000);
  }
  if (str.includes('亿')) {
    const num = parseFloat(str.replace('亿', ''));
    return Math.round(num * 100000000);
  }

  // Western format
  const multipliers = { K: 1000, M: 1000000, B: 1000000000 };
  const upper = str.toUpperCase();

  for (const [suffix, multiplier] of Object.entries(multipliers)) {
    if (upper.includes(suffix)) {
      const num = parseFloat(upper.replace(suffix, ''));
      return Math.round(num * multiplier);
    }
  }

  return parseInt(str.replace(/[^0-9]/g, '')) || 0;
}
