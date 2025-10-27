# Migration Scripts

This directory contains scripts for migrating content between different CMS platforms.

## Available Scripts

### `validate-setup.mjs`

Validates that WordPress and Strapi are properly configured before migration.

**Quick Start:**

```bash
# Set environment variables in .env file
cp .env.migration.example .env
# Edit .env with your actual values

# Run validation
npm run validate-setup
```

This will check:
- ✅ Environment variables are set correctly
- ✅ WordPress GraphQL endpoint is reachable
- ✅ Strapi API is accessible with valid token
- ✅ Required Strapi content types exist
- ✅ Dependencies are installed

### `migrate-wp-to-strapi.mjs`

Migrates content from WordPress to Strapi, including pages, posts, media, and metadata.

**Quick Start:**

```bash
# Install dependencies
npm install

# Validate setup first (recommended)
npm run validate-setup

# Run dry-run to test (recommended)
npm run migrate:dry-run

# Run actual migration
npm run migrate
```

**Required Environment Variables:**

```env
WPGRAPHQL_URL=https://your-wordpress-site.com/graphql
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=your-api-token-here
```

**Features:**
- ✅ Idempotent (safe to run multiple times)
- ✅ Dry-run mode for testing
- ✅ Automatic retry with exponential backoff
- ✅ Comprehensive error handling
- ✅ Progress reporting and validation
- ✅ Preserves content relationships
- ✅ Maintains SEO metadata

**What Gets Migrated:**
- 📷 Media files (images, documents)
- 🏠 Homepage with ACF dynamic blocks
- 📄 Generic pages
- 📝 Blog posts
- 🏷️ Categories
- 👤 Authors
- 🔍 SEO metadata

**Documentation:**

For detailed usage instructions, troubleshooting, and advanced configuration, see:
[`docs/migration-guide.md`](../docs/migration-guide.md)

## Usage Examples

### Basic Migration

```bash
# Set environment variables
export WPGRAPHQL_URL="https://example.com/graphql"
export STRAPI_URL="http://localhost:1337"
export STRAPI_API_TOKEN="your-token"

# Run migration
npm run migrate
```

### Dry Run First (Recommended)

```bash
# Test without making changes
npm run migrate:dry-run

# Review the output, then run for real
npm run migrate
```

### Custom Configuration

You can also pass environment variables inline:

```bash
WPGRAPHQL_URL="https://example.com/graphql" \
STRAPI_URL="http://localhost:1337" \
STRAPI_API_TOKEN="your-token" \
npm run migrate
```

## Development

### Running Directly

```bash
# Make script executable
chmod +x scripts/migrate-wp-to-strapi.mjs

# Run with Node
node scripts/migrate-wp-to-strapi.mjs [--dry-run]

# Or run directly (Unix-like systems)
./scripts/migrate-wp-to-strapi.mjs [--dry-run]
```

### Adding Debug Output

Edit the script and add console.log statements:

```javascript
console.log('Debug:', JSON.stringify(data, null, 2));
```

### Testing Individual Functions

You can comment out parts of the `migrate()` function to test specific migrations:

```javascript
// Test only media migration
await migrateMedia(media);
// await migratePages(pages);  // commented out
```

## Troubleshooting

### Common Issues

**Problem**: `WPGRAPHQL_URL environment variable is required`
**Solution**: Set the environment variable in `.env` or export it before running

**Problem**: `Authentication failed (401)`
**Solution**: Check that your Strapi API token is correct and has full access

**Problem**: `Content type not found (404)`
**Solution**: Create the missing content types in Strapi admin

**Problem**: Media upload fails
**Solution**: Ensure WordPress media URLs are publicly accessible

### Getting Help

1. Check the [Migration Guide](../docs/migration-guide.md) for detailed troubleshooting
2. Run with `--dry-run` to diagnose issues
3. Review the migration summary for error details
4. Verify your environment variables are set correctly

## Best Practices

1. **Always test with dry-run first**
   ```bash
   npm run migrate:dry-run
   ```

2. **Back up your Strapi database before migration**
   ```bash
   # Example for SQLite
   cp strapi/.tmp/data.db strapi/.tmp/data.db.backup
   ```

3. **Run during low-traffic periods**
   - Initial migration can take several minutes
   - Avoid running during peak hours

4. **Verify results after migration**
   - Check counts in migration summary
   - Spot-check content in Strapi admin
   - Test frontend rendering

5. **Use version control**
   - Commit before migration
   - Tag successful migrations
   ```bash
   git tag -a "migration-$(date +%Y%m%d)" -m "Completed WordPress to Strapi migration"
   ```

## Extending the Script

### Adding Custom Fields

To migrate custom ACF fields not in the default setup:

1. Update the WordPress GraphQL query to include your fields
2. Add a transform function to map the data
3. Update the Strapi content type to include the fields

Example:

```javascript
// In fetchWordPressHomepage query, add your field:
customField {
  value
}

// In transformHomepage function, map it:
customField: homepage.customField?.value || null,
```

### Supporting Additional Content Types

To add support for new content types:

1. Add a fetch function (e.g., `fetchWordPressProducts()`)
2. Add a transform function (e.g., `transformProduct()`)
3. Add a migrate function (e.g., `migrateProducts()`)
4. Call it in the main `migrate()` function

### Custom Retry Logic

Adjust retry behavior by modifying the config:

```javascript
const config = {
  retryAttempts: 5,  // increase retries
  retryDelay: 2000,  // longer delay between retries
};
```

## Performance Tips

- **Batch Processing**: For 1000+ items, process in batches
- **Rate Limiting**: Add delays between requests if needed
- **Parallel Uploads**: Use `Promise.all()` for independent items (already implemented for initial data fetching)
- **Network**: Run on same network as WordPress/Strapi for faster transfers

## Security Notes

- **Never commit** `.env` files with real tokens
- **Rotate tokens** after migration in production
- **Use read-only** WordPress credentials when possible
- **Restrict token permissions** to only what's needed
- **Monitor logs** for suspicious activity during migration

## License

This script is part of the Gatsby WordPress Homepage Starter project.
See the main LICENSE file for details.
