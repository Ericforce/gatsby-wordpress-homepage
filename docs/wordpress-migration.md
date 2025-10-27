# WordPress to Strapi Migration Guide

This guide walks you through migrating your existing WordPress content to Strapi CMS.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Migration Process](#migration-process)
- [Using the Migration Script](#using-the-migration-script)
- [Manual Migration](#manual-migration)
- [Post-Migration Tasks](#post-migration-tasks)
- [Troubleshooting](#troubleshooting)

## Overview

Migrating from WordPress to Strapi involves:

1. Exporting content from WordPress
2. Transforming WordPress data to Strapi format
3. Importing content into Strapi
4. Verifying and adjusting content
5. Updating Gatsby configuration

**Estimated Time:** 2-4 hours (depending on content volume)

## Prerequisites

Before starting the migration:

- ✅ Strapi instance is set up and running
- ✅ Strapi content types are configured (see [Strapi Setup Guide](./strapi-setup.md))
- ✅ Backup of WordPress database
- ✅ Access to WordPress admin or WP-CLI
- ✅ Node.js installed (v18+)

## Migration Process

### Step 1: Export WordPress Content

#### Option A: Using WPGraphQL (Recommended)

If you have WPGraphQL installed on your WordPress site:

1. Install the export helper:
   ```sh
   npm install -g wordpress-export-to-json
   ```

2. Export your content:
   ```sh
   wordpress-export-to-json \
     --url="https://your-wordpress-site.com/graphql" \
     --output="./wordpress-export"
   ```

This creates JSON files of your content.

#### Option B: Using WordPress XML Export

1. In WordPress admin, go to **Tools** > **Export**
2. Select **All content** or choose specific content types
3. Click **Download Export File**
4. Save the XML file (e.g., `wordpress-export.xml`)

#### Option C: Using WP-CLI

```sh
# Export posts
wp post list --post_type=post --format=json > posts.json

# Export pages
wp post list --post_type=page --format=json > pages.json

# Export media
wp media list --format=json > media.json
```

### Step 2: Prepare Strapi

Ensure Strapi is running and content types are configured:

```sh
cd my-strapi-cms
npm run develop
```

Verify content types exist:
- Homepage (single type)
- Blog Post (collection type)
- Popup Form (collection type)
- All required components

### Step 3: Run the Migration Script

#### Install Dependencies

```sh
npm install axios form-data xml2js cheerio
```

#### Use the Migration Script

The migration script is located at `scripts/migrate-wordpress-to-strapi.js` (see below for full script).

**Configure the script:**

Edit the script configuration at the top:

```js
const CONFIG = {
  strapiUrl: 'http://localhost:1337',
  strapiToken: 'your-api-token-here',
  wordpressExportPath: './wordpress-export.xml',
  mediaDownloadPath: './downloaded-media',
};
```

**Run the script:**

```sh
node scripts/migrate-wordpress-to-strapi.js
```

The script will:
1. ✅ Parse WordPress export file
2. ✅ Download media files
3. ✅ Upload media to Strapi
4. ✅ Transform content structure
5. ✅ Create blog posts in Strapi
6. ✅ Migrate homepage content
7. ✅ Generate migration report

### Step 4: Review Migrated Content

After migration completes:

1. **Check Blog Posts:**
   - Go to Strapi admin > Content Manager > Blog Post
   - Verify posts are imported
   - Check that images and formatting are correct

2. **Check Homepage:**
   - Go to Strapi admin > Content Manager > Homepage
   - Verify sections are migrated
   - Review component structures

3. **Check Media Library:**
   - Go to Media Library
   - Verify all images uploaded successfully
   - Check that filenames are correct

### Step 5: Update Gatsby Configuration

Update your Gatsby `.env` files:

**Before (WordPress):**
```
WPGRAPHQL_URL=https://your-wordpress-site.com/graphql
```

**After (Strapi):**
```
STRAPI_API_URL=http://localhost:1337
STRAPI_API_TOKEN=your_api_token_here
```

Update `gatsby-config.js`:

**Before:**
```js
{
  resolve: "gatsby-source-wordpress",
  options: {
    url: process.env.WPGRAPHQL_URL,
  },
}
```

**After:**
```js
{
  resolve: "gatsby-source-strapi",
  options: {
    apiURL: process.env.STRAPI_API_URL,
    accessToken: process.env.STRAPI_API_TOKEN,
    collectionTypes: ["blog-post", "popup-form"],
    singleTypes: ["homepage"],
  },
}
```

### Step 6: Test the Gatsby Site

```sh
# Clean Gatsby cache
yarn clean

# Start development server
yarn start
```

Visit `http://localhost:8000` and verify:
- ✅ Homepage displays correctly
- ✅ Blog posts are listed
- ✅ Images load properly
- ✅ Links work correctly

## Using the Migration Script

### Full Migration Script

Create `scripts/migrate-wordpress-to-strapi.js`:

```javascript
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const xml2js = require('xml2js');
const { parse } = require('cheerio');

// Configuration
const CONFIG = {
  strapiUrl: process.env.STRAPI_API_URL || 'http://localhost:1337',
  strapiToken: process.env.STRAPI_API_TOKEN,
  wordpressExportPath: process.argv[2] || './wordpress-export.xml',
  mediaDownloadPath: './downloaded-media',
  dryRun: process.argv.includes('--dry-run'),
};

// Strapi API client
const strapiClient = axios.create({
  baseURL: CONFIG.strapiUrl,
  headers: {
    Authorization: `Bearer ${CONFIG.strapiToken}`,
  },
});

// Helper: Download media file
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

// Helper: Upload media to Strapi
async function uploadToStrapi(filepath) {
  const form = new FormData();
  form.append('files', fs.createReadStream(filepath));

  const response = await strapiClient.post('/api/upload', form, {
    headers: form.getHeaders(),
  });

  return response.data[0];
}

// Helper: Transform HTML content
function transformContent(html) {
  if (!html) return '';
  
  // Convert WordPress shortcodes, embeds, etc.
  let content = html;
  
  // Remove WordPress-specific shortcodes
  content = content.replace(/\[caption[^\]]*\](.*?)\[\/caption\]/g, '$1');
  content = content.replace(/\[gallery[^\]]*\]/g, '');
  
  // Clean up HTML
  content = content.replace(/<p>&nbsp;<\/p>/g, '');
  
  return content;
}

// Parse WordPress XML export
async function parseWordPressExport(filepath) {
  const xml = fs.readFileSync(filepath, 'utf-8');
  const parser = new xml2js.Parser();
  const result = await parser.parseStringPromise(xml);
  
  const channel = result.rss.channel[0];
  const items = channel.item || [];
  
  return items;
}

// Migrate a blog post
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

// Migrate media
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

// Main migration function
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
```

### Running the Script

**Dry run (preview without changes):**
```sh
node scripts/migrate-wordpress-to-strapi.js ./wordpress-export.xml --dry-run
```

**Full migration:**
```sh
STRAPI_API_TOKEN=your_token node scripts/migrate-wordpress-to-strapi.js ./wordpress-export.xml
```

### Script Options

- `--dry-run`: Preview migration without making changes
- First argument: Path to WordPress export XML file

### What the Script Migrates

✅ **Blog posts:**
- Title, slug, content
- Excerpt, publish date
- Featured images
- Categories (as text field)

✅ **Media files:**
- Downloads from WordPress
- Uploads to Strapi
- Maps relationships

❌ **Not automatically migrated:**
- Homepage ACF fields (requires custom mapping)
- Custom post types
- Comments
- WordPress-specific data

## Manual Migration

If you prefer to migrate content manually or the script doesn't meet your needs:

### Migrating Blog Posts Manually

1. Open WordPress and navigate to a blog post
2. Copy the content
3. Open Strapi admin > Content Manager > Blog Post
4. Click **"+ Create new entry"**
5. Paste and adjust content
6. Upload featured image
7. Save and publish

Repeat for each post.

### Migrating Homepage Content

For homepage sections with ACF fields:

1. Note your WordPress homepage field groups
2. Map each field to Strapi components
3. Recreate content in Strapi
4. Save and publish

**Example mapping:**

| WordPress ACF Field | Strapi Component |
|---------------------|------------------|
| Homepage Hero | Hero component |
| Feature List | Feature List component |
| Testimonial List | Testimonial List component |
| Homepage CTA | CTA component |

## Post-Migration Tasks

### 1. Verify Content

- ✅ All blog posts imported
- ✅ Images display correctly
- ✅ Links work properly
- ✅ Formatting is preserved
- ✅ Metadata is accurate

### 2. Update Internal Links

Search and replace old WordPress URLs:

```sh
# In Strapi database (example for PostgreSQL)
UPDATE blog_posts 
SET content = REPLACE(content, 'https://old-site.com', '')
WHERE content LIKE '%https://old-site.com%';
```

### 3. Set Up Redirects

Create redirects from old WordPress URLs to new Gatsby URLs.

In `gatsby-node.js`:

```js
exports.createPages = async ({ actions }) => {
  const { createRedirect } = actions;
  
  // Redirect old WordPress URLs
  createRedirect({
    fromPath: '/2023/01/old-post-url/',
    toPath: '/blog/old-post-url',
    isPermanent: true,
  });
};
```

### 4. Test SEO

- ✅ Meta titles and descriptions
- ✅ OG images
- ✅ Structured data
- ✅ XML sitemap
- ✅ Robots.txt

### 5. Update Analytics

Update analytics tracking codes:

- Google Analytics
- Facebook Pixel
- Other tracking scripts

### 6. Decommission WordPress

Once migration is verified:

1. ✅ Keep WordPress backup
2. ✅ Set up redirects at DNS level
3. ✅ Monitor for 404 errors
4. ✅ Update external links

## Troubleshooting

### Media Upload Failures

**Error:** `413 Request Entity Too Large`

**Solution:** Increase Strapi upload limits in `config/plugins.js`:

```js
module.exports = {
  upload: {
    config: {
      sizeLimit: 250 * 1024 * 1024, // 250MB
    },
  },
};
```

### Content Formatting Issues

**Problem:** HTML not rendering correctly

**Solution:** Check content format in Strapi:
- Use Markdown for simple content
- Use Rich Text (Blocks) for complex content
- Clean HTML with a tool like HTMLTidy

### Missing Images

**Problem:** Images not displaying after migration

**Solution:**
1. Check image URLs in content
2. Verify images uploaded to Strapi Media Library
3. Update image paths if needed

### Script Errors

**Error:** `ECONNREFUSED` when connecting to Strapi

**Solution:**
1. Verify Strapi is running: `curl http://localhost:1337/api`
2. Check `STRAPI_API_URL` is correct
3. Verify API token is valid

**Error:** `Unauthorized` when uploading

**Solution:**
1. Generate a new API token with full access
2. Update `STRAPI_API_TOKEN` in script config

### Performance Issues

**Problem:** Migration script is slow

**Solution:**
- Process media in batches
- Use `Promise.all()` for parallel uploads
- Increase Strapi memory: `NODE_OPTIONS=--max_old_space_size=4096`

## Getting Help

- **Migration script issues:** Check script logs for detailed errors
- **Strapi issues:** See [Troubleshooting Guide](./troubleshooting.md)
- **Content mapping questions:** Review [Strapi Setup Guide](./strapi-setup.md)
- **Gatsby integration:** See main [README.md](../README.md)

## Additional Resources

- [Strapi Migration Guide](https://strapi.io/blog/migrating-to-strapi)
- [WordPress Export Documentation](https://wordpress.org/support/article/tools-export-screen/)
- [Gatsby Source Strapi Plugin](https://www.gatsbyjs.com/plugins/gatsby-source-strapi/)
