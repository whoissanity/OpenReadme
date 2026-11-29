/**
 * GitSkins SVG Downloader
 * Downloads all SVG sections from www.gitskins.com/api/section/*
 * Stores in public/svg-gitskin/ subfolder with descriptive names
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://www.gitskins.com/api/section';
const OUTPUT_DIR = path.join(__dirname, '../public/svg-gitskin');

// GitSkins world templates from PRO-STUDY.md
const README_WORLDS = {
  'neon-circuit': { name: 'Neon Circuit', sections: ['neon-city', 'neon-about', 'neon-card', 'neon-stack', 'neon-log', 'neon-connect'] },
  'neon-skyline': { name: 'Neon Skyline', sections: ['neon-main', 'neon-about', 'neon-card', 'neon-stack', 'neon-log', 'neon-connect'] },
  'holo-card': { name: 'Holographic Card', sections: ['holo-id', 'holo-about', 'holo-card', 'holo-stack', 'holo-log', 'holo-connect'] },
  'holo-id': { name: 'Holographic ID', sections: ['holo-main', 'holo-about', 'holo-card', 'holo-stack', 'holo-log', 'holo-connect'] },
  'aquarium': { name: 'Aquarium', sections: ['aqua-main', 'aqua-about', 'aqua-card', 'aqua-stack', 'aqua-log', 'aqua-connect'] },
  'aqua-tank': { name: 'Aqua Tank', sections: ['aqua-main', 'aqua-about', 'aqua-card', 'aqua-stack', 'aqua-log', 'aqua-connect'] },
  'solar-system': { name: 'Solar System', sections: ['solar-main', 'solar-about', 'solar-card', 'solar-stack', 'solar-log', 'solar-connect'] },
  'commit-metro': { name: 'Commit Metro', sections: ['metro-main', 'metro-about', 'metro-card', 'metro-stack', 'metro-log', 'metro-connect'] },
  'pixel-studio': { name: 'Pixel Studio', sections: ['pixel-main', 'pixel-about', 'pixel-card', 'pixel-stack', 'pixel-log', 'pixel-connect'] },
  'pixel-room': { name: 'Pixel Room', sections: ['pixel-room-main', 'pixel-room-about', 'pixel-room-card', 'pixel-room-stack', 'pixel-room-log', 'pixel-room-connect'] },
  'data-story': { name: 'Data Story', sections: ['data-main', 'data-about', 'data-card', 'data-stack', 'data-log', 'data-connect'] },
  'magazine': { name: 'Magazine', sections: ['mag-main', 'mag-about', 'mag-card', 'mag-stack', 'mag-log', 'mag-connect'] },
  'neofetch': { name: 'Neofetch', sections: ['neofetch-main', 'neofetch-about', 'neofetch-card', 'neofetch-stack', 'neofetch-log', 'neofetch-connect'] },
  'city': { name: 'City', sections: ['city-main', 'city-about', 'city-card', 'city-stack', 'city-log', 'city-connect'] },
  'portrait': { name: 'Portrait', sections: ['portrait-main', 'portrait-about', 'portrait-card', 'portrait-stack', 'portrait-log', 'portrait-connect'] },
  'repo-galaxy': { name: 'Repo Galaxy', sections: ['galaxy-main', 'galaxy-about', 'galaxy-card', 'galaxy-stack', 'galaxy-log', 'galaxy-connect'] },
  'contribution-city': { name: 'Contribution City', sections: ['city-storage-main', 'city-storage-about', 'city-storage-card', 'city-storage-stack', 'city-storage-log', 'city-storage-connect'] },
  'character-sheet': { name: 'Character Sheet', sections: ['character-main', 'character-about', 'character-card', 'character-stack', 'character-log', 'character-connect'] },
  'project-map': { name: 'Project Map', sections: ['map-main', 'map-about', 'map-card', 'map-stack', 'map-log', 'map-connect'] },
  'mag-cover': { name: 'Magazine Cover', sections: ['mag-cover-main', 'mag-cover-about', 'mag-cover-card', 'mag-cover-stack', 'mag-cover-log', 'mag-cover-connect'] },
  'page-masthead': { name: 'Page Masthead', sections: ['masthead-main', 'masthead-about', 'masthead-card', 'masthead-stack', 'masthead-log', 'masthead-connect'] },
  'terminal': { name: 'Terminal', sections: ['terminal-main', 'terminal-about', 'terminal-card', 'terminal-stack', 'terminal-log', 'terminal-connect'] },
  'system-scan': { name: 'System Scan', sections: ['system-main', 'system-about', 'system-card', 'system-stack', 'system-log', 'system-connect'] },
  'toolbox': { name: 'Toolbox', sections: ['toolbox-main', 'toolbox-about', 'toolbox-card', 'toolbox-stack', 'toolbox-log', 'toolbox-connect'] },
  'circuit-board': { name: 'Circuit Board', sections: ['circuit-main', 'circuit-about', 'circuit-card', 'circuit-stack', 'circuit-log', 'circuit-connect'] },
  'code-nature': { name: 'Code Nature', sections: ['nature-main', 'nature-about', 'nature-card', 'nature-stack', 'nature-log', 'nature-connect'] },
  'floating-lab': { name: 'Floating Lab', sections: ['lab-main', 'lab-about', 'lab-card', 'lab-stack', 'lab-log', 'lab-connect'] },
};

const USERNAMES = [
  'torvalds', 'gaearon', 'kentcdodds', 'sindresorhus', 'marcizhu',
  'mdfarid01', 'game-night', 'arcade-trail', 'aurora-signal',
  'facebook', 'google', 'microsoft', 'amazon', 'apple',
  'openai', 'anthropic', 'vercel', 'netlify', 'stripe',
  'twitter', 'github', 'nextjs', 'reactjs', 'typescript',
];

function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`✓ Created output directory: ${OUTPUT_DIR}\n`);
  }
}

/**
 * Download SVG from GitSkins API
 * @param {string} endpoint - The section endpoint (e.g., 'neon-city')
 * @param {string} username - GitHub username
 * @param {string} mode - Render mode ('dark' or 'light')
 * @returns {Promise<Object>} Download result with filename, filepath, and metadata
 */
