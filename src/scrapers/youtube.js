import axios from 'axios';
import { config } from '../config.js';
import { passesFilters, log, sleep } from '../utils.js';

/**
 * YouTube Scraper
 * Uses YouTube Data API v3 to search for mahjong videos
 */
export async function scrapeYouTube() {
  log('YouTube', 'Starting scrape...');
  const results = [];

  if (!config.youtubeApiKey) {
    log('YouTube', 'No API key found. Using web scraping method...', 'error');
    return scrapeYouTubeWeb();
  }

  try {
    const apiUrl = 'https://www.googleapis.com/youtube/v3/search';

    for (const keyword of config.keywords) {
      log('YouTube', `Searching for: ${keyword}`);

      const params = {
        part: 'snippet',
        q: keyword,
        type: 'video',
        maxResults: 50,
        order: 'viewCount', // Sort by view count
        key: config.youtubeApiKey,
        videoDuration: 'short', // short videos (< 4 min)
      };

      try {
        const response = await axios.get(apiUrl, { params, timeout: config.timeout });

        if (response.data && response.data.items) {
          const videoIds = response.data.items.map(item => item.id.videoId).join(',');

          // Get detailed statistics for these videos
          const statsResponse = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
            params: {
              part: 'statistics,snippet,contentDetails',
              id: videoIds,
              key: config.youtubeApiKey,
            },
            timeout: config.timeout,
          });

          if (statsResponse.data && statsResponse.data.items) {
            for (const video of statsResponse.data.items) {
              const videoData = {
                platform: 'youtube',
                url: `https://www.youtube.com/watch?v=${video.id}`,
                title: video.snippet.title,
                description: video.snippet.description,
                likes: parseInt(video.statistics.likeCount) || 0,
                views: parseInt(video.statistics.viewCount) || 0,
                comments: parseInt(video.statistics.commentCount) || 0,
                author: video.snippet.channelTitle,
                author_id: video.snippet.channelId,
                thumbnail: video.snippet.thumbnails?.high?.url || video.snippet.thumbnails?.default?.url,
                published_at: video.snippet.publishedAt,
                duration: video.contentDetails.duration,
              };

              const filterResult = passesFilters(videoData);
              if (filterResult.passed) {
                results.push(videoData);
                log('YouTube', `✅ Found: ${videoData.title.substring(0, 50)}... (${videoData.views} views, ${videoData.likes} likes)`, 'success');
              } else {
                log('YouTube', `⏭️  Skipped: ${filterResult.reason}`);
              }

              if (results.length >= config.maxResultsPerPlatform) break;
            }
          }
        }

        await sleep(1000); // Rate limiting
      } catch (error) {
        log('YouTube', `Error searching for "${keyword}": ${error.message}`, 'error');
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    log('YouTube', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('YouTube', `Fatal error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Alternative YouTube scraper using web scraping (no API key required)
 */
export async function scrapeYouTubeWeb() {
  log('YouTube', 'Starting web scrape...');
  const results = [];

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: config.userAgent,
    });
    const page = await context.newPage();

    for (const keyword of config.keywords) {
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(keyword)}&sp=EgIQAQ%253D%253D`; // sp parameter filters for videos only
      log('YouTube', `Navigating to: ${searchUrl}`);

      await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
      await sleep(2000);

      // Scroll to load more videos
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
        await sleep(1000);
      }

      // Extract video data from ytInitialData
      const videos = await page.evaluate(() => {
        const extracted = [];

        try {
          // YouTube stores data in ytInitialData variable
          const ytData = window.ytInitialData;
          const contents = ytData?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents;

          if (contents) {
            for (const section of contents) {
              const items = section?.itemSectionRenderer?.contents || [];

              for (const item of items) {
                const videoRenderer = item?.videoRenderer;
                if (!videoRenderer) continue;

                const videoId = videoRenderer.videoId;
                const title = videoRenderer.title?.runs?.[0]?.text || '';
                const description = videoRenderer.descriptionSnippet?.runs?.map(r => r.text).join('') || '';
                const author = videoRenderer.ownerText?.runs?.[0]?.text || '';
                const views = videoRenderer.viewCountText?.simpleText || videoRenderer.viewCountText?.runs?.[0]?.text || '0';
                const thumbnail = videoRenderer.thumbnail?.thumbnails?.[0]?.url || '';

                if (videoId) {
                  extracted.push({
                    videoId,
                    title,
                    description,
                    author,
                    views,
                    thumbnail,
                  });
                }
              }
            }
          }
        } catch (e) {
          console.error('Error extracting YouTube data:', e);
        }

        return extracted;
      });

      // Process videos
      for (const video of videos) {
        const videoData = {
          platform: 'youtube',
          url: `https://www.youtube.com/watch?v=${video.videoId}`,
          title: video.title,
          description: video.description,
          likes: 0, // Not available from search page
          views: parseYouTubeViews(video.views),
          author: video.author,
          thumbnail: video.thumbnail,
        };

        // For YouTube web scraping, we can't get likes easily, so we'll be more lenient
        // and assume if views are high enough, likes are probably sufficient
        if (videoData.views >= config.minViews * 10) {
          videoData.likes = Math.floor(videoData.views * 0.02); // Estimate 2% like rate
        }

        const filterResult = passesFilters(videoData);
        if (filterResult.passed) {
          results.push(videoData);
          log('YouTube', `✅ Found: ${videoData.title.substring(0, 50)}...`, 'success');
        }

        if (results.length >= config.maxResultsPerPlatform) break;
      }

      if (results.length >= config.maxResultsPerPlatform) break;
    }

    await browser.close();
    log('YouTube', `Completed. Found ${results.length} videos.`, 'success');
  } catch (error) {
    log('YouTube', `Web scrape error: ${error.message}`, 'error');
  }

  return results;
}

/**
 * Parse YouTube view count string (e.g., "1.2M views" -> 1200000)
 */
function parseYouTubeViews(str) {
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
