#!/usr/bin/env node

/**
 * WordPress to Strapi Migration Script
 * 
 * This script migrates content from WordPress to Strapi CMS.
 * See docs/wordpress-migration.md for detailed usage instructions.
 * 
 * Usage:
 *   node scripts/migrate-wordpress-to-strapi.js <wordpress-export.xml> [--dry-run]
 * 
 * Environment Variables:
 *   STRAPI_API_URL - Your Strapi API URL (e.g., http://localhost:1337)
 *   STRAPI_API_TOKEN - Your Strapi API token
 * 
 * Examples:
 *   # Dry run (preview without making changes)
 *   node scripts/migrate-wordpress-to-strapi.js ./export.xml --dry-run
 * 
 *   # Full migration
 *   STRAPI_API_TOKEN=your_token node scripts/migrate-wordpress-to-strapi.js ./export.xml
 */

const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const xml2js = require('xml2js');

// Configuration
const CONFIG = {
  strapiUrl: process.env.STRAPI_API_URL || 'http://localhost:1337',
  strapiToken: process.env.STRAPI_API_TOKEN,
  wordpressExportPath: process.argv[2] || './wordpress-export.xml',
  mediaDownloadPath: './downloaded-media',
  dryRun: process.argv.includes('--dry-run'),
};

// Validate configuration
if (!CONFIG.strapiToken) {
  console.error('❌ Error: STRAPI_API_TOKEN environment variable is required');
  console.error('   Set it with: export STRAPI_API_TOKEN=your_token_here');
  process.exit(1);
}

if (!CONFIG.wordpressExportPath || !process.argv[2]) {
  console.error('❌ Error: WordPress export file path is required');
  console.error('   Usage: node scripts/migrate-wordpress-to-strapi.js <export-file.xml>');
  process.exit(1);
}

// Strapi API client
const strapiClient = axios.create({
  baseURL: CONFIG.strapiUrl,
  headers: {
    Authorization: `Bearer ${CONFIG.strapiToken}`,
  },
});

/**
 * Download media file from URL
 */
async function downloadMedia(url, filename) {
  const filepath = path.join(CONFIG.mediaDownloadPath, filename);
  
  if (!fs.existsSync(CONFIG.mediaDownloadPath)) {
    fs.mkdirSync(CONFIG.mediaDownloadPath, { recursive: true });
  }

  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream',
  });

  return new Promise((resolve, reject) => {
    const writer = fs.createWriteStream(filepath);
    response.data.pipe(writer);
    writer.on('finish', () => resolve(filepath));
    writer.on('error', reject);
  });
}

/**
 * Upload media to Strapi
 */
async function uploadToStrapi(filepath) {
  const form = new FormData();
  form.append('files', fs.createReadStream(filepath));

  const response = await strapiClient.post('/api/upload', form, {
    headers: form.getHeaders(),
  });

  return response.data[0];
}

/**
 * Transform HTML content for Strapi
 */
function transformContent(html) {
  if (!html) return '';
  
  let content = html;
  
  // Remove WordPress shortcodes
  content = content.replace(/\[caption[^\]]*\](.*?)\[\/caption\]/g, '$1');
  content = content.replace(/\[gallery[^\]]*\]/g, '');
  
  // Clean up HTML
  content = content.replace(/<p>&nbsp;<\/p>/g, '');
  content = content.replace(/\r\n/g, '\n');
  
  return content;
}

/**
 * Parse WordPress XML export
 */
async function parseWordPressExport(filepath) {
  const xml = fs.readFileSync(filepath, 'utf-8');
  const parser = new xml2js.Parser();
  const result = await parser.parseStringPromise(xml);
  
  const channel = result.rss.channel[0];
  const items = channel.item || [];
  
  return items;
}

/**
 * Migrate a blog post
 */
