#!/usr/bin/env node

import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { log } from './utils.js';

/**
 * Download video from URL
 */
export async function downloadVideo(videoData, outputDir = './downloads') {
  const { url, platform, title } = videoData;

  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Sanitize filename
  const sanitizedTitle = title
    .substring(0, 50)
    .replace(/[^a-z0-9\s-]/gi, '')
    .replace(/\s+/g, '_')
    .toLowerCase();

  const filename = `${platform}_${sanitizedTitle}_${Date.now()}.mp4`;
  const filepath = path.join(outputDir, filename);

  try {
    log(platform, `Attempting to download: ${url}`);

    // Different download strategies per platform
    if (platform === 'tiktok') {
      await downloadTikTok(url, filepath);
    } else if (platform === 'youtube') {
      await downloadYouTube(url, filepath);
    } else if (platform === 'instagram') {
      await downloadInstagram(url, filepath);
    } else if (platform === 'pinterest') {
      await downloadPinterest(url, filepath);
    } else if (platform === 'facebook') {
      await downloadFacebook(url, filepath);
    } else {
      throw new Error(`Platform ${platform} download not implemented`);
    }

    log(platform, `✅ Downloaded: ${filename}`, 'success');
    return { success: true, filepath, filename };
  } catch (error) {
    log(platform, `❌ Download failed: ${error.message}`, 'error');
    return { success: false, error: error.message };
  }
}

/**
 * Download TikTok video using Playwright
 */
async function downloadTikTok(url, filepath) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Extract video URL from page
  const videoUrl = await page.evaluate(() => {
    const video = document.querySelector('video');
    return video?.src || video?.querySelector('source')?.src;
  });

  await browser.close();

  if (!videoUrl) {
    throw new Error('Could not find video URL on page');
  }

  // Download the video file
  await downloadFile(videoUrl, filepath);
}

/**
 * Download YouTube video (requires yt-dlp or similar)
 */
async function downloadYouTube(url, filepath) {
  // Use yt-dlp if available, otherwise use a fallback method
  const { exec } = await import('child_process');
  const { promisify } = await import('util');
  const execAsync = promisify(exec);

  try {
    // Try yt-dlp first
    await execAsync(`yt-dlp -f "best[height<=720]" -o "${filepath}" "${url}"`);
  } catch (error) {
    // Fallback: Use YouTube embed to get video
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    const videoUrl = await page.evaluate(() => {
      const video = document.querySelector('video');
      return video?.src;
    });

    await browser.close();

    if (videoUrl) {
      await downloadFile(videoUrl, filepath);
    } else {
      throw new Error('Could not download YouTube video. Install yt-dlp for better support.');
    }
  }
}

/**
 * Download Instagram video
 */
async function downloadInstagram(url, filepath) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  const videoUrl = await page.evaluate(() => {
    const video = document.querySelector('video');
    return video?.src || video?.querySelector('source')?.src;
  });

  await browser.close();

  if (!videoUrl) {
    throw new Error('Could not find Instagram video URL');
  }

  await downloadFile(videoUrl, filepath);
}

/**
 * Download Pinterest video
 */
async function downloadPinterest(url, filepath) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  const videoUrl = await page.evaluate(() => {
    const video = document.querySelector('video');
    return video?.src || video?.querySelector('source')?.src;
  });

  await browser.close();

  if (!videoUrl) {
    throw new Error('Could not find Pinterest video URL');
  }

  await downloadFile(videoUrl, filepath);
}

/**
 * Download Facebook video
 */
async function downloadFacebook(url, filepath) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(4000);

  const videoUrl = await page.evaluate(() => {
    const video = document.querySelector('video');
    return video?.src || video?.querySelector('source')?.src;
  });

  await browser.close();

  if (!videoUrl) {
    throw new Error('Could not find Facebook video URL');
  }

  await downloadFile(videoUrl, filepath);
}

/**
 * Download file from URL
 */
async function downloadFile(url, filepath) {
  const response = await axios({
    method: 'GET',
    url: url,
    responseType: 'stream',
    timeout: 60000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  });

  const writer = fs.createWriteStream(filepath);
  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', resolve);
    writer.on('error', reject);
  });
}

/**
 * Download multiple videos
 */
export async function downloadVideos(videos, outputDir = './downloads') {
  const results = [];

  for (const video of videos) {
    const result = await downloadVideo(video, outputDir);
    results.push({
      ...video,
      download: result,
    });

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  return results;
}
