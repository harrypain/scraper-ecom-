import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Filter settings
  minLikes: parseInt(process.env.MIN_LIKES) || 100,
  minViews: parseInt(process.env.MIN_VIEWS) || 500,
  maxResultsPerPlatform: parseInt(process.env.MAX_RESULTS_PER_PLATFORM) || 10,

  // Search keywords
  keywords: ['mahjong'],
  excludeKeywords: ['american mah jongg', 'american mahjong', 'nmjl'],

  // Brand exclusion patterns (add known brand names to exclude brand-only content)
  excludeBrands: [
    'official',
    'brand',
    'store',
    'shop now',
    'buy now',
    'advertisement',
    'sponsored'
  ],

  // API Keys (optional)
  youtubeApiKey: process.env.YOUTUBE_API_KEY || null,
  tiktokSessionId: process.env.TIKTOK_SESSION_ID || null,
  instagramSessionId: process.env.INSTAGRAM_SESSION_ID || null,

  // Output settings
  outputDir: './output',
  outputFile: './output/scraped_videos.json',

  // Scraper settings
  timeout: 30000,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};
