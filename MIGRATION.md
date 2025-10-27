# WordPress to Strapi Migration

This document provides a quick-start guide for migrating your WordPress content to Strapi.

## 🚀 Quick Start

### 1. Prerequisites

**WordPress Requirements:**
- WPGatsby plugin installed
- WPGraphQL plugin installed
- Advanced Custom Fields (ACF) plugin installed
- WPGraphQL for ACF plugin installed

**Strapi Requirements:**
- Strapi 4.x installed and running
- Content types created (see [Strapi Schema Guide](./docs/strapi-schema.md))
- API token generated with full access

**Node.js Requirements:**
- Node.js 18 or higher

### 2. Install Dependencies

```bash
npm install
```

This installs:
- `form-data` - For uploading media files to Strapi
- `dotenv` - For environment variable management

### 3. Configure Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.migration.example .env
```

Edit `.env`:

```env
WPGRAPHQL_URL=https://your-wordpress-site.com/graphql
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=your-strapi-api-token-here
```

### 4. Set Up Strapi Content Types

Create the required content types in Strapi:

```bash
# Detailed instructions in docs/strapi-schema.md
```

**Required content types:**
- Homepage (Single Type)
- Page (Collection Type)
- Post (Collection Type)
- Category (Collection Type)
- Author (Collection Type)

See the [Strapi Schema Guide](./docs/strapi-schema.md) for detailed field definitions.

### 5. Validate Setup

Before migrating, validate your configuration:

```bash
npm run validate-setup
```

This checks:
- ✅ Environment variables
- ✅ WordPress connection
- ✅ Strapi connection and authentication
- ✅ Required content types exist
- ✅ Dependencies installed

### 6. Test WordPress Connection (Optional)

```bash
npm run test-connection
```

This displays sample data from WordPress to verify the connection.

### 7. Run Dry-Run Migration

**Always test first with a dry-run:**

```bash
npm run migrate:dry-run
```

This will:
- Fetch all data from WordPress
- Show what would be migrated
- Display counts and statistics
- **NOT** make any changes to Strapi

Review the output carefully!

### 8. Run Actual Migration

If the dry-run looks good:

```bash
npm run migrate
```

The script will:
1. 📷 Upload all media files to Strapi
2. 🏷️ Create categories
3. 👤 Create authors
4. 🏠 Migrate homepage with ACF blocks
5. 📄 Migrate generic pages
6. 📝 Migrate blog posts
7. ✅ Validate results

**Progress will be displayed in real-time.**

### 9. Verify Results

After migration completes:

1. Check the migration summary in the console
2. Log into Strapi Admin at `http://localhost:1337/admin`
3. Verify content appears correctly
4. Check that media files uploaded
5. Confirm relationships (posts → authors, categories)

## 📊 What Gets Migrated

| Content Type | Includes |
|--------------|----------|
| **Media** | Images, documents, alt text, captions |
| **Homepage** | Hero, features, products, benefits, stats, testimonials, CTA |
| **Pages** | Title, slug, content, featured image, SEO |
| **Posts** | Title, slug, content, excerpt, author, categories, featured image, SEO |
| **Categories** | Name, slug, description |
| **Authors** | Name, email, bio, avatar |
| **SEO** | Meta titles, descriptions, Open Graph images |

## 🔄 Re-running the Migration

The migration script is **idempotent**, meaning you can safely run it multiple times:

- **Existing content** will be updated, not duplicated
- **New content** will be created
- **Deleted content** in WordPress will remain in Strapi (manual cleanup needed)

To re-run:

```bash
npm run migrate
```

The script uses the `wpId` field to identify existing entries.

## 🛠️ Troubleshooting

### Common Issues

**Issue**: `WPGRAPHQL_URL environment variable is required`  
**Fix**: Set the variable in `.env` file or export it before running

**Issue**: `Authentication failed (401)`  
**Fix**: Generate a new API token in Strapi Admin → Settings → API Tokens

**Issue**: `Content type not found (404)`  
**Fix**: Create the missing content type in Strapi Content-Type Builder

**Issue**: Media upload fails  
**Fix**: Ensure WordPress media URLs are publicly accessible

**Issue**: GraphQL errors about missing fields  
**Fix**: Verify all required WordPress plugins are installed and activated

### Getting Help

1. Read the [Full Migration Guide](./docs/migration-guide.md)
2. Check the [Strapi Schema Guide](./docs/strapi-schema.md)
3. Run `npm run validate-setup` to diagnose issues
4. Review the migration logs for specific error messages

## 📁 Files Added

This migration adds the following files to your project:

```
scripts/
├── migrate-wp-to-strapi.mjs   # Main migration script
├── validate-setup.mjs          # Pre-migration validation
├── test-connection.mjs         # WordPress connection tester
└── README.md                   # Scripts documentation

docs/
├── migration-guide.md          # Detailed migration guide
└── strapi-schema.md           # Strapi content type schemas

.env.migration.example          # Example environment variables
```

## 📚 Documentation

- **[Migration Guide](./docs/migration-guide.md)** - Complete guide with troubleshooting
- **[Strapi Schema](./docs/strapi-schema.md)** - Content type definitions
- **[Scripts README](./scripts/README.md)** - Script usage and examples

## 🎯 Next Steps After Migration

1. **Update Gatsby Source**
   - Switch from `gatsby-source-wordpress` to `gatsby-source-strapi`
   - Update GraphQL queries in your components

2. **Test Your Site**
   - Run `gatsby develop` to test locally
   - Verify all pages render correctly
   - Check that images load properly

3. **Update CMS Workflows**
   - Train content editors on Strapi
   - Set up user roles and permissions
   - Configure webhooks for build triggers

4. **Deploy**
   - Deploy Strapi to production
   - Update environment variables in Gatsby Cloud
   - Run production build

## ⚠️ Important Notes

- **Backup First**: Always backup your Strapi database before migration
- **Test Environment**: Test migration in a development environment first
- **Content Freeze**: Avoid editing WordPress content during migration
- **Media Files**: Large media libraries will take longer to migrate
- **Rate Limiting**: The script includes automatic retry logic for failed requests

## 🔒 Security

- Never commit `.env` files to version control
- Rotate API tokens after migration in production
- Use read-only WordPress credentials when possible
- Restrict Strapi API token permissions after migration

## 📝 License

This migration script is part of the Gatsby WordPress Homepage Starter project.

---

**Need Help?** See the [Full Migration Guide](./docs/migration-guide.md) for detailed instructions and troubleshooting.
