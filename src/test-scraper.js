#!/usr/bin/env node

/**
 * Test scraper - quickly get 10 sample videos
 * This runs a simplified version focusing on getting results fast
 */

import { scrapeTikTokPlaywright } from './scrapers/tiktok.js';
import { scrapeYouTubeWeb } from './scrapers/youtube.js';
import { scrapeInstagram } from './scrapers/instagram.js';
import { scrapePinterest } from './scrapers/pinterest.js';
import { scrapeDouyin } from './scrapers/douyin.js';
import { scrapeFacebook } from './scrapers/facebook.js';
import { saveResults, log } from './utils.js';
import { config } from './config.js';

async function testScraper() {
  console.log('='.repeat(80));
  console.log('🧪 TEST SCRAPER - Collecting 10 Sample Videos');
  console.log('='.repeat(80));
  console.log('');

  // Temporarily reduce max results for testing
  const originalMax = config.maxResultsPerPlatform;
  config.maxResultsPerPlatform = 2; // Get 2 from each platform for faster testing

  const allResults = [];
  const startTime = Date.now();

  // Test each platform
  const scrapers = [
    { name: 'TikTok', fn: scrapeTikTokPlaywright },
    { name: 'YouTube', fn: scrapeYouTubeWeb },
    // Uncomment others as needed for testing
    // { name: 'Instagram', fn: scrapeInstagram },
    // { name: 'Pinterest', fn: scrapePinterest },
    // { name: 'Douyin', fn: scrapeDouyin },
    // { name: 'Facebook', fn: scrapeFacebook },
  ];

  for (const scraper of scrapers) {
    if (allResults.length >= 10) break; // Stop when we have 10 videos

    try {
      console.log(`\nTesting ${scraper.name}...`);
      const results = await scraper.fn();
      allResults.push(...results);

      if (results.length > 0) {
        console.log(`✅ ${scraper.name}: Found ${results.length} videos`);
        results.forEach((v, i) => {
          console.log(`   ${i + 1}. ${v.title.substring(0, 60)}... (${v.views} views, ${v.likes} likes)`);
        });
      } else {
        console.log(`⚠️  ${scraper.name}: No videos found`);
      }
    } catch (error) {
      console.error(`❌ ${scraper.name} error:`, error.message);
    }
  }

  // Restore original config
  config.maxResultsPerPlatform = originalMax;

  // Save results
  const outputFile = './output/test_results.json';
  saveResults(allResults.slice(0, 10), outputFile);

  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST COMPLETE');
  console.log('='.repeat(80));
  console.log(`Total videos: ${allResults.length}`);
  console.log(`Time: ${((Date.now() - startTime) / 1000).toFixed(2)}s`);
  console.log(`Output: ${outputFile}`);
  console.log('='.repeat(80));

  // Display results
  if (allResults.length > 0) {
    console.log('\n🎬 SAMPLE VIDEOS:\n');
    allResults.slice(0, 10).forEach((video, i) => {
      console.log(`${i + 1}. [${video.platform.toUpperCase()}] ${video.title}`);
      console.log(`   Views: ${video.views.toLocaleString()} | Likes: ${video.likes.toLocaleString()}`);
      console.log(`   URL: ${video.url}\n`);
    });
  } else {
    console.log('\n⚠️  No videos found. You may need to:');
    console.log('   1. Add API keys to .env file');
    console.log('   2. Adjust filter criteria in src/config.js');
    console.log('   3. Check internet connection\n');
  }

  return allResults;
}

// Run test
testScraper().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
