# Mahjong Video Scraper

Multi-platform video scraper for finding high-performing mahjong content across social media platforms.

## Platforms Supported
- TikTok
- YouTube
- Instagram
- Pinterest
- Douyin
- Facebook

## Filter Criteria
✅ Must contain "mahjong"
✅ 100+ likes
✅ 500+ views
❌ Exclude brands only
❌ Exclude American Mah Jongg

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment (optional):
```bash
cp .env.example .env
# Edit .env with your API keys if needed
```

3. Run the scraper:
```bash
npm start
```

## Output

Results are saved to `output/scraped_videos.json` with the following format:
```json
{
  "platform": "tiktok",
  "url": "video_url",
  "title": "video_title",
  "likes": 1000,
  "views": 5000,
  "author": "username",
  "description": "video_description",
  "thumbnail": "thumbnail_url",
  "scraped_at": "timestamp"
}
```

## Usage

The scraper will automatically:
1. Search each platform for "mahjong" content
2. Filter based on engagement metrics (100+ likes, 500+ views)
3. Exclude American Mah Jongg content
4. Exclude brand-only videos
5. Save top results to JSON file
