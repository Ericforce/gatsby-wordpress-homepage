# Strapi Content Type Schema

This document describes the Strapi content types required for the WordPress migration.

## Overview

The migration script expects the following content types to be created in Strapi:

- **Homepage** (Single Type) - Main homepage with dynamic zones
- **Page** (Collection Type) - Generic pages
- **Post** (Collection Type) - Blog posts
- **Category** (Collection Type) - Post categories
- **Author** (Collection Type) - Post authors

## Content Types

### Homepage (Single Type)

**API ID**: `homepage`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| wpId | Number | No | WordPress ID for idempotency |
| title | Text | No | Page title |
| description | Long Text | No | Page description/excerpt |
| image | Media (Single) | No | Featured image |
| content | Dynamic Zone | No | Homepage blocks |
| seo | Component | No | SEO metadata |

#### Dynamic Zone Components

The `content` field should support these components:

##### 1. blocks.hero

| Field | Type | Notes |
|-------|------|-------|
| kicker | Text | Small text above heading |
| heading | Text | Main heading |
| subhead | Text | Subheading |
| text | Long Text | Body text |
| image | Media (Single) | Hero image |
| links | Component (Repeatable) | CTA links |

##### 2. blocks.logo-list

| Field | Type | Notes |
|-------|------|-------|
| text | Text | Section text |
| logos | Media (Multiple) | Logo images |

##### 3. blocks.feature-list

| Field | Type | Notes |
|-------|------|-------|
| kicker | Text | Section kicker |
| heading | Text | Section heading |
| text | Long Text | Section description |
| content | Component (Repeatable) | Feature items |

**Feature item component:**
- heading (Text)
- kicker (Text)
- text (Long Text)
- image (Media Single)
- links (Component Repeatable)

##### 4. blocks.product-list

| Field | Type | Notes |
|-------|------|-------|
| kicker | Text | Section kicker |
| heading | Text | Section heading |
| text | Long Text | Section description |
| content | Component (Repeatable) | Product items |

**Product item component:**
- heading (Text)
- text (Long Text)
- image (Media Single)
- links (Component Repeatable)

##### 5. blocks.benefit-list

| Field | Type | Notes |
|-------|------|-------|
| heading | Text | Section heading |
| text | Long Text | Section description |
| content | Component (Repeatable) | Benefit items |

**Benefit item component:**
- heading (Text)
- text (Long Text)
- image (Media Single)

##### 6. blocks.stat-list

| Field | Type | Notes |
|-------|------|-------|
| kicker | Text | Section kicker |
| heading | Text | Section heading |
| text | Long Text | Section description |
| image | Media (Single) | Background image |
| icon | Media (Single) | Icon image |
| links | Component (Repeatable) | CTA links |
| content | Component (Repeatable) | Stat items |

**Stat item component:**
- value (Text)
- label (Text)
- heading (Text)

##### 7. blocks.testimonial-list

| Field | Type | Notes |
|-------|------|-------|
| kicker | Text | Section kicker |
| heading | Text | Section heading |
| content | Component (Repeatable) | Testimonial items |

**Testimonial item component:**
- quote (Long Text)
- source (Text)
- avatar (Media Single)

##### 8. blocks.cta

| Field | Type | Notes |
|-------|------|-------|
| kicker | Text | CTA kicker |
| heading | Text | CTA heading |
| text | Long Text | CTA description |
| image | Media (Single) | CTA image |
| links | Component (Repeatable) | CTA buttons |

#### Link Component

Used throughout for CTAs and navigation:

| Field | Type | Notes |
|-------|------|-------|
| url | Text | Link URL |
| text | Text | Link text/label |

#### SEO Component

| Field | Type | Notes |
|-------|------|-------|
| metaTitle | Text | SEO title |
| metaDescription | Long Text | SEO description |
| shareImage | Media (Single) | Social share image |

---

### Page (Collection Type)

**API ID**: `pages`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| wpId | Number | No | WordPress ID for idempotency |
| slug | Text | Yes | URL slug (unique) |
| title | Text | Yes | Page title |
| description | Long Text | No | Page description/excerpt |
| image | Media (Single) | No | Featured image |
| html | Rich Text | No | Page content (HTML) |
| seo | Component | No | SEO metadata (reuse from Homepage) |

**Settings:**
- Enable Draft/Publish
- Enable API access (find & findOne)

---

### Post (Collection Type)

**API ID**: `posts`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| wpId | Number | No | WordPress ID for idempotency |
| slug | Text | Yes | URL slug (unique) |
| title | Text | Yes | Post title |
| content | Rich Text | No | Post content (HTML) |
| excerpt | Long Text | No | Post excerpt |
| image | Media (Single) | No | Featured image |
| author | Relation | No | Many-to-One with Author |
| categories | Relation | No | Many-to-Many with Category |
| publishedAt | DateTime | No | Original publish date |
| seo | Component | No | SEO metadata |

**Settings:**
- Enable Draft/Publish
- Enable API access (find & findOne)

---

### Category (Collection Type)

