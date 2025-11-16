import axios from 'axios';
import { config } from '../config.js';
import { passesFilters, log, sleep } from '../utils.js';

/**
 * Facebook Scraper
 * Scrapes Facebook for mahjong videos
 */
export async function scrapeFacebook() {
  log('Facebook', 'Starting scrape...');
  const results = [];

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: config.userAgent,
    });
    const page = await context.newPage();

    for (const keyword of config.keywords) {
      // Facebook video search URL
      const searchUrl = `https://www.facebook.com/search/videos/?q=${encodeURIComponent(keyword)}`;
      log('Facebook', `Navigating to: ${searchUrl}`);

      try {
        await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
        await sleep(4000); // Facebook loads slowly

        // Scroll to load more videos
        for (let i = 0; i < 3; i++) {
          await page.evaluate(() => window.scrollBy(0, window.innerHeight));
          await sleep(3000);
        }

        // Extract video data
        const videos = await page.evaluate(() => {
          const extracted = [];

          // Facebook uses various selectors, try multiple approaches
          const videoLinks = document.querySelectorAll('a[href*="/watch/"], a[href*="/videos/"]');

          videoLinks.forEach(link => {
            try {
              const href = link.href;

              // Find parent container
              const container = link.closest('[role="article"]') || link.closest('[data-pagelet]');

              // Extract title/description
              const textElements = container?.querySelectorAll('span[dir="auto"]') || [];
              let title = '';
              for (const el of textElements) {
                const text = el.textContent?.trim();
                if (text && text.length > 20) {
                  title = text;
                  break;
                }
              }

              // Extract engagement metrics
              const reactions = container?.querySelector('[aria-label*="reactions"]')?.textContent || '0';
              const views = container?.querySelector('[aria-label*="views"]')?.textContent || '0';

              if (href && (href.includes('/watch/') || href.includes('/videos/'))) {
                extracted.push({
                  url: href.split('?')[0], // Clean URL
                  title: title || 'Facebook Video',
                  reactions,
                  views,
                });
              }
            } catch (e) {
              console.error('Error extracting Facebook video:', e);
            }
          });

          return extracted;
        });

        // Process videos
        const uniqueVideos = new Map();
        for (const video of videos) {
          if (!uniqueVideos.has(video.url)) {
            uniqueVideos.set(video.url, video);
          }
        }

        for (const [url, video] of uniqueVideos) {
          if (results.length >= config.maxResultsPerPlatform) break;

          const videoData = {
            platform: 'facebook',
            url: video.url,
            title: video.title,
            description: video.title,
            likes: parseEngagementNumber(video.reactions),
            views: parseEngagementNumber(video.views),
            author: '',
            thumbnail: '',
          };

          const filterResult = passesFilters(videoData);
          if (filterResult.passed) {
            results.push(videoData);
            log('Facebook', `✅ Found: ${videoData.title.substring(0, 50)}...`, 'success');
          }
        }

        await sleep(3000); // Rate limiting
      } catch (error) {
        log('Facebook', `Error searching for "${keyword}": ${error.message}`, 'error');
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    await browser.close();
    log('Facebook', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('Facebook', `Error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Parse engagement numbers
 */
function parseEngagementNumber(str) {
  if (!str) return 0;
  str = str.toString().toUpperCase().replace(/[^0-9.KMB]/g, '');

  const multipliers = { K: 1000, M: 1000000, B: 1000000000 };

  for (const [suffix, multiplier] of Object.entries(multipliers)) {
    if (str.includes(suffix)) {
      const num = parseFloat(str.replace(suffix, ''));
      return Math.round(num * multiplier);
    }
  }

  return parseInt(str) || 0;
}
