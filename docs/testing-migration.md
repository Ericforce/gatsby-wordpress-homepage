# Testing the Migration Script

This guide helps you test the migration script to ensure it works correctly before running on production data.

## Test Scenarios

### 1. Basic Validation Test

**Purpose**: Verify environment and connections are working

```bash
npm run validate-setup
```

**Expected Output**:
- ✅ All environment variables detected
- ✅ WordPress GraphQL endpoint reachable
- ✅ Strapi API accessible
- ✅ Required content types exist

**What to Check**:
- No ❌ (red X) errors
- All checks pass or have acceptable warnings
- Connection speeds are reasonable

---

### 2. WordPress Connection Test

**Purpose**: Verify WordPress data is accessible

```bash
npm run test-connection
```

**Expected Output**:
- ✅ Connection successful
- List of pages from WordPress
- List of media items
- Homepage detection result

**What to Check**:
- Pages are listed correctly
- Media items are accessible
- No GraphQL errors

---

### 3. Dry-Run Migration Test

**Purpose**: Test complete migration flow without making changes

```bash
npm run migrate:dry-run
```

**Expected Output**:
```
============================================================
🚀 WordPress to Strapi Migration
============================================================

Source: https://your-wordpress-site.com/graphql
Target: http://localhost:1337

⚠️  DRY-RUN MODE - No actual changes will be made

📷 Fetching media from WordPress...
   ✓ Found 45 media items

🏠 Fetching homepage from WordPress...
   ✓ Found homepage: Homepage

📄 Fetching pages from WordPress...
   ✓ Found 8 pages

📝 Fetching blog posts from WordPress...
   ✓ Found 24 blog posts

🏷️  Fetching categories from WordPress...
   ✓ Found 5 categories

📤 Migrating media to Strapi...
   [DRY-RUN] Would upload: image1.jpg
   [DRY-RUN] Would upload: image2.jpg
   ...

============================================================
📊 MIGRATION SUMMARY
============================================================

⚠️  DRY-RUN MODE - No actual changes were made

MEDIA:
  Fetched: 45
  Created: 45
  Updated: 0
  Skipped: 0
  ✓ Total processed: 45

...

✅ Migration completed successfully!
============================================================
```

**What to Check**:
- All content types are detected
- Counts match your WordPress installation
- No errors in the output
- "DRY-RUN MODE" warning is present
- Summary shows expected numbers

---

### 4. Small-Scale Production Test

**Purpose**: Test actual migration with a subset of content

**Setup**:
1. Create a fresh Strapi instance for testing
2. Use a WordPress site with minimal content (5-10 pages, few images)
3. Or temporarily limit the GraphQL queries to fetch fewer items

```bash
npm run migrate
```

**Expected Output**:
- Similar to dry-run but without "DRY-RUN" messages
- Actual upload progress for media
- "Created" or "Updated" confirmations for each item

**What to Check**:
- [ ] All media files uploaded to Strapi
- [ ] Homepage appears in Strapi admin
- [ ] Pages are created with correct content
- [ ] Posts link to correct authors and categories
- [ ] Images are linked correctly in content
- [ ] SEO metadata is preserved
- [ ] Dynamic zone blocks are in correct order

**Verification Steps**:

1. **Check Media Library**:
   ```
   http://localhost:1337/admin/content-manager/collectionType/plugin::upload.file
   ```
   - Verify all images uploaded
   - Check file names match

2. **Check Homepage**:
   ```
   http://localhost:1337/admin/content-manager/singleType/api::homepage.homepage
   ```
   - Verify all blocks present
   - Check block order matches WordPress
   - Verify images are linked

3. **Check Pages**:
   ```
   http://localhost:1337/admin/content-manager/collectionType/api::page.page
   ```
   - Verify all pages created
   - Check slugs match WordPress
   - Verify content is complete

4. **Check Posts**:
   ```
   http://localhost:1337/admin/content-manager/collectionType/api::post.post
   ```
   - Verify all posts created
   - Check author relations
   - Check category relations
   - Verify featured images

---

### 5. Idempotency Test

**Purpose**: Verify the script can run multiple times safely

**Steps**:

1. Run migration once:
   ```bash
   npm run migrate
   ```

2. Note the summary counts (Created vs Updated)

3. Run migration again immediately:
   ```bash
   npm run migrate
   ```

