# Migration Scripts

This directory contains scripts for migrating content from WordPress to Strapi.

## WordPress to Strapi Migration

The `migrate-wordpress-to-strapi.js` script automates the migration of content from WordPress to Strapi CMS.

### Prerequisites

Before running the migration script, install the required dependencies:

```sh
npm install axios form-data xml2js cheerio
```

### Usage

```sh
node scripts/migrate-wordpress-to-strapi.js <wordpress-export.xml> [options]
```

**Options:**
- `--dry-run` - Preview the migration without making any changes

**Environment Variables:**
- `STRAPI_API_URL` - Your Strapi API URL (default: http://localhost:1337)
- `STRAPI_API_TOKEN` - Your Strapi API token (required)

### Examples

**Dry run (preview):**
```sh
STRAPI_API_TOKEN=your_token \
  node scripts/migrate-wordpress-to-strapi.js ./wordpress-export.xml --dry-run
```

**Full migration:**
```sh
STRAPI_API_TOKEN=your_token \
  node scripts/migrate-wordpress-to-strapi.js ./wordpress-export.xml
```

### What Gets Migrated

The script migrates:

✅ **Blog posts:**
- Title and slug
- Content and excerpt
- Published date
- Featured images

✅ **Media files:**
- Downloads from WordPress
- Uploads to Strapi
- Maps relationships to posts

❌ **Not migrated:**
- Homepage/ACF fields (requires custom mapping)
- Comments
- Custom post types
- WordPress-specific metadata

### Detailed Documentation

For complete migration instructions, see:
- [WordPress Migration Guide](../docs/wordpress-migration.md)

### Troubleshooting

**Error: STRAPI_API_TOKEN is required**
- Export your Strapi API token: `export STRAPI_API_TOKEN=your_token`
- Or inline: `STRAPI_API_TOKEN=your_token node scripts/...`

**Error: WordPress export file not found**
- Verify the file path is correct
- Use absolute or relative path from project root

**Error: ECONNREFUSED**
- Ensure Strapi is running: `npm run develop`
- Verify STRAPI_API_URL is correct

**Upload failures (413 error)**
- Increase Strapi upload limit in `config/plugins.js`
- Or reduce image file sizes before migration

For more help, see the [Troubleshooting Guide](../docs/troubleshooting.md).
