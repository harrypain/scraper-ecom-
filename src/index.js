#!/usr/bin/env node

import { scrapeTikTok, scrapeTikTokPlaywright } from './scrapers/tiktok.js';
import { scrapeYouTube, scrapeYouTubeWeb } from './scrapers/youtube.js';
import { scrapeInstagram } from './scrapers/instagram.js';
import { scrapePinterest } from './scrapers/pinterest.js';
import { scrapeDouyin } from './scrapers/douyin.js';
import { scrapeFacebook } from './scrapers/facebook.js';
import { saveResults, loadResults, mergeResults, log } from './utils.js';
import { config } from './config.js';

/**
 * Main scraper orchestrator
 */
async function main() {
  console.log('='.repeat(80));
  console.log('🎯 MAHJONG VIDEO SCRAPER');
  console.log('='.repeat(80));
  console.log('\nFilter Criteria:');
  console.log(`✅ Must contain "mahjong"`);
  console.log(`✅ ${config.minLikes}+ likes`);
  console.log(`✅ ${config.minViews}+ views`);
  console.log(`❌ Exclude brands only`);
  console.log(`❌ Exclude American Mah Jongg`);
  console.log('\nPlatforms: TikTok, YouTube, Instagram, Pinterest, Douyin, Facebook');
  console.log('='.repeat(80));
  console.log('');

  const allResults = [];
  const startTime = Date.now();

  // Run scrapers sequentially to avoid overwhelming resources
  const scrapers = [
    { name: 'TikTok', fn: scrapeTikTokPlaywright },
    { name: 'YouTube', fn: scrapeYouTubeWeb },
    { name: 'Instagram', fn: scrapeInstagram },
    { name: 'Pinterest', fn: scrapePinterest },
    { name: 'Douyin', fn: scrapeDouyin },
    { name: 'Facebook', fn: scrapeFacebook },
  ];

  for (const scraper of scrapers) {
    try {
      console.log(`\n${'='.repeat(80)}`);
      console.log(`Starting ${scraper.name} scraper...`);
      console.log('='.repeat(80));

      const results = await scraper.fn();
      allResults.push(...results);

      console.log(`\n${scraper.name} Results: ${results.length} videos found\n`);
    } catch (error) {
      log(scraper.name, `Fatal error: ${error.message}`, 'error');
    }
  }

  // Save results
  console.log('\n' + '='.repeat(80));
  console.log('📊 FINAL RESULTS');
  console.log('='.repeat(80));
  console.log(`\nTotal videos found: ${allResults.length}`);
  console.log(`Time elapsed: ${((Date.now() - startTime) / 1000).toFixed(2)}s`);

  // Group by platform
  const byPlatform = allResults.reduce((acc, video) => {
    acc[video.platform] = (acc[video.platform] || 0) + 1;
    return acc;
  }, {});

  console.log('\nVideos by platform:');
  for (const [platform, count] of Object.entries(byPlatform)) {
    console.log(`  ${platform}: ${count}`);
  }

  // Merge with existing results and save
  const existingResults = loadResults();
  const mergedResults = mergeResults(existingResults, allResults);
  saveResults(mergedResults);

  console.log(`\n✅ Saved ${mergedResults.length} total videos (${allResults.length} new)`);
  console.log(`📁 Output file: ${config.outputFile}\n`);

  // Show top 10 results
  if (allResults.length > 0) {
    console.log('\n' + '='.repeat(80));
    console.log('🏆 TOP 10 NEW VIDEOS');
    console.log('='.repeat(80));

    const sorted = allResults
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 10);

    sorted.forEach((video, i) => {
      console.log(`\n${i + 1}. [${video.platform.toUpperCase()}] ${video.title}`);
      console.log(`   👁️  ${video.views.toLocaleString()} views | ❤️  ${video.likes.toLocaleString()} likes`);
      console.log(`   🔗 ${video.url}`);
    });

    console.log('\n' + '='.repeat(80));
  }

  return allResults;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { main };
