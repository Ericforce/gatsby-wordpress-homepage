# WordPress to Strapi Migration Guide

This guide explains how to migrate your WordPress content to Strapi using the provided migration script.

## Overview

The migration script (`scripts/migrate-wp-to-strapi.mjs`) automatically transfers content from your WordPress instance to Strapi, including:

- 📷 **Media files** (images, documents)
- 🏠 **Homepage** with ACF dynamic blocks
- 📄 **Generic pages** (e.g., About, Contact)
- 📝 **Blog posts** with authors and categories
- 🏷️ **Categories and taxonomies**
- 👤 **Authors** with profiles
- 🔍 **SEO metadata** (titles, descriptions, Open Graph)

## Prerequisites

### 1. WordPress Setup

Your WordPress instance must have:

- [WPGatsby](https://wordpress.org/plugins/wp-gatsby/) plugin installed and activated
- [WPGraphQL](https://wordpress.org/plugins/wp-graphql/) plugin installed and activated
- [Advanced Custom Fields (ACF)](https://wordpress.org/plugins/advanced-custom-fields/) plugin installed
- [WPGraphQL for ACF](https://github.com/wp-graphql/wp-graphql-acf) plugin installed
- ACF field groups imported from `data/acf-field-groups.json`

### 2. Strapi Setup

Before running the migration:

1. **Install Strapi** (if not already done):
   ```bash
   npx create-strapi-app@latest strapi --quickstart
   cd strapi
   npm run develop
   ```

2. **Create an API Token**:
   - Log into Strapi Admin (`http://localhost:1337/admin`)
   - Go to Settings → API Tokens
   - Click "Create new API Token"
   - Name: "Migration Script"
   - Token type: "Full access"
   - Copy the generated token

3. **Create Content Types** in Strapi that match the WordPress structure:

   #### Homepage (Single Type)
   - `wpId` (Number, unique)
   - `title` (Text)
   - `description` (Text, long)
   - `image` (Media, single image)
   - `content` (Dynamic Zone) with components:
     - `blocks.hero` (heading, kicker, subhead, text, image, links)
     - `blocks.logo-list` (text, logos)
     - `blocks.feature-list` (kicker, heading, text, content)
     - `blocks.product-list` (kicker, heading, text, content)
     - `blocks.benefit-list` (heading, text, content)
     - `blocks.stat-list` (kicker, heading, text, image, icon, links, content)
     - `blocks.testimonial-list` (kicker, heading, content)
     - `blocks.cta` (kicker, heading, text, image, links)
   - `seo` (Component: metaTitle, metaDescription, shareImage)

   #### Page (Collection Type)
   - `wpId` (Number, unique)
   - `slug` (Text, unique, required)
   - `title` (Text, required)
   - `description` (Text, long)
   - `image` (Media, single image)
   - `html` (Rich text)
   - `seo` (Component)

   #### Post (Collection Type)
   - `wpId` (Number, unique)
   - `slug` (Text, unique, required)
   - `title` (Text, required)
   - `content` (Rich text)
   - `excerpt` (Text, long)
   - `image` (Media, single image)
   - `author` (Relation: many-to-one with Author)
   - `categories` (Relation: many-to-many with Category)
   - `seo` (Component)

   #### Category (Collection Type)
   - `wpId` (Number, unique)
   - `name` (Text, required)
   - `slug` (Text, unique, required)
   - `description` (Text, long)

   #### Author (Collection Type)
   - `wpId` (Number, unique)
   - `name` (Text, required)
   - `email` (Email)
   - `description` (Text, long)
   - `avatar` (Text, URL)

### 3. Node.js Dependencies

The script requires Node.js 18+ and the `form-data` package for media uploads:

```bash
npm install form-data
# or
yarn add form-data
```

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# WordPress GraphQL endpoint
WPGRAPHQL_URL=https://your-wordpress-site.com/graphql

# Strapi configuration
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=your-strapi-api-token-here
```

**Important**: 
- Never commit `.env` files to version control
- Keep your API token secure
- Use different tokens for development and production

## Running the Migration

### Dry Run (Recommended First)

Test the migration without making any changes:

```bash
node scripts/migrate-wp-to-strapi.mjs --dry-run
```

This will:
- ✅ Fetch all data from WordPress
- ✅ Show what would be migrated
- ✅ Display statistics and validation
- ❌ NOT create/update any Strapi entries
- ❌ NOT upload any media files

Review the dry-run output carefully to ensure everything is detected correctly.

### Full Migration

Once you're confident with the dry-run results:

```bash
node scripts/migrate-wp-to-strapi.mjs
```

## Migration Process

The script follows this order:

1. **📷 Media Migration**
   - Downloads images from WordPress
   - Uploads to Strapi media library
   - Creates a mapping of WordPress ID → Strapi ID
   - Skips already-uploaded files (idempotent)

2. **🏷️ Category Migration**
   - Migrates all post categories
   - Preserves slugs and descriptions

3. **👤 Author Migration**
   - Extracts unique authors from posts
   - Migrates author profiles and avatars

4. **🏠 Homepage Migration**
   - Transforms ACF field groups into Strapi dynamic zones
   - Preserves block ordering
   - Links media references

5. **📄 Page Migration**
   - Migrates all non-homepage pages
   - Converts WordPress content to Strapi format
   - Includes SEO metadata

6. **📝 Post Migration**
   - Migrates all blog posts
   - Links to authors and categories
   - Preserves publish dates and content

## Idempotency

The script is **idempotent**, meaning you can run it multiple times safely:

- **Media**: Checks filename; skips if already uploaded
- **Content**: Uses `wpId` field to find existing entries
- **Updates**: Updates existing entries instead of creating duplicates
- **Rollback-safe**: Each content type is migrated independently

## Error Handling

The script includes robust error handling:

- **Retry Logic**: Automatically retries failed requests (3 attempts with exponential backoff)
- **Partial Success**: Continues migration even if individual items fail
- **Error Reporting**: Lists all failures in the summary
- **Safe Failure**: Errors won't corrupt existing Strapi data

## Output & Validation

### Migration Summary

At the end, you'll see a detailed summary:

```
============================================================
📊 MIGRATION SUMMARY
============================================================

MEDIA:
  Fetched: 45
  Created: 42
  Updated: 0
  Skipped: 3
  ✓ Total processed: 45

PAGES:
  Fetched: 8
  Created: 7
  Updated: 1
  Skipped: 0
  ✓ Total processed: 8

POSTS:
  Fetched: 24
  Created: 24
  Updated: 0
  Skipped: 0
  ✓ Total processed: 24

✅ Migration completed successfully!
============================================================
```

### Validation

The script automatically validates:
- Total counts match between WordPress and Strapi
- All required media files were uploaded
- All relationships are properly linked
- No content was skipped unexpectedly

## Troubleshooting

### Common Issues

#### 1. GraphQL Errors

**Error**: `GraphQL Errors: Field 'seo' doesn't exist`

**Solution**: The SEO plugin (Yoast SEO or similar) isn't installed or not exposing fields to GraphQL. You can:
- Remove SEO-related queries from the script
- Install [WPGraphQL Yoast SEO](https://github.com/wp-graphql/wp-graphql-yoast-seo) plugin

#### 2. Authentication Failed

**Error**: `Strapi request error (401 Unauthorized)`

**Solution**: 
- Verify your `STRAPI_API_TOKEN` is correct
- Ensure the token has "Full access" permissions
- Check that Strapi is running at the specified URL

#### 3. Media Upload Failed

**Error**: `Failed to upload media: ECONNREFUSED`

**Solution**:
- Check that media URLs are publicly accessible
- Verify your network can reach WordPress media files
- For local development, ensure localhost URLs are accessible

#### 4. Missing Content Types

**Error**: `404 Not Found` when creating entries

**Solution**: Create the missing content type in Strapi:
1. Go to Content-Type Builder in Strapi Admin
2. Create the missing collection/single type
3. Add required fields (especially `wpId`)
4. Save and restart Strapi

#### 5. Relation Errors

**Error**: `Invalid relation ID`

**Solution**: Relations must be migrated in order:
- Categories before Posts
- Authors before Posts
- Media before everything that references it

The script handles this automatically, but if you manually migrated some content, delete it and re-run the full migration.

### Debug Mode

For detailed debugging, modify the script to add verbose logging:

```javascript
// Add at the top of the script
const DEBUG = true;

// Then add console.log statements where needed
if (DEBUG) console.log('Debug info:', data);
```

## Advanced Usage

### Migrating Only Specific Content

Edit the `migrate()` function to skip certain types:

```javascript
// Skip blog posts
// await migratePosts(posts);

// Skip categories
// await migrateCategories(categories);
```

### Custom Field Mappings

If your ACF fields differ from the default structure, update the transform functions:

```javascript
function transformHomepage(homepage) {
  // Add your custom field mappings here
  const data = homepage.homepage;
  
  return {
    data: {
      // ... your custom fields
    }
  };
}
```

### Batch Processing

For very large sites (1000+ items), consider batching:

```javascript
// Process media in chunks of 50
for (let i = 0; i < mediaItems.length; i += 50) {
  const batch = mediaItems.slice(i, i + 50);
  await migrateMedia(batch);
  await sleep(2000); // Rate limiting
}
```

## Post-Migration Checklist

After successful migration:

- [ ] Verify homepage displays correctly in Strapi admin
- [ ] Check that all media files uploaded successfully
- [ ] Confirm page slugs match WordPress slugs
- [ ] Test blog post links to authors and categories
- [ ] Verify SEO metadata is present
- [ ] Check that dynamic zone blocks are in correct order
- [ ] Test image references are not broken
- [ ] Confirm all pages are marked as published (if needed)
- [ ] Update your frontend to use Strapi API instead of WordPress
- [ ] Set up webhooks for content updates (optional)

## Performance Considerations

- **Initial Migration**: Expect 1-5 minutes per 100 items
- **Media Upload**: Slowest part; depends on file sizes and network speed
- **Subsequent Runs**: Much faster due to skipping existing items
- **Large Sites**: Consider running during off-peak hours

## Rollback

If you need to start over:

1. **Delete all content in Strapi**:
   ```bash
   # In Strapi admin, bulk delete all entries
   # Or reset the database
   ```

2. **Re-run migration**:
   ```bash
   node scripts/migrate-wp-to-strapi.mjs
   ```

The script will detect no existing content and perform a fresh migration.

## Support

If you encounter issues:

1. Check this documentation for common solutions
2. Run with `--dry-run` to diagnose problems
3. Review the migration summary for specific errors
4. Verify Strapi content types match the expected schema
5. Check environment variables are set correctly

## Next Steps

After successful migration:

- **Update Gatsby Source**: Configure `gatsby-source-strapi` in `gatsby-config.js`
- **Test Build**: Run `gatsby build` to ensure site builds correctly
- **Update CMS Workflows**: Train content editors on Strapi
- **Set Up Backups**: Configure regular Strapi database backups
- **Monitor Performance**: Use Gatsby Cloud or your hosting provider's monitoring

## Related Files

- `scripts/migrate-wp-to-strapi.mjs` - Main migration script
- `data/acf-field-groups.json` - WordPress ACF field definitions
- `gatsby-node.js` - Reference for WordPress data structure
- `.env.EXAMPLE` - Environment variable template
