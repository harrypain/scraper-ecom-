#!/usr/bin/env node

// Quick test to verify scraping works

console.log('Starting quick test...');

import { config } from './config.js';
import { passesFilters } from './utils.js';

console.log('\nConfig loaded:');
console.log('- Min likes:', config.minLikes);
console.log('- Min views:', config.minViews);
console.log('- Keywords:', config.keywords);

// Test filter function
const testVideo = {
  title: 'Amazing mahjong tutorial',
  description: 'Learn mahjong strategy',
  likes: 150,
  views: 1000,
};

console.log('\nTesting filters with sample video:');
console.log(testVideo);

const result = passesFilters(testVideo);
console.log('\nFilter result:', result);

// Try a simple TikTok search
console.log('\n\nAttempting TikTok scrape...');

import { chromium } from 'playwright';

(async () => {
  try {
    console.log('Launching browser...');
    const browser = await chromium.launch({ headless: true });
    console.log('✅ Browser launched');

    const page = await browser.newPage();
    console.log('✅ Page created');

    const url = 'https://www.tiktok.com/search/video?q=mahjong';
    console.log(`Navigating to: ${url}`);

    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    console.log('✅ Page loaded');

    await page.waitForTimeout(3000);
    console.log('✅ Waited for content');

    const title = await page.title();
    console.log(`Page title: ${title}`);

    await browser.close();
    console.log('✅ Browser closed');

    console.log('\n✅ Quick test successful!');
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
})();
