import axios from 'axios';
import { config } from '../config.js';
import { passesFilters, log, sleep } from '../utils.js';

/**
 * TikTok Scraper
 * Uses TikTok's web API to search for mahjong videos
 */
export async function scrapeTikTok() {
  log('TikTok', 'Starting scrape...');
  const results = [];

  try {
    // TikTok search endpoint (web API)
    const searchUrl = 'https://www.tiktok.com/api/search/general/full/';

    for (const keyword of config.keywords) {
      log('TikTok', `Searching for: ${keyword}`);

      const params = {
        keyword: keyword,
        offset: 0,
        count: 30,
        type: 1, // video type
      };

      try {
        const response = await axios.get(searchUrl, {
          params,
          headers: {
            'User-Agent': config.userAgent,
            'Referer': 'https://www.tiktok.com/',
            'Cookie': config.tiktokSessionId ? `sessionid=${config.tiktokSessionId}` : '',
          },
          timeout: config.timeout,
        });

        if (response.data && response.data.data) {
          const videos = response.data.data;

          for (const item of videos) {
            if (!item.item) continue;

            const video = item.item;
            const videoData = {
              platform: 'tiktok',
              url: `https://www.tiktok.com/@${video.author?.uniqueId}/video/${video.id}`,
              title: video.desc || '',
              description: video.desc || '',
              likes: video.stats?.diggCount || 0,
              views: video.stats?.playCount || 0,
              shares: video.stats?.shareCount || 0,
              comments: video.stats?.commentCount || 0,
              author: video.author?.uniqueId || '',
              author_name: video.author?.nickname || '',
              thumbnail: video.video?.cover || video.video?.dynamicCover || '',
              duration: video.video?.duration || 0,
              create_time: video.createTime || null,
            };

            const filterResult = passesFilters(videoData);
            if (filterResult.passed) {
              results.push(videoData);
              log('TikTok', `✅ Found: ${videoData.title.substring(0, 50)}... (${videoData.views} views, ${videoData.likes} likes)`, 'success');
            } else {
              log('TikTok', `⏭️  Skipped: ${filterResult.reason}`);
            }

            if (results.length >= config.maxResultsPerPlatform) break;
          }
        }

        await sleep(2000); // Rate limiting
      } catch (error) {
        log('TikTok', `Error searching for "${keyword}": ${error.message}`, 'error');
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    log('TikTok', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('TikTok', `Fatal error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Alternative TikTok scraper using Playwright for more robust scraping
 */
export async function scrapeTikTokPlaywright() {
  log('TikTok', 'Starting Playwright scrape...');
  const results = [];

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: config.userAgent,
    });
    const page = await context.newPage();

    for (const keyword of config.keywords) {
      const searchUrl = `https://www.tiktok.com/search/video?q=${encodeURIComponent(keyword)}`;
      log('TikTok', `Navigating to: ${searchUrl}`);

      await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
      await sleep(3000); // Wait for dynamic content

      // Scroll to load more videos
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await sleep(1500);
      }

      // Extract video data
      const videos = await page.evaluate(() => {
        const videoElements = document.querySelectorAll('[data-e2e="search-card-item"]');
        const extracted = [];

        videoElements.forEach(el => {
          try {
            const link = el.querySelector('a[href*="/video/"]');
            const desc = el.querySelector('[data-e2e="search-card-desc"]');
            const author = el.querySelector('[data-e2e="search-card-user-unique-id"]');
            const likes = el.querySelector('[data-e2e="search-card-like-count"]');
            const views = el.querySelector('[data-e2e="undefined-count"]');

            if (link) {
              extracted.push({
                url: link.href,
                title: desc?.textContent?.trim() || '',
                description: desc?.textContent?.trim() || '',
                author: author?.textContent?.trim() || '',
                likes: likes?.textContent?.trim() || '0',
                views: views?.textContent?.trim() || '0',
              });
            }
          } catch (e) {
            console.error('Error extracting video:', e);
          }
        });

        return extracted;
      });

      // Process and filter videos
      for (const video of videos) {
        const videoData = {
          platform: 'tiktok',
          url: video.url,
          title: video.title,
          description: video.description,
          likes: parseEngagementNumber(video.likes),
          views: parseEngagementNumber(video.views),
          author: video.author,
          thumbnail: '',
        };

        const filterResult = passesFilters(videoData);
        if (filterResult.passed) {
          results.push(videoData);
          log('TikTok', `✅ Found: ${videoData.title.substring(0, 50)}...`, 'success');
        }

        if (results.length >= config.maxResultsPerPlatform) break;
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    await browser.close();
    log('TikTok', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('TikTok', `Playwright error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Parse engagement numbers (e.g., "1.2K" -> 1200, "5.3M" -> 5300000)
 */
function parseEngagementNumber(str) {
  if (!str) return 0;
  str = str.toString().toUpperCase().trim();

  const multipliers = { K: 1000, M: 1000000, B: 1000000000 };

  for (const [suffix, multiplier] of Object.entries(multipliers)) {
    if (str.endsWith(suffix)) {
      const num = parseFloat(str.slice(0, -1));
      return Math.round(num * multiplier);
    }
  }

  return parseInt(str.replace(/,/g, '')) || 0;
}
