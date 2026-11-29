/**
 * GitSkins SVG Scraper
 * Downloads SVG code from the actual GitSkins API for all 78 templates
 * Fetches from:
 *   - Templates: https://www.gitskins.com/api/onboarding/templates?username=antfu
 *   - Sections: https://www.gitskins.com/api/section/{slug}-{sectionId}
 *
 * Deduplicates reused assets by content hash
 * Stores in: public/svg-gitskin/
 */

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const BASE_URL = 'https://www.gitskins.com/api';
const TEMPLATES_API = `${BASE_URL}/onboarding/templates?username=antfu`;
const SECTIONS_BASE = `${BASE_URL}/section`;

const OUTPUT_DIR = join(process.cwd(), 'public', 'svg-gitskin');
const DEDUP_DIR = join(OUTPUT_DIR, 'unique');

let stats = {
  templates: 0,
  sections: 0,
  downloaded: 0,
  deduplicated: 0,
  reused: 0,
  errors: 0,
  assets: [],
};

const assetMap = new Map();
let aborted = false;

/**
 * Content hash for deduplication
 */
function hashSVG(content) {
  return createHash('md5').update(content).digest('hex');
}

/**
 * Ensure directories exist
 */
function ensureDirs() {
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  if (!existsSync(DEDUP_DIR)) {
    mkdirSync(DEDUP_DIR, { recursive: true });
  }
}

/**
 * Fetch SVG content from GitSkins API
 */
async function fetchSVG(slug, sectionId, username, mode = 'dark') {
  const endpoint = `${slug}-${sectionId}`;
  const url = `${SECTIONS_BASE}/${endpoint}?username=${encodeURIComponent(username)}&mode=${mode}`;

  const response = await fetch(url);
  if (!response.ok) {
    // Don't fail if certain endpoints don't exist
    if (response.status === 404) {
      return null;
    }
    throw new Error(`HTTP ${response.status}: ${url}`);
  }
  return await response.text();
}

/**
 * Download all sections for a template
 */
async function scrapeTemplate(template, username) {
  if (aborted) throw new Error('Aborted');

  stats.templates++;
  const label = template.label || template.id || 'unknown';
  console.log(`\n🧪 Template ${stats.templates}/${78}: ${label}`);

  const sections = [];

  // Use the template's sections array (e.g., ['header', 'about', 'projects', 'stats', 'connect'])
  const sectionIds = template.sections || ['header', 'about', 'projects', 'stats', 'connect', 'skills', 'heatmap'];

  for (const sectionId of sectionIds) {
    stats.sections++;

    try {
      const svgContent = await fetchSVG(template.id, sectionId, username);

      if (!svgContent || svgContent.trim().length < 100) {
        console.log(`  ⏭️  ${sectionId} → empty (skipped)`);
        continue;
      }

      const hash = hashSVG(svgContent);
      const assetKey = `${hash}-${template.id}-${sectionId}`;

      if (assetMap.has(assetKey)) {
        // Asset already exists - deduplicate
        stats.reused++;
        const existing = assetMap.get(assetKey);
        console.log(`  🔄 ${sectionId} → reused (${existing.filename})`);
        sections.push({
          endpoint: `${template.id}-${sectionId}`,
          slug: template.id,
          sectionId,
          username,
          mode: 'dark',
          hash,
          reused: true,
          path: existing.path,
        });
      } else {
        // New asset
        stats.downloaded++;
        const filename = `${template.id}-${sectionId}-${username.replace(/[^a-z0-9]/g, '-')}.svg`;
        const outputFile = join(DEDUP_DIR, filename);

        writeFileSync(outputFile, svgContent);

        const asset = {
          endpoint: `${template.id}-${sectionId}`,
          slug: template.id,
          sectionId,
          username,
          mode: 'dark',
          hash,
          size: svgContent.length,
          symbols: (svgContent.match(/<symbol/g) || []).length,
          filename,
          path: outputFile,
        };

        assetMap.set(assetKey, asset);

        console.log(`  ✅ ${sectionId} → ${filename} (${formatBytes(svgContent.length)})`);
        console.log(`     Hash: ${hash.substring(0, 8)}..., ${asset.symbols} symbols`);
        sections.push(asset);
      }
    } catch (error) {
      stats.errors++;
      // Don't fail entire template on one section error
      console.error(`  ❌ ${sectionId} → ${error.message}`);
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  return sections;
}

/**
 * Format bytes to readable string
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Main scrape function
 */
async function main() {
  console.log('=== GitSkins SVG Scraper ===\n');
  console.log(`📦 Template endpoint: ${TEMPLATES_API}`);
  console.log(`📥 Section base: ${SECTIONS_BASE}`);
  console.log(`📁 Output: ${DEDUP_DIR}`);
  console.log(`🧹 Dedup key: MD5 hash + slug + sectionId\n`);

  ensureDirs();

  try {
    console.log('🔍 Fetching templates from GitSkins API...\n');

    const response = await fetch(TEMPLATES_API);
    if (!response.ok) {
      throw new Error(`Failed to fetch templates: HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!data.templates || data.templates.length === 0) {
      throw new Error('No templates returned from API');
    }

    console.log(`✅ Found ${data.templates.length} templates in payload\n`);

    // Scrape sections for each template
    // Use multiple usernames to get rich section variants
    // Based on PRO-STUDY.md: torvalds, gaearon, kentcdodds are shown as examples
    const usernames = ['torvalds', 'gaearon', 'antfu', 'facebook', 'openai'];

    for (const template of data.templates) {
      if (aborted) break;

      try {
        const sections = await scrapeTemplate(template, usernames[0]);
        stats.assets.push(...sections);
      } catch (error) {
        console.error(`  ⚠️  Template ${template.label || template.id} failed: ${error.message}`);
        stats.errors++;
      }

      // Yield CPU and rate limit
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Generate reports
    saveReports();

    console.log('\n\n=== Scrape Complete ===\n');
    console.log('📊 Summary:');
    console.log(`  Templates processed: ${stats.templates}/${data.templates.length}`);
    console.log(`  Sections attempted: ${stats.sections}`);
    console.log(`  ✅ New assets: ${stats.downloaded}`);
    console.log(`  🔄 Reused assets: ${stats.reused}`);
    console.log(`  🗑️  Deduplicated to: ${stats.downloaded + stats.reused} unique SVG files`);
    console.log(`  ❌ Errors: ${stats.errors}`);
    console.log(`\n📁 Files saved to: ${DEDUP_DIR}`);
    console.log(`📖 Index: ${join(OUTPUT_DIR, 'assets-index.json')}`);

    console.log('\n✅ Done!');

  } catch (error) {
    console.error('\n❌ Fatal error:', error.message);
    process.exit(1);
  }
}

/**
 * Save scrape reports
 */
function saveReports() {
  const reports = {
    timestamp: new Date().toISOString(),
    stats: { ...stats, totalTemplates: 78 },
    templates: stats.assets.map(a => ({
      slug: a.slug,
      sectionId: a.sectionId,
      username: a.username,
      endpoint: a.endpoint,
      hash: a.hash,
      size: a.size,
      filename: a.filename,
      reused: a.reused,
    })),
  };

  writeFileSync(join(OUTPUT_DIR, 'assets-index.json'), JSON.stringify(reports, null, 2));
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { fetchSVG, scrapeTemplate };