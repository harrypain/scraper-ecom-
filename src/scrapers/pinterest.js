import axios from 'axios';
import { config } from '../config.js';
import { passesFilters, log, sleep } from '../utils.js';

/**
 * Pinterest Scraper
 * Scrapes Pinterest for mahjong video pins
 */
export async function scrapePinterest() {
  log('Pinterest', 'Starting scrape...');
  const results = [];

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: config.userAgent,
    });
    const page = await context.newPage();

    for (const keyword of config.keywords) {
      const searchUrl = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(keyword)}&rs=typed`;
      log('Pinterest', `Navigating to: ${searchUrl}`);

      await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
      await sleep(3000);

      // Scroll to load more pins
      for (let i = 0; i < 5; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await sleep(2000);
      }

      // Extract pin data
      const pins = await page.evaluate(() => {
        const extracted = [];
        const pinLinks = document.querySelectorAll('a[href*="/pin/"]');

        pinLinks.forEach(link => {
          try {
            const href = link.href;
            const img = link.querySelector('img');
            const title = img?.alt || '';

            // Try to find engagement stats
            const container = link.closest('[data-test-id="pinWrapper"]') || link.parentElement;
            const saves = container?.querySelector('[data-test-id="saves"]')?.textContent || '0';

            if (href && href.includes('/pin/')) {
              extracted.push({
                url: href,
                title,
                saves,
                thumbnail: img?.src || '',
              });
            }
          } catch (e) {
            console.error('Error extracting pin:', e);
          }
        });

        return extracted;
      });

      // Process pins
      for (const pin of pins) {
        if (results.length >= config.maxResultsPerPlatform) break;

        // Visit pin page to get more details
        try {
          await page.goto(pin.url, { waitUntil: 'networkidle', timeout: 20000 });
          await sleep(2000);

          const pinDetails = await page.evaluate(() => {
            const description = document.querySelector('meta[name="description"]')?.content || '';
            const title = document.querySelector('h1')?.textContent || '';
            const saves = document.querySelector('[data-test-id="save-count"]')?.textContent || '0';

            // Check if it's a video pin
            const isVideo = document.querySelector('video') !== null;

            return {
              title: title || description.substring(0, 100),
              description,
              saves,
              isVideo,
            };
          });

          // Only include video pins
          if (pinDetails.isVideo) {
            const videoData = {
              platform: 'pinterest',
              url: pin.url,
              title: pinDetails.title || pin.title,
              description: pinDetails.description,
              likes: parseEngagementNumber(pinDetails.saves),
              views: parseEngagementNumber(pinDetails.saves) * 50, // Estimate views as 50x saves
              saves: parseEngagementNumber(pinDetails.saves),
              author: '',
              thumbnail: pin.thumbnail,
            };

            const filterResult = passesFilters(videoData);
            if (filterResult.passed) {
              results.push(videoData);
              log('Pinterest', `✅ Found: ${videoData.title.substring(0, 50)}...`, 'success');
            }
          }

          await sleep(2000); // Rate limiting
        } catch (error) {
          log('Pinterest', `Error processing pin ${pin.url}: ${error.message}`);
        }
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    await browser.close();
    log('Pinterest', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('Pinterest', `Error: ${error.message}`, 'error');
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