4. Check the second summary:
   - "Created" should be 0 for all types
   - "Updated" should match the first run's "Created"
   - "Skipped" should be high for media (already uploaded)

**Expected Behavior**:
- No duplicate entries created
- Existing entries updated with latest data
- No errors about duplicate slugs or IDs

---

### 6. Partial Failure Recovery Test

**Purpose**: Test error handling and retry logic

**Setup**:
1. Temporarily set incorrect Strapi URL in .env
2. Run migration
3. Fix the URL mid-migration

**Expected Behavior**:
- Script shows retry attempts
- Eventually fails gracefully with error summary
- Can be re-run after fixing issue
- No partial/corrupted data in Strapi

---

### 7. Large Dataset Test

**Purpose**: Test performance with realistic data volume

**Setup**:
- Use a WordPress site with 100+ pages, posts, and media items

**What to Monitor**:
- Total migration time
- Memory usage
- Network bandwidth
- Error rate

**Expected Performance**:
- ~1-5 minutes per 100 items
- No memory leaks
- Consistent progress without hanging
- Automatic retry for failed uploads

---

## Common Test Issues

### Issue: Validation fails on content types

**Symptom**: `Content type not found (404)`

**Solution**:
1. Create missing content types in Strapi
2. Follow [Strapi Schema Guide](./strapi-schema.md)
3. Restart Strapi
4. Re-run validation

### Issue: Media uploads fail

**Symptom**: `Failed to upload media: ECONNREFUSED`

**Solution**:
1. Verify media URLs are publicly accessible
2. Check firewall/network settings
3. Test downloading a media URL directly:
   ```bash
   curl -I https://your-site.com/wp-content/uploads/image.jpg
   ```

### Issue: GraphQL errors

**Symptom**: `GraphQL Errors: Field 'xyz' doesn't exist`

**Solution**:
1. Check that all WordPress plugins are installed
2. Verify ACF fields are exposed to GraphQL
3. Update GraphQL schema in WordPress:
   - Go to GraphQL → Settings
   - Click "Clear Cache" or "Refresh Schema"

### Issue: Slow performance

**Symptom**: Migration takes too long

**Solutions**:
1. Check network latency between machines
2. Run migration on same network as WordPress/Strapi
3. Consider batching (see Migration Guide)
4. Verify no rate limiting on WordPress

### Issue: Duplicate entries after rerun

**Symptom**: Multiple entries with same content

**Possible Causes**:
1. `wpId` field not created in Strapi content types
2. WordPress IDs changed between runs
3. Script interrupted mid-migration

**Solution**:
1. Delete duplicate entries in Strapi
2. Add `wpId` field to all content types
3. Re-run complete migration

---

## Test Checklist

Before running on production:

- [ ] `npm run validate-setup` passes
- [ ] `npm run test-connection` shows WordPress data
- [ ] `npm run migrate:dry-run` completes without errors
- [ ] Test migration on small dataset succeeds
- [ ] All content visible in Strapi admin
- [ ] Images display correctly
- [ ] Relations (authors, categories) are correct
- [ ] Re-running migration is idempotent
- [ ] SEO metadata preserved
- [ ] Homepage blocks in correct order
- [ ] Strapi database backed up before migration
- [ ] Production environment variables configured

---

## Automated Testing

For CI/CD pipelines, you can automate validation:

```bash
#!/bin/bash

# Exit on error
set -e

echo "Running migration validation..."

# Check syntax
node --check scripts/migrate-wp-to-strapi.mjs
node --check scripts/validate-setup.mjs

# Validate setup
npm run validate-setup

# Run dry-run
npm run migrate:dry-run

echo "✅ All validation checks passed!"
```

Save as `scripts/test-migration.sh` and run:

```bash
chmod +x scripts/test-migration.sh
./scripts/test-migration.sh
```

---

## Reporting Issues

When reporting migration issues, include:

1. **Environment**:
   - Node.js version: `node --version`
   - npm version: `npm --version`
   - OS: `uname -a` or Windows version

2. **Configuration**:
   - WordPress version
   - Strapi version
   - Number of items being migrated

3. **Error Output**:
   - Full console output
   - Migration summary
   - Any error stack traces

4. **Steps to Reproduce**:
   - Exact commands run
   - Any modifications made to scripts
   - WordPress plugin versions

---

**Next Steps**: Once all tests pass, proceed with the [Migration Guide](./migration-guide.md) for production migration.
