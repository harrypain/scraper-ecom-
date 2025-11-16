# Mahjong Video Scraper - Usage Guide

## Overview
This tool scrapes mahjong videos from multiple social media platforms for market research and ad inspiration.

## Quick Start

### 1. Installation
```bash
npm install
npx playwright install chromium
```

### 2. Get 10 Test Videos
```bash
npm test
```

This will quickly scrape 2 videos from each platform and save them to `output/test_results.json`.

### 3. Run Full Scraper
```bash
npm start
```

This will scrape all platforms and save results to `output/scraped_videos.json`.

## Configuration

### Basic Settings
Edit `src/config.js` to customize:

```javascript
{
  minLikes: 100,          // Minimum likes required
  minViews: 500,          // Minimum views required
  maxResultsPerPlatform: 10,  // Videos per platform
}
```

### API Keys (Optional but Recommended)

Create a `.env` file for better rate limits:

```bash
cp .env.example .env
```

Then add your API keys:
- **YouTube**: Get API key from https://console.cloud.google.com/
- **TikTok/Instagram**: Session IDs from browser cookies (optional)

## Platform Details

### TikTok
- Uses Playwright to scrape search results
- Searches for "mahjong" keyword
- Extracts views, likes, shares, author info
- **Rate Limit**: ~20-30 videos per session

### YouTube
- Two modes: API (with key) or web scraping
- API mode: More reliable, needs API key
- Web mode: No key needed, slower
- **Rate Limit**: 50-100 videos (API), ~30 (web)

### Instagram
- Scrapes hashtag pages (#mahjong)
- Focuses on Reels (video content)
- Requires scrolling to load content
- **Rate Limit**: ~15-20 videos

### Pinterest
- Searches for video pins
- Extracts saves count (used as likes)
- Views estimated from saves
- **Rate Limit**: ~20-30 videos

### Douyin (抖音)
- Chinese TikTok
- Uses Chinese keywords: 麻将, 麻雀
- Same interface as TikTok
- **Rate Limit**: ~20-30 videos

### Facebook
- Scrapes video search results
- Extracts reactions and views
- Slower due to heavy page load
- **Rate Limit**: ~15-20 videos

## Filter Logic

All videos must pass these filters:

### ✅ Required
1. **Contains "mahjong"** in title or description
2. **100+ likes** minimum
3. **500+ views** minimum

### ❌ Excluded
1. **American Mah Jongg** content (different game variant)
   - Keywords: "american mah jongg", "NMJL"
2. **Brand-only content** (promotional videos)
   - Multiple brand keywords: "official", "shop now", "buy now", etc.

## Output Format

Results are saved as JSON:

```json
{
  "platform": "tiktok",
  "url": "https://www.tiktok.com/@user/video/123",
  "title": "Amazing mahjong tricks!",
  "description": "Learn these mahjong moves...",
  "likes": 1500,
  "views": 25000,
  "shares": 300,
  "comments": 150,
  "author": "username",
  "thumbnail": "https://...",
  "scraped_at": "2025-11-16T12:00:00.000Z"
}
```

## Workflow

### For First-Time Testing
1. Run `npm test` to get 10 quick samples
2. Review results in `output/test_results.json`
3. Adjust filters in `src/config.js` if needed
4. Run full scraper with `npm start`

### For Production Use
1. Set up API keys in `.env`
2. Adjust `maxResultsPerPlatform` in config
3. Run `npm start` on a schedule (e.g., daily)
4. Results accumulate in `output/scraped_videos.json`

## Troubleshooting

### No Videos Found
- **Check filters**: Lower `minLikes` and `minViews`
- **Check keywords**: Modify `keywords` in config
- **Add API keys**: Improves access and rate limits

### Rate Limited
- **Add delays**: Increase `sleep()` times in scrapers
- **Use API keys**: Much higher rate limits
- **Reduce results**: Lower `maxResultsPerPlatform`

### Scraper Crashes
- **Memory**: Run platforms separately
- **Timeout**: Increase `timeout` in config
- **Browser**: Reinstall Playwright browsers

```bash
npx playwright install --force chromium
```

## Tips for Best Results

### 1. Use API Keys
YouTube API gives much better results and faster scraping.

### 2. Run During Off-Peak Hours
Less traffic = faster scraping, fewer rate limits.

### 3. Combine Results Over Time
Run daily/weekly and accumulate results for better dataset.

### 4. Review Filter Matches
Check `output/scraped_videos.json` periodically to ensure quality.

### 5. Customize for Your Products
Add product-specific keywords to `src/config.js`:

```javascript
keywords: ['mahjong', 'mahjong set', '麻将']
```

## Advanced Usage

### Run Single Platform
Edit `src/test-scraper.js` to uncomment only desired platforms:

```javascript
const scrapers = [
  { name: 'TikTok', fn: scrapeTikTokPlaywright },
  // { name: 'YouTube', fn: scrapeYouTubeWeb },  // Commented out
];
```

### Custom Filters
Modify `passesFilters()` in `src/utils.js` for custom logic.

### Export to CSV
Add to `src/index.js`:

```javascript
import { writeFileSync } from 'fs';

// After scraping
const csv = results.map(v =>
  `${v.platform},${v.url},${v.views},${v.likes}`
).join('\n');

writeFileSync('output/results.csv', csv);
```

## Automation

### Linux/Mac Cron Job
```bash
# Run daily at 2 AM
0 2 * * * cd /path/to/scraper && npm start
```

### Windows Task Scheduler
Create a batch file `run-scraper.bat`:
```bat
cd C:\path\to\scraper
npm start
```

Then schedule it in Task Scheduler.

## Legal & Ethical Use

This scraper is for:
✅ Market research
✅ Competitor analysis
✅ Ad inspiration
✅ Educational purposes

Please:
- Respect platform ToS
- Don't scrape excessively
- Use reasonable rate limits
- Don't republish copyrighted content

## Support

For issues or questions:
1. Check logs in console output
2. Review error messages
3. Adjust configuration
4. Test with `npm test` first

---

Happy scraping! 🎯
