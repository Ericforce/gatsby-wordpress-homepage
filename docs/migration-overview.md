# WordPress to Strapi Migration - Visual Overview

## 📋 Quick Reference Card

```
┌─────────────────────────────────────────────────────────────────┐
│                 WordPress → Strapi Migration                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  VALIDATE SETUP                                                 │
│  $ npm run validate-setup                                       │
│    ✓ Checks environment variables                              │
│    ✓ Tests WordPress connection                                │
│    ✓ Tests Strapi connection                                   │
│    ✓ Verifies content types exist                              │
│                                                                 │
│  DRY-RUN TEST                                                   │
│  $ npm run migrate:dry-run                                      │
│    ✓ Fetches all WordPress data                                │
│    ✓ Shows what would be migrated                              │
│    ✗ Does NOT make any changes                                 │
│                                                                 │
│  RUN MIGRATION                                                  │
│  $ npm run migrate                                              │
│    ✓ Uploads media files                                       │
│    ✓ Creates categories & authors                              │
│    ✓ Migrates homepage & pages                                 │
│    ✓ Migrates blog posts                                       │
│    ✓ Preserves all relationships                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🗺️ Migration Architecture

```
┌──────────────────┐
│   WordPress      │
│   (WPGraphQL)    │
└────────┬─────────┘
         │
         │ GraphQL Queries
         │ (fetch all content)
         ↓
┌──────────────────────────────────┐
│  Migration Script                │
│  scripts/migrate-wp-to-strapi.js │
├──────────────────────────────────┤
│  1. Fetch WordPress Data         │
│     • Pages, Posts, Media        │
│     • Categories, Authors        │
│     • ACF Fields, SEO            │
│                                  │
│  2. Transform Data               │
│     • ACF → Strapi format        │
│     • Resolve media references   │
│     • Map relationships          │
│                                  │
│  3. Upload to Strapi             │
│     • Media first                │
│     • Then content types         │
│     • Maintain relationships     │
│                                  │
│  4. Validate Results             │
│     • Compare counts             │
│     • Check relationships        │
│     • Report errors              │
└─────────┬────────────────────────┘
          │
          │ REST API
          │ (create/update entries)
          ↓
┌──────────────────┐
│     Strapi       │
│   (Database)     │
└──────────────────┘
```

## 📊 Content Type Mapping

```
WordPress                      Strapi
─────────────────────────────────────────────────────────────

📷 MediaItem                → 📷 Media (Upload Plugin)
   • sourceUrl                  • file
   • altText                    • alternativeText
   • title                      • name
   • caption                    • caption

🏠 Page (slug=homepage)     → 🏠 Homepage (Single Type)
   • homepage.hero              • content[0] (blocks.hero)
   • homepage.logoList          • content[1] (blocks.logo-list)
   • homepage.featureList       • content[2] (blocks.feature-list)
   • homepage.productList       • content[3] (blocks.product-list)
   • homepage.benefitList       • content[4] (blocks.benefit-list)
   • homepage.statList          • content[5] (blocks.stat-list)
   • homepage.testimonialList   • content[6] (blocks.testimonial-list)
   • homepage.cta               • content[7] (blocks.cta)
   • featuredImage              • image
   • seo.*                      • seo.*

📄 Page (other pages)       → 📄 Page (Collection)
   • slug                       • slug
   • title                      • title
   • content                    • html
   • page.description           • description
   • featuredImage              • image
   • seo.*                      • seo.*

📝 Post                     → 📝 Post (Collection)
   • slug                       • slug
   • title                      • title
   • content                    • content
   • excerpt                    • excerpt
   • date                       • publishedAt
   • author                     • author (relation)
   • categories                 • categories (relation)
   • featuredImage              • image
   • seo.*                      • seo.*

🏷️  Category                → 🏷️  Category (Collection)
   • slug                       • slug
   • name                       • name
   • description                • description

👤 User (author)            → 👤 Author (Collection)
   • name                       • name
   • email                      • email
   • description                • description
   • avatar.url                 • avatar
```

## 🔄 Migration Flow Diagram

```
START
  │
  ├─→ 1. Validate Setup
  │     ├─ Check env vars
  │     ├─ Test WordPress connection
  │     └─ Test Strapi connection
  │
  ├─→ 2. Fetch WordPress Data
  │     ├─ Query media items
  │     ├─ Query homepage
  │     ├─ Query pages
  │     ├─ Query posts
  │     └─ Query categories
  │
  ├─→ 3. Upload Media
  │     ├─ Download from WordPress
  │     ├─ Upload to Strapi
  │     └─ Create ID mapping (WP→Strapi)
  │
  ├─→ 4. Migrate Categories
  │     ├─ Check if exists (by wpId)
  │     └─ Create or Update
  │
  ├─→ 5. Migrate Authors
  │     ├─ Extract from posts
  │     ├─ Check if exists (by wpId)
  │     └─ Create or Update
  │
  ├─→ 6. Migrate Homepage
  │     ├─ Transform ACF blocks
  │     ├─ Resolve media references
  │     ├─ Check if exists (by wpId)
  │     └─ Create or Update
  │
  ├─→ 7. Migrate Pages
  │     ├─ Transform content
  │     ├─ Resolve media references
  │     ├─ Check if exists (by wpId)
  │     └─ Create or Update
  │
  ├─→ 8. Migrate Posts
  │     ├─ Transform content
  │     ├─ Resolve media references
  │     ├─ Link to author
  │     ├─ Link to categories
  │     ├─ Check if exists (by wpId)
  │     └─ Create or Update
  │
  ├─→ 9. Validate Results
  │     ├─ Compare counts (WP vs Strapi)
  │     ├─ Check relationships
  │     └─ Report missing items
  │
  └─→ COMPLETE
        └─ Display summary statistics