**API ID**: `categories`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| wpId | Number | No | WordPress ID for idempotency |
| name | Text | Yes | Category name |
| slug | Text | Yes | URL slug (unique) |
| description | Long Text | No | Category description |

**Relations:**
- posts (Many-to-Many with Post)

**Settings:**
- Enable Draft/Publish
- Enable API access (find & findOne)

---

### Author (Collection Type)

**API ID**: `authors`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| wpId | Number | No | WordPress ID for idempotency |
| name | Text | Yes | Author name |
| email | Email | No | Author email |
| description | Long Text | No | Author bio |
| avatar | Text | No | Avatar URL |

**Relations:**
- posts (One-to-Many with Post)

**Settings:**
- Enable Draft/Publish
- Enable API access (find & findOne)

---

## Setup Instructions

### Creating Content Types in Strapi

1. **Start Strapi** (if not already running):
   ```bash
   cd strapi
   npm run develop
   ```

2. **Access Strapi Admin**:
   - Open http://localhost:1337/admin
   - Log in with your admin credentials

3. **Create Content Types**:
   - Go to **Content-Type Builder** in the left sidebar
   - Click **Create new collection type** or **Create new single type**
   - Follow the structure defined above

### Quick Setup Tips

#### For Homepage (Single Type):

1. Click "Create new single type"
2. Name: `Homepage`, API ID: `homepage`
3. Add fields:
   - Number field: `wpId`
   - Text field: `title`
   - Long text field: `description`
   - Media field: `image` (Single image)
   - Dynamic zone: `content` (add all block components)
   - Component field: `seo` (create reusable SEO component)
4. Save

#### For Page (Collection Type):

1. Click "Create new collection type"
2. Name: `Page`, API ID: `pages`
3. Add fields as specified in table above
4. Configure settings:
   - Enable Draft/Publish system
   - Set `slug` as unique
5. Save

#### For Relations:

When setting up relations:
- **Post → Author**: Select "Relation" → Many-to-One with Author
- **Post → Categories**: Select "Relation" → Many-to-Many with Category

### Permissions

After creating content types, set permissions:

1. Go to **Settings** → **Roles** → **Public**
2. Enable read permissions (`find`, `findOne`) for:
   - Homepage
   - Pages
   - Posts
   - Categories
   - Authors
   - Upload (for media)

3. Create an **API Token** for migration:
   - Go to **Settings** → **API Tokens**
   - Click **Create new API Token**
   - Name: "Migration Script"
   - Token type: **Full access**
   - Copy the generated token

## Verification

After creating all content types, verify:

1. **Run validation script**:
   ```bash
   npm run validate-setup
   ```

2. **Check API endpoints**:
   - http://localhost:1337/api/pages
   - http://localhost:1337/api/posts
   - http://localhost:1337/api/categories
   - http://localhost:1337/api/authors

All should return `{ data: [], meta: {...} }` or similar

## Troubleshooting

### Content Type Not Found (404)

**Problem**: API returns 404 when accessing content type

**Solution**: 
1. Ensure content type is created in Content-Type Builder
2. Check API ID matches exactly (case-sensitive)
3. Restart Strapi server after creating content types

### Cannot Create Relations

**Problem**: Can't establish relations between content types

**Solution**:
1. Ensure both content types exist before creating relation
2. Use the relation field type, not a manual reference
3. Make sure relation direction is correct (One-to-Many, Many-to-Many, etc.)

### Permission Denied

**Problem**: API returns 403 Forbidden

**Solution**:
1. Check API token has correct permissions
2. Verify token is set to "Full access" type
3. Check that public role has read permissions (if needed for frontend)

### Dynamic Zone Components Missing

**Problem**: Homepage content blocks not appearing

**Solution**:
1. Create all required components in Content-Type Builder
2. Add them to the Dynamic Zone field
3. Use correct component naming: `blocks.hero`, `blocks.feature-list`, etc.

## Best Practices

1. **Use wpId field**: Always include `wpId` field for idempotency
2. **Make slugs unique**: Set unique constraint on slug fields
3. **Enable Draft/Publish**: Use Strapi's draft system for content workflow
4. **Component reusability**: Create reusable components (SEO, Link) once and reference them
5. **Test with sample data**: Create sample entries manually before running migration
6. **Backup before migration**: Export Strapi data before running migration script

## Example API Responses

### Homepage
```json
{
  "data": {
    "id": 1,
    "attributes": {
      "title": "Welcome to Our Site",
      "description": "Homepage description",
      "content": [
        {
          "__component": "blocks.hero",
          "heading": "Welcome",
          "text": "Hero text"
        }
      ]
    }
  }
}
```

### Pages
```json
{
  "data": [
    {
      "id": 1,
      "attributes": {
        "slug": "about",
        "title": "About Us",
        "html": "<p>Page content</p>"
      }
    }
  ]
}
```

## Next Steps

1. Create all content types in Strapi
2. Run validation: `npm run validate-setup`
3. Run dry-run migration: `npm run migrate:dry-run`
4. Run actual migration: `npm run migrate`
5. Verify data in Strapi admin panel

For more information, see the [Migration Guide](./migration-guide.md).
