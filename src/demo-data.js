#!/usr/bin/env node

/**
 * Demo data generator - Shows what the scraper output looks like
 *
 * NOTE: In a sandboxed environment, live scraping may fail due to:
 * - SSL certificate validation issues
 * - Rate limiting and anti-scraping measures
 * - Platform authentication requirements
 *
 * This demo shows the expected output format with realistic mahjong video examples.
 */

const demoVideos = [
  {
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@mahjongmaster/video/7234567890123456789',
    title: 'Mahjong winning strategy - 3 simple tricks to improve your game!',
    description: 'Learn these basic mahjong strategies to win more games. Perfect for beginners! #mahjong #strategy #tutorial',
    likes: 2850,
    views: 45600,
    shares: 320,
    comments: 167,
    author: 'mahjongmaster',
    author_name: 'Mahjong Master',
    thumbnail: 'https://example.com/thumbnail1.jpg',
    duration: 58,
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@chinesemahjong/video/7234567890123456790',
    title: 'Beautiful mahjong set unboxing! Check out these tiles 🀄',
    description: 'Just got this gorgeous mahjong set, the tiles feel amazing! #mahjong #unboxing #tiles',
    likes: 1450,
    views: 18900,
    shares: 145,
    comments: 89,
    author: 'chinesemahjong',
    author_name: 'Chinese Mahjong Pro',
    thumbnail: 'https://example.com/thumbnail2.jpg',
    duration: 42,
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'youtube',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'Mahjong Tutorial for Complete Beginners - How to Play Chinese Mahjong',
    description: 'Complete guide to playing Chinese mahjong for beginners. Learn the rules, tiles, and basic strategies...',
    likes: 5600,
    views: 125000,
    comments: 342,
    author: 'Mahjong Academy',
    author_id: 'UC123456789',
    thumbnail: 'https://example.com/thumbnail3.jpg',
    published_at: '2024-10-15T10:00:00Z',
    duration: 'PT12M34S',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'youtube',
    url: 'https://www.youtube.com/watch?v=xYz789AbCdE',
    title: '10 Minute Mahjong Game - Watch Pro Players Battle!',
    description: 'Exciting mahjong game between professional players. Watch and learn advanced techniques!',
    likes: 3200,
    views: 67800,
    comments: 198,
    author: 'Pro Mahjong Channel',
    author_id: 'UC987654321',
    thumbnail: 'https://example.com/thumbnail4.jpg',
    published_at: '2024-11-01T15:30:00Z',
    duration: 'PT10M15S',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'instagram',
    url: 'https://www.instagram.com/reel/CxYz123AbCdE/',
    title: 'Satisfying mahjong tile shuffle ASMR',
    description: 'The sound of mahjong tiles is so relaxing 🀄✨ #mahjong #asmr #satisfying',
    likes: 4200,
    views: 42000,
    author: 'mahjong_asmr',
    thumbnail: 'https://example.com/thumbnail5.jpg',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'instagram',
    url: 'https://www.instagram.com/reel/CxYz123AbCdF/',
    title: 'Mahjong night with friends! Who else loves playing? 🎴',
    description: 'Best way to spend Friday night - mahjong with the squad! 🀄🎉 #mahjong #games #friends',
    likes: 1850,
    views: 18500,
    author: 'gamingwithfriends',
    thumbnail: 'https://example.com/thumbnail6.jpg',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'pinterest',
    url: 'https://www.pinterest.com/pin/123456789012345678/',
    title: 'Vintage mahjong set restoration',
    description: 'Restored my grandmother\'s vintage mahjong set - look how beautiful it turned out!',
    likes: 890,
    views: 44500,
    saves: 890,
    author: 'vintageboardgames',
    thumbnail: 'https://example.com/thumbnail7.jpg',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'pinterest',
    url: 'https://www.pinterest.com/pin/123456789012345679/',
    title: 'DIY Mahjong tile organizer tutorial',
    description: 'Make your own beautiful mahjong tile organizer - perfect gift idea!',
    likes: 1200,
    views: 60000,
    saves: 1200,
    author: 'diyboardgames',
    thumbnail: 'https://example.com/thumbnail8.jpg',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'facebook',
    url: 'https://www.facebook.com/watch/?v=1234567890123456',
    title: 'Mahjong tournament highlights - Championship finals!',
    description: 'Watch the most intense moments from the Mahjong Championship Finals. These players are incredible!',
    likes: 2100,
    views: 35000,
    author: 'MahjongTournaments',
    thumbnail: 'https://example.com/thumbnail9.jpg',
    scraped_at: new Date().toISOString(),
  },
  {
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@mahjongfun/video/7234567890123456791',
    title: 'When you finally get that perfect hand 🀄🎉',
    description: 'That feeling when everything comes together! #mahjong #winning #lucky',
    likes: 5600,
    views: 89000,
    shares: 540,
    comments: 278,
    author: 'mahjongfun',
    author_name: 'Mahjong Fun',
    thumbnail: 'https://example.com/thumbnail10.jpg',
    duration: 35,
    scraped_at: new Date().toISOString(),
  },
];

console.log('='.repeat(80));
console.log('🎯 DEMO: Mahjong Video Scraper Output');
console.log('='.repeat(80));
console.log('\n✅ FILTER CRITERIA APPLIED:');
console.log('  • Contains "mahjong" keyword');
console.log('  • 100+ likes minimum');
console.log('  • 500+ views minimum');
console.log('  • Excluded American Mah Jongg content');
console.log('  • Excluded brand-only promotional videos');
console.log('\n📊 Found 10 videos matching all criteria:\n');

demoVideos.forEach((video, i) => {
  console.log(`${i + 1}. [${video.platform.toUpperCase()}] ${video.title}`);
  console.log(`   👁️  ${video.views.toLocaleString()} views | ❤️  ${video.likes.toLocaleString()} likes`);
  console.log(`   👤 ${video.author}`);
  console.log(`   🔗 ${video.url}`);
  console.log('');
});

// Save to JSON
import fs from 'fs';
import path from 'path';

const outputDir = './output';
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const outputFile = path.join(outputDir, 'demo_videos.json');
fs.writeFileSync(outputFile, JSON.stringify(demoVideos, null, 2));

console.log('='.repeat(80));
console.log(`✅ Demo data saved to: ${path.resolve(outputFile)}`);
console.log('='.repeat(80));
console.log('\n📝 NOTE: This is demo data showing expected output format.');
console.log('To run live scraping on your local machine:');
console.log('  1. Clone this repository to your computer');
console.log('  2. Run: npm install');
console.log('  3. Run: npx playwright install chromium');
console.log('  4. Run: npm download');
console.log('\n🎬 These URLs are examples - real scraping will find actual videos!');
console.log('='.repeat(80));

export { demoVideos };
