import fs from 'fs';
import path from 'path';
import { config } from './config.js';

/**
 * Check if video passes filter criteria
 */
export function passesFilters(video) {
  const title = (video.title || '').toLowerCase();
  const description = (video.description || '').toLowerCase();
  const combinedText = `${title} ${description}`;

  // Must contain "mahjong"
  if (!combinedText.includes('mahjong')) {
    return { passed: false, reason: 'Does not contain "mahjong"' };
  }

  // Exclude American Mah Jongg
  for (const keyword of config.excludeKeywords) {
    if (combinedText.includes(keyword.toLowerCase())) {
      return { passed: false, reason: `Contains excluded keyword: ${keyword}` };
    }
  }

  // Exclude brand-only content
  const brandMatches = config.excludeBrands.filter(brand =>
    combinedText.includes(brand.toLowerCase())
  );
  if (brandMatches.length >= 2) {
    return { passed: false, reason: 'Appears to be brand-only content' };
  }

  // Check engagement metrics
  const likes = parseInt(video.likes) || 0;
  const views = parseInt(video.views) || 0;

  if (likes < config.minLikes) {
    return { passed: false, reason: `Insufficient likes: ${likes} < ${config.minLikes}` };
  }

  if (views < config.minViews) {
    return { passed: false, reason: `Insufficient views: ${views} < ${config.minViews}` };
  }

  return { passed: true, reason: 'All filters passed' };
}

/**
 * Save results to JSON file
 */
export function saveResults(results, filename = config.outputFile) {
  // Ensure output directory exists
  const dir = path.dirname(filename);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Add timestamp to each result
  const timestampedResults = results.map(r => ({
    ...r,
    scraped_at: new Date().toISOString()
  }));

  // Save to file
  fs.writeFileSync(filename, JSON.stringify(timestampedResults, null, 2));
  console.log(`✅ Saved ${results.length} videos to ${filename}`);

  return timestampedResults;
}

/**
 * Load existing results
 */
export function loadResults(filename = config.outputFile) {
  try {
    if (fs.existsSync(filename)) {
      const data = fs.readFileSync(filename, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading results:', error.message);
  }
  return [];
}

/**
 * Merge and deduplicate results
 */
export function mergeResults(existingResults, newResults) {
  const merged = [...existingResults];
  const urls = new Set(existingResults.map(r => r.url));

  for (const result of newResults) {
    if (!urls.has(result.url)) {
      merged.push(result);
      urls.add(result.url);
    }
  }

  return merged;
}

/**
 * Format number for display
 */
export function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

/**
 * Sleep function for rate limiting
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Log with timestamp
 */
export function log(platform, message, type = 'info') {
  const timestamp = new Date().toISOString();
  const emoji = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
  console.log(`${emoji} [${timestamp}] [${platform}] ${message}`);
}
