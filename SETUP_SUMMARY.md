# Mahjong Video Scraper - Setup Summary

## What Has Been Created

A complete multi-platform video scraper for finding high-performing mahjong content across 6 social media platforms.

### Project Structure
```
mahjong-video-scraper/
├── src/
│   ├── config.js              # Central configuration
│   ├── utils.js               # Helper functions & filters
│   ├── index.js               # Main orchestrator
│   ├── test-scraper.js        # Quick test script
│   └── scrapers/
│       ├── tiktok.js          # TikTok scraper
│       ├── youtube.js         # YouTube scraper
│       ├── instagram.js       # Instagram scraper
│       ├── pinterest.js       # Pinterest scraper
│       ├── douyin.js          # Douyin (Chinese TikTok)
│       └── facebook.js        # Facebook scraper
├── output/                    # Results saved here
├── package.json               # Dependencies
├── .env.example              # API keys template
├── README.md                 # Project overview
├── USAGE_GUIDE.md           # Detailed usage instructions
└── quick-start.sh           # Setup script
```

## Features Implemented

### ✅ Multi-Platform Support
1. **TikTok** - Trending short videos
2. **YouTube** - Long & short form content
3. **Instagram** - Reels and video posts
4. **Pinterest** - Video pins
5. **Douyin** - Chinese market content
6. **Facebook** - Video posts

### ✅ Smart Filtering
- Must contain "mahjong" keyword
- Minimum 100+ likes
- Minimum 500+ views
- Excludes American Mah Jongg content
- Excludes brand-only promotional videos

### ✅ Data Extraction
Each video includes:
- Platform
- URL
- Title & description
- Likes, views, shares, comments
- Author information
- Thumbnail
- Timestamp

### ✅ Robust Scraping
- Playwright browser automation
- Multiple scraping methods per platform
- Rate limiting to avoid blocks
- Error handling and retries
- Progress logging

## Quick Start Commands

### Install Dependencies
```bash
npm install
npx playwright install chromium
```

### Get 10 Test Videos (RECOMMENDED FIRST)
```bash
npm test
```
Results saved to: `output/test_results.json`

### Run Full Scraper
```bash
npm start
```
Results saved to: `output/scraped_videos.json`

## Current Configuration

**Filter Settings:**
- Minimum Likes: 100
- Minimum Views: 500
- Videos per Platform: 10 (test: 2)

**Search Keywords:**
- English: "mahjong"
- Chinese: "麻将", "麻雀" (for Douyin)

**Excluded Terms:**
- "american mah jongg"
- "american mahjong"
- "NMJL"
- Brand keywords (official, shop now, buy now, etc.)

## Output Example

```json
{
  "platform": "tiktok",
  "url": "https://www.tiktok.com/@user/video/123456",
  "title": "Amazing mahjong strategy tutorial",
  "description": "Learn this winning mahjong technique...",
  "likes": 1500,
  "views": 25000,
  "shares": 300,
  "comments": 150,
  "author": "mahjongmaster",
  "thumbnail": "https://...",
  "scraped_at": "2025-11-16T12:00:00.000Z"
}
```

## Next Steps

### 1. Test the Scraper (IMPORTANT!)
```bash
npm test
```

This will collect 2 videos from TikTok and YouTube to verify everything works.

### 2. Review Results
Check `output/test_results.json` to see if the videos match your criteria.

### 3. Adjust Filters (Optional)
Edit `src/config.js`:
- Change `minLikes` or `minViews` if too restrictive
- Add product-specific keywords
- Adjust `maxResultsPerPlatform` for more/fewer videos

### 4. Run Full Scraper
```bash
npm start
```

This will scrape all 6 platforms and save to `output/scraped_videos.json`.

### 5. Review & Share with Team
Send `output/scraped_videos.json` to your editing team for ad recreation.

## Optional: Add API Keys

For better performance and rate limits:

1. **YouTube API Key** (Recommended)
   - Go to https://console.cloud.google.com/
   - Create project → Enable YouTube Data API v3
   - Create credentials → API Key
   - Add to `.env`: `YOUTUBE_API_KEY=your_key_here`

2. **TikTok/Instagram Session IDs** (Optional)
   - Open browser dev tools → Application → Cookies
   - Copy `sessionid` cookie value
   - Add to `.env`: `TIKTOK_SESSION_ID=...`

## Troubleshooting

### Issue: No videos found
**Solution**: Lower the filter thresholds in `src/config.js`:
```javascript
minLikes: 50,  // Lower from 100
minViews: 200, // Lower from 500
```

### Issue: Scraper is slow
**Solution**: This is normal. Each platform takes 30-60 seconds. Full run takes 5-10 minutes.

### Issue: Browser/Playwright errors
**Solution**: Reinstall Playwright:
```bash
npx playwright install --force chromium
```

### Issue: Rate limited
**Solution**: Add delays or run fewer platforms at once. Edit `src/test-scraper.js` to comment out platforms.

## Performance Tips

1. **Start with test mode** (`npm test`) - faster, validates setup
2. **Add YouTube API key** - much faster and more reliable
3. **Run during off-peak hours** - less traffic, fewer rate limits
4. **Accumulate over time** - run daily/weekly for larger dataset

## Automation Ideas

### Daily Scraping (Linux/Mac)
```bash
# Add to crontab
0 2 * * * cd /path/to/scraper && npm start
```

### Windows Task Scheduler
Create `run-scraper.bat`:
```bat
cd C:\path\to\scraper
npm start
```
Schedule in Task Scheduler to run daily.

## What to Expect

### Test Mode (`npm test`)
- **Time**: ~1-2 minutes
- **Results**: 2-4 videos
- **Platforms**: TikTok, YouTube

### Full Mode (`npm start`)
- **Time**: 5-10 minutes
- **Results**: 20-60 videos (depends on availability)
- **Platforms**: All 6 platforms

## Legal & Ethics

This tool is designed for:
- ✅ Market research
- ✅ Competitive analysis
- ✅ Ad inspiration
- ✅ Educational purposes

Please:
- Respect platform Terms of Service
- Use reasonable rate limits
- Don't republish copyrighted content
- Credit creators when recreating content

## Support

See `USAGE_GUIDE.md` for detailed documentation.

For issues:
1. Check console output for errors
2. Try `npm test` first
3. Review `src/config.js` settings
4. Ensure Playwright is installed

---

## Ready to Start!

Run this command to get your first 10 videos:

```bash
npm test
```

Then check `output/test_results.json` and share with your editing team! 🎯