async function migrateBlogPost(item, mediaMap) {
  const title = item.title[0];
  const content = item['content:encoded'] ? item['content:encoded'][0] : '';
  const excerpt = item['excerpt:encoded'] ? item['excerpt:encoded'][0] : '';
  const slug = item['wp:post_name'] ? item['wp:post_name'][0] : '';
  const publishedDate = item.pubDate ? new Date(item.pubDate[0]) : new Date();
  
  // Get featured image
  let imageId = null;
  const postMeta = item['wp:postmeta'] || [];
  for (const meta of postMeta) {
    if (meta['wp:meta_key'][0] === '_thumbnail_id') {
      const attachmentId = meta['wp:meta_value'][0];
      imageId = mediaMap.get(attachmentId);
    }
  }
  
  const postData = {
    data: {
      title,
      slug,
      content: transformContent(content),
      excerpt: transformContent(excerpt),
      publishedDate: publishedDate.toISOString(),
      image: imageId,
    },
  };
  
  if (CONFIG.dryRun) {
    console.log('Would create post:', title);
    return null;
  }
  
  try {
    const response = await strapiClient.post('/api/blog-posts', postData);
    
    // Publish the post
    await strapiClient.put(`/api/blog-posts/${response.data.data.id}`, {
      data: { publishedAt: new Date().toISOString() },
    });
    
    console.log('✅ Migrated post:', title);
    return response.data.data;
  } catch (error) {
    console.error('❌ Failed to migrate post:', title, error.message);
    return null;
  }
}

/**
 * Migrate media
 */
async function migrateMedia(items) {
  const mediaMap = new Map();
  
  for (const item of items) {
    const postType = item['wp:post_type'] ? item['wp:post_type'][0] : '';
    
    if (postType !== 'attachment') continue;
    
    const wpId = item['wp:post_id'][0];
    const url = item['wp:attachment_url'] ? item['wp:attachment_url'][0] : null;
    
    if (!url) continue;
    
    const filename = path.basename(url);
    
    try {
      console.log('Downloading:', filename);
      const filepath = await downloadMedia(url, filename);
      
      if (!CONFIG.dryRun) {
        console.log('Uploading to Strapi:', filename);
        const uploaded = await uploadToStrapi(filepath);
        mediaMap.set(wpId, uploaded.id);
        console.log('✅ Migrated media:', filename);
      }
    } catch (error) {
      console.error('❌ Failed to migrate media:', filename, error.message);
    }
  }
  
  return mediaMap;
}

/**
 * Main migration function
 */
async function migrate() {
  console.log('🚀 Starting WordPress to Strapi migration...\n');
  
  if (CONFIG.dryRun) {
    console.log('⚠️  DRY RUN MODE - No changes will be made\n');
  }
  
  // Check if export file exists
  if (!fs.existsSync(CONFIG.wordpressExportPath)) {
    console.error('❌ WordPress export file not found:', CONFIG.wordpressExportPath);
    process.exit(1);
  }
  
  // Parse WordPress export
  console.log('📖 Parsing WordPress export...');
  const items = await parseWordPressExport(CONFIG.wordpressExportPath);
  console.log(`Found ${items.length} items\n`);
  
  // Migrate media
  console.log('🖼️  Migrating media...');
  const mediaMap = await migrateMedia(items);
  console.log(`Migrated ${mediaMap.size} media files\n`);
  
  // Migrate blog posts
  console.log('📝 Migrating blog posts...');
  let postCount = 0;
  
  for (const item of items) {
    const postType = item['wp:post_type'] ? item['wp:post_type'][0] : '';
    const status = item['wp:status'] ? item['wp:status'][0] : '';
    
    if (postType === 'post' && status === 'publish') {
      await migrateBlogPost(item, mediaMap);
      postCount++;
    }
  }
  
  console.log(`\n✅ Migration complete! Migrated ${postCount} blog posts.`);
  
  // Generate report
  console.log('\n📊 Migration Report:');
  console.log(`- Total items: ${items.length}`);
  console.log(`- Media migrated: ${mediaMap.size}`);
  console.log(`- Blog posts migrated: ${postCount}`);
  console.log('\n⚠️  Next steps:');
  console.log('1. Review migrated content in Strapi admin');
  console.log('2. Update Gatsby environment variables');
  console.log('3. Test your Gatsby site with Strapi');
}

// Run migration
migrate().catch((error) => {
  console.error('❌ Migration failed:', error);
  process.exit(1);
});
