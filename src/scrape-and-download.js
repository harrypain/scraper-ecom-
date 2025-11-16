#!/usr/bin/env node

/**
 * Scrape 10 videos and download them for Facebook ads
 */

import { scrapeTikTokPlaywright } from './scrapers/tiktok.js';
import { scrapeYouTubeWeb } from './scrapers/youtube.js';
import { scrapeInstagram } from './scrapers/instagram.js';
import { scrapePinterest } from './scrapers/pinterest.js';
import { downloadVideos } from './downloader.js';
import { saveResults, log } from './utils.js';
import { config } from './config.js';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log('='.repeat(80));
  console.log('🎯 MAHJONG VIDEO SCRAPER & DOWNLOADER FOR FACEBOOK ADS');
  console.log('='.repeat(80));
  console.log('\n📋 FILTER VALIDATION:');
  console.log('✅ Must contain "mahjong" keyword');
  console.log('✅ Minimum 100+ likes');
  console.log('✅ Minimum 500+ views');
  console.log('❌ Exclude American Mah Jongg content');
  console.log('❌ Exclude brand-only promotional videos');
  console.log('\n🎯 Target: 10 high-quality videos for Facebook ad inspiration');
  console.log('='.repeat(80));
  console.log('');

  const allVideos = [];
  const targetCount = 10;

  // Temporarily increase max results to ensure we get 10
  const originalMax = config.maxResultsPerPlatform;
  config.maxResultsPerPlatform = 5; // Get 5 from each platform

  // Run scrapers until we have 10 videos
  const scrapers = [
    { name: 'TikTok', fn: scrapeTikTokPlaywright },
    { name: 'YouTube', fn: scrapeYouTubeWeb },
    { name: 'Instagram', fn: scrapeInstagram },
    { name: 'Pinterest', fn: scrapePinterest },
  ];

  for (const scraper of scrapers) {
    if (allVideos.length >= targetCount) break;

    try {
      console.log(`\n${'='.repeat(80)}`);
      console.log(`🔍 Scraping ${scraper.name}...`);
      console.log('='.repeat(80));

      const results = await scraper.fn();

      if (results.length > 0) {
        allVideos.push(...results);
        console.log(`✅ ${scraper.name}: Found ${results.length} videos`);

        results.forEach((v, i) => {
          console.log(`   ${i + 1}. ${v.title.substring(0, 60)}...`);
          console.log(`      👁️  ${v.views.toLocaleString()} views | ❤️  ${v.likes.toLocaleString()} likes`);
        });
      } else {
        console.log(`⚠️  ${scraper.name}: No videos found`);
      }
    } catch (error) {
      console.error(`❌ ${scraper.name} error:`, error.message);
    }
  }

  // Restore config
  config.maxResultsPerPlatform = originalMax;

  // Limit to 10 videos
  const top10 = allVideos.slice(0, targetCount);

  console.log('\n' + '='.repeat(80));
  console.log('📊 SCRAPING COMPLETE');
  console.log('='.repeat(80));
  console.log(`Found ${top10.length} videos matching all filters\n`);

  if (top10.length === 0) {
    console.log('⚠️  No videos found. Try:');
    console.log('   1. Lowering filter thresholds in src/config.js');
    console.log('   2. Adding API keys to .env file');
    console.log('   3. Running again (platforms update frequently)');
    return;
  }

  // Save metadata
  const outputDir = './output';
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  saveResults(top10, './output/scraped_videos_metadata.json');

  // Display videos to download
  console.log('\n🎬 TOP 10 VIDEOS FOR DOWNLOAD:');
  console.log('='.repeat(80));
  top10.forEach((video, i) => {
    console.log(`\n${i + 1}. [${video.platform.toUpperCase()}] ${video.title}`);
    console.log(`   Views: ${video.views.toLocaleString()} | Likes: ${video.likes.toLocaleString()}`);
    console.log(`   URL: ${video.url}`);
  });

  // Download videos
  console.log('\n' + '='.repeat(80));
  console.log('⬇️  DOWNLOADING VIDEOS...');
  console.log('='.repeat(80));
  console.log('This may take 5-10 minutes depending on video sizes...\n');

  const downloadDir = './downloads';
  const downloadResults = await downloadVideos(top10, downloadDir);

  // Summary
  const successful = downloadResults.filter(r => r.download.success);
  const failed = downloadResults.filter(r => !r.download.success);

  console.log('\n' + '='.repeat(80));
  console.log('✅ DOWNLOAD COMPLETE');
  console.log('='.repeat(80));
  console.log(`Successfully downloaded: ${successful.length}/${top10.length} videos`);

  if (failed.length > 0) {
    console.log(`\n⚠️  Failed downloads (${failed.length}):`);
    failed.forEach((video, i) => {
      console.log(`   ${i + 1}. [${video.platform}] ${video.title.substring(0, 40)}...`);
      console.log(`      Error: ${video.download.error}`);
      console.log(`      URL: ${video.url}`);
    });
  }

  if (successful.length > 0) {
    console.log(`\n📁 Downloaded videos saved to: ${path.resolve(downloadDir)}`);
    console.log('\nFiles:');
    successful.forEach((video, i) => {
      console.log(`   ${i + 1}. ${video.download.filename}`);
    });

    // Create archive
    console.log('\n' + '='.repeat(80));
    console.log('📦 Creating ZIP archive...');
    console.log('='.repeat(80));

    try {
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);

      const archiveName = `mahjong_videos_${Date.now()}.zip`;
      const archivePath = path.join(outputDir, archiveName);

      await execAsync(`cd ${downloadDir} && zip -r ${path.resolve(archivePath)} *.mp4`);

      console.log(`\n✅ Archive created: ${archivePath}`);
      console.log(`\n📥 DOWNLOAD YOUR VIDEOS HERE:`);
      console.log(`   ${path.resolve(archivePath)}`);

      // Get file size
      const stats = fs.statSync(archivePath);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`\n📊 Archive size: ${fileSizeMB} MB`);
    } catch (error) {
      console.log('\n⚠️  Could not create ZIP archive. Videos are available in:');
      console.log(`   ${path.resolve(downloadDir)}`);
    }
  }

  // Summary report
  console.log('\n' + '='.repeat(80));
  console.log('📈 FINAL SUMMARY');
  console.log('='.repeat(80));
  console.log(`Videos scraped: ${top10.length}`);
  console.log(`Videos downloaded: ${successful.length}`);
  console.log(`Metadata saved: ./output/scraped_videos_metadata.json`);
  console.log(`Videos folder: ${path.resolve(downloadDir)}`);
  console.log('='.repeat(80));
  console.log('\n✅ Ready to share with your editing team for Facebook ad creation!\n');

  return {
    scraped: top10,
    downloaded: successful,
    failed: failed,
  };
}

// Run
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
