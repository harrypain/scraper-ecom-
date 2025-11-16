import axios from 'axios';
import { config } from '../config.js';
import { passesFilters, log, sleep } from '../utils.js';

/**
 * Instagram Scraper
 * Uses web scraping to find mahjong videos (reels)
 */
export async function scrapeInstagram() {
  log('Instagram', 'Starting scrape...');
  const results = [];

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: config.userAgent,
    });

    // Add session cookie if available
    if (config.instagramSessionId) {
      await context.addCookies([
        {
          name: 'sessionid',
          value: config.instagramSessionId,
          domain: '.instagram.com',
          path: '/',
        },
      ]);
    }

    const page = await context.newPage();

    for (const keyword of config.keywords) {
      const searchUrl = `https://www.instagram.com/explore/tags/${keyword}/`;
      log('Instagram', `Navigating to: ${searchUrl}`);

      await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
      await sleep(3000);

      // Scroll to load more posts
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await sleep(2000);
      }

      // Extract post data
      const posts = await page.evaluate(() => {
        const extracted = [];
        const links = document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]');

        links.forEach(link => {
          const href = link.href;
          if (href && (href.includes('/p/') || href.includes('/reel/'))) {
            extracted.push({
              url: href,
              type: href.includes('/reel/') ? 'reel' : 'post',
            });
          }
        });

        return extracted;
      });

      // Visit each post to get details
      let processed = 0;
      for (const post of posts) {
        if (results.length >= config.maxResultsPerPlatform) break;
        if (processed >= 20) break; // Limit to avoid rate limiting

        try {
          await page.goto(post.url, { waitUntil: 'networkidle', timeout: 20000 });
          await sleep(2000);

          const postData = await page.evaluate(() => {
            try {
              // Extract data from page
              const title = document.querySelector('h1')?.textContent || '';
              const description = document.querySelector('meta[property="og:description"]')?.content || '';
              const likesElement = document.querySelector('span[class*="likes"]') || document.querySelector('section span');
              const likes = likesElement?.textContent || '0';

              return {
                title: title || description.substring(0, 100),
                description,
                likes,
              };
            } catch (e) {
              return null;
            }
          });

          if (postData) {
            const videoData = {
              platform: 'instagram',
              url: post.url,
              title: postData.title,
              description: postData.description,
              likes: parseEngagementNumber(postData.likes),
              views: parseEngagementNumber(postData.likes) * 10, // Estimate views as 10x likes
              author: extractUsernameFromUrl(post.url),
              thumbnail: '',
            };

            const filterResult = passesFilters(videoData);
            if (filterResult.passed) {
              results.push(videoData);
              log('Instagram', `✅ Found: ${videoData.title.substring(0, 50)}...`, 'success');
            }
          }

          processed++;
          await sleep(2000); // Rate limiting
        } catch (error) {
          log('Instagram', `Error processing post ${post.url}: ${error.message}`);
        }
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    await browser.close();
    log('Instagram', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('Instagram', `Error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Parse engagement numbers (e.g., "1.2K" -> 1200)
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

/**
 * Extract username from Instagram URL
 */
function extractUsernameFromUrl(url) {
  const match = url.match(/instagram\.com\/([^\/]+)/);
  return match ? match[1] : '';
}