```

## 📈 Progress Indicators

During migration, you'll see:

```
📷 Fetching media from WordPress...
   ✓ Found 45 media items

📤 Migrating media to Strapi...
   ✓ Uploaded: logo.png
   ✓ Uploaded: hero-image.jpg
   ⏭️  Skipped (exists): background.png
   ❌ Failed to migrate: broken-link.jpg

🏠 Migrating homepage to Strapi...
   ✓ Created homepage: Homepage

📄 Migrating pages to Strapi...
   ✓ Created page: About Us
   ✓ Updated page: Contact
   ✓ Created page: Services

📝 Migrating blog posts to Strapi...
   ✓ Created post: Getting Started
   ✓ Created post: Advanced Tips
   ❌ Failed to migrate post: Draft Post
```

## 🎯 Success Metrics

After migration, verify these metrics:

```
┌─────────────────────────────────────────────────┐
│  Metric              │ WordPress │ Strapi       │
├──────────────────────┼───────────┼──────────────┤
│  Media Files         │     45    │     45  ✓    │
│  Pages               │      8    │      8  ✓    │
│  Blog Posts          │     24    │     24  ✓    │
│  Categories          │      5    │      5  ✓    │
│  Authors             │      3    │      3  ✓    │
└─────────────────────────────────────────────────┘

All counts match! ✅
```

## 🛠️ Troubleshooting Decision Tree

```
Migration Failed?
       │
       ├─→ Validation Error?
       │     ├─ Missing env vars? → Set in .env file
       │     ├─ Can't connect to WP? → Check WPGRAPHQL_URL
       │     └─ Can't connect to Strapi? → Check STRAPI_URL & token
       │
       ├─→ Media Upload Failed?
       │     ├─ ECONNREFUSED? → Check network/firewall
       │     ├─ 401 Unauthorized? → Regenerate API token
       │     └─ File too large? → Increase Strapi upload limit
       │
       ├─→ Content Type Not Found?
       │     ├─ 404 Error? → Create content type in Strapi
       │     └─ Missing fields? → Add fields per schema docs
       │
       ├─→ GraphQL Errors?
       │     ├─ Field doesn't exist? → Check WP plugins installed
       │     ├─ ACF fields missing? → Expose to GraphQL in WP
       │     └─ SEO fields missing? → Install Yoast SEO + WPGraphQL addon
       │
       └─→ Other Issues?
             └─ Check docs/migration-guide.md
```

## 📚 Documentation Map

```
MIGRATION.md                    ← Start here! (Quick start)
    │
    ├─→ docs/migration-guide.md       (Complete guide)
    │      └─→ Troubleshooting
    │      └─→ Advanced usage
    │      └─→ Post-migration
    │
    ├─→ docs/strapi-schema.md         (Content type schemas)
    │      └─→ Field definitions
    │      └─→ Setup instructions
    │
    ├─→ docs/testing-migration.md     (Testing guide)
    │      └─→ Test scenarios
    │      └─→ Verification steps
    │
    └─→ scripts/README.md              (Script documentation)
           └─→ Usage examples
           └─→ Best practices
```

## 🚀 Quick Command Reference

```bash
# Install dependencies
npm install

# Set up environment
cp .env.migration.example .env
# Edit .env with your values

# Validate everything is ready
npm run validate-setup

# Test WordPress connection (optional)
npm run test-connection

# Run dry-run (recommended first!)
npm run migrate:dry-run

# Run actual migration
npm run migrate
```

## 💡 Key Concepts

### Idempotency
```
First Run:        Second Run:       Third Run:
  Create            Update            Update
  ┌─────┐          ┌─────┐          ┌─────┐
  │ New │    →     │Same │    →     │Same │
  │Item │          │Item │          │Item │
  └─────┘          └─────┘          └─────┘
  
  Uses wpId field to identify existing entries
```

### Media Reference Mapping
```
WordPress ID  →  Strapi ID
─────────────────────────
    123      →     45
    124      →     46
    125      →     47
    
When migrating pages:
  WP: image: 123  →  Strapi: image: 45
```

### Dynamic Zone Ordering
```
WordPress ACF Order:
1. Hero
2. Logo List
3. Product List
4. Feature List
5. Benefit List
6. Stat List
7. Testimonial List
8. CTA

Strapi Dynamic Zone:
content[0] = Hero
content[1] = Logo List
content[2] = Product List
content[3] = Feature List
content[4] = Benefit List
content[5] = Stat List
content[6] = Testimonial List
content[7] = CTA

✓ Order preserved!
```

## ✅ Acceptance Criteria

All ticket requirements met:

- [x] Pull data from WordPress via WPGraphQL
- [x] Normalize ACF block payloads
- [x] Push to Strapi using authenticated REST calls
- [x] Upload media before linking assets
- [x] Map WordPress slugs/IDs to Strapi entries
- [x] Recreate homepage dynamic zone ordering
- [x] Clone generic pages
- [x] Port blog posts/categories/authors
- [x] Carry over SEO metadata
- [x] Include retry/error handling
- [x] Include dry-run mode
- [x] Document execution steps
- [x] Document required env vars
- [x] Add validation output
- [x] Compare counts
- [x] Identify missing records
- [x] Result in Strapi containing all content
- [x] Idempotent reruns

## 🎉 Ready to Go!

Everything is set up and ready. Follow the Quick Command Reference above to get started!

For detailed instructions, see [MIGRATION.md](../MIGRATION.md).