async function downloadSVG(endpoint, username, mode = 'dark') {
  const encodedUsername = encodeURIComponent(username);
  const url = `${BASE_URL}/${endpoint}?username=${encodedUsername}&mode=${mode}`;

  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode === 200) {
        let data = '';
        let headers = '';
        let contentLength = 0;

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          // Generate filename with descriptive name and mode
          const filename = `${endpoint}-${username.replace(/[^a-z0-9]/g, '-')}-${mode}.svg`;
          const filepath = path.join(OUTPUT_DIR, filename);

          fs.writeFileSync(filepath, data);

          resolve({
            endpoint,
            username,
            mode,
            filename,
            filepath,
            size: data.length,
            symbols: (data.match(/<symbol/g) || []).length,
          });
        });
      } else {
        reject(new Error(`HTTP ${res.statusCode}: Failed to download ${url}`));
      }
    }).on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Download all GitSkins SVG sections
 * @returns {Promise<Object>} Statistics and downloaded files
 */
async function downloadAllWorlds() {
  ensureOutputDir();

  console.log('📅 GitSkins SVG Downloader\n');
  console.log(`🌐 Source: ${BASE_URL}`);
  console.log(`📁 Output: ${OUTPUT_DIR}\n`);

  const stats = {
    total: 0,
    successes: 0,
    failures: 0,
    downloadedFiles: [],
    failedDownloads: [],
  };

  const failedAttempts = [];

  // Download each world's sections for each username
  for (const [worldName, worldInfo] of Object.entries(README_WORLDS)) {
    console.log(`🔗 ${worldInfo.name} (${worldName})`);

    for (const section of worldInfo.sections) {
      for (const username of USERNAMES) {
        stats.total++;

        try {
          const result = await downloadSVG(section, username);
          stats.successes++;
          stats.downloadedFiles.push(result);
          console.log(`  ✓ ${section}/${username} → ${result.filename} (${formatBytes(result.size)})`);

          // Small delay to be nice to server
          await new Promise(resolve => setTimeout(resolve, 50));
        } catch (error) {
          stats.failures++;
          failedAttempts.push({ section, username, error: error.message });
          console.error(`  ✗ ${section}/${username} → ${error.message}`);
        }
      }
    }
  }

  // Print summary
  console.log('\n\n📊 Download Summary:');
  console.log(`  Total requests: ${stats.total}`);
  console.log(`  ✅ Successfully downloaded: ${stats.successes}`);
  console.log(`  ❌ Failed: ${stats.failures}`);
  console.log(`  📁 Total SVG files: ${stats.downloadedFiles.length}`);
  console.log(`\n📁 Files saved to: ${OUTPUT_DIR}`);

  // Save summary to JSON
  const summaryPath = path.join(OUTPUT_DIR, 'download-summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    totalRequests: stats.total,
    successes: stats.successes,
    failures: stats.failures,
    downloadedFiles: stats.downloadedFiles.map(f => ({
      filename: f.filename,
      size: f.size,
      symbols: f.symbols,
      path: f.filepath,
    })),
    failedAttempts,
  }, null, 2));

  console.log(`\n📋 Summary saved to: ${summaryPath}`);

  return stats;
}

/**
 * Format bytes to human-readable string

 * @param {number} bytes - Number of bytes
 * @returns {string} Formatted string (e.g., "24 KB")
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Retry failed downloads with exponential backoff
 * @param {Array} failedAttempts - Array of failed download attempts
 */
async function retryFailedDownloads(failedAttempts) {
  if (failedAttempts.length === 0) {
    console.log('\n✅ No failed downloads to retry.\n');
    return;
  }

  console.log(`\n🔄 Retrying ${failedAttempts.length} failed downloads...`);
  let retries = 0;

  for (const attempt of failedAttempts) {
    retries++;
    console.log(`\nRetry ${retries}/${failedAttempts.length}: ${attempt.section}/${attempt.username}`);

    try {
      await new Promise(resolve => setTimeout(resolve, retries * 2000)); // Exponential backoff

      const result = await downloadSVG(attempt.section, attempt.username);
      console.log(`  ✓ Success: ${result.filename}`);
      attempt.status = 'retry_success';
      attempt.result = result;
    } catch (error) {
      console.error(`  ✗ Still failing: ${error.message}`);
      attempt.status = 'retry_failure';
      attempt.error = error.message;
    }
  }
}

/**
 * Main entry point
 */
async function main() {
  try {
    const stats = await downloadAllWorlds();

    if (stats.failures > 0) {
      console.log(`\n⚠️  ${stats.failures} downloads failed. Retrying...\n`);
      await retryFailedDownloads(failedAttempts || []);

      const statsPath = path.join(OUTPUT_DIR, 'download-stats.json');
      fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));
      console.log(`\n📋 Updated stats saved to: ${statsPath}`);
    } else {
      console.log('\n✅ All downloads completed successfully!\n');
    }
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = { downloadSVG, downloadAllWorlds, formatBytes };