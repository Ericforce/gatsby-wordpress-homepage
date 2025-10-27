# Strapi Setup Guide

This guide provides detailed instructions for setting up Strapi CMS for use with the Gatsby homepage starter.

## Table of Contents

- [Installation](#installation)
- [Content Type Schemas](#content-type-schemas)
- [Component Structures](#component-structures)
- [API Configuration](#api-configuration)
- [Media Library Setup](#media-library-setup)

## Installation

### Option 1: Quick Start (SQLite)

Perfect for local development and testing:

```sh
npx create-strapi-app my-strapi-cms --quickstart
cd my-strapi-cms
npm run develop
```

This creates a Strapi project with SQLite database and opens the admin panel at `http://localhost:1337/admin`.

### Option 2: Custom Installation

For production or if you want to use a specific database:

```sh
npx create-strapi-app my-strapi-cms
```

Follow the interactive prompts to configure:
- Database type (PostgreSQL, MySQL, SQLite, MongoDB)
- Database credentials
- Admin credentials

### Option 3: Clone Existing Strapi Configuration

If you have access to a pre-configured Strapi setup:

```sh
git clone <your-strapi-repo-url> my-strapi-cms
cd my-strapi-cms
npm install
npm run develop
```

## Content Type Schemas

### 1. Homepage (Single Type)

Create a Single Type called `homepage`:

**Settings > Content-Types Builder > Create new single type**

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| title | Text (Short) | Yes | SEO page title |
| description | Text (Long) | Yes | SEO meta description |
| image | Media (Single) | No | OG/social share image |

**Add the following components (see Component Structures below):**

| Component Name | Type | Min | Max |
|----------------|------|-----|-----|
| hero | Component | 0 | 1 |
| content | Component (Repeatable) | 0 | ∞ |

The `content` field should allow multiple component types:
- Feature List
- Benefit List
- Testimonial List
- Stat List
- Product List
- Logo List
- CTA Section

### 2. Blog Post (Collection Type)

Create a Collection Type called `blog-post`:

**Settings > Content-Types Builder > Create new collection type**

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| title | Text (Short) | Yes | Post title |
| slug | UID (attached to title) | Yes | URL-friendly identifier |
| excerpt | Text (Long) | No | Short description |
| content | Rich Text (Markdown/HTML) | Yes | Post body content |
| image | Media (Single) | No | Featured image |
| author | Relation (User) | No | Many-to-one with User |
| publishedDate | Date | No | Publication date |
| category | Text (Short) | No | Post category/tag |

**Advanced Settings:**
- Enable Draft & Publish
- Set default sort: `publishedDate:desc`

### 3. Popup Form (Collection Type)

Create a Collection Type called `popup-form`:

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| title | Text (Short) | Yes | Form title |
| description | Text (Long) | No | Form description |
| formFields | JSON | Yes | Field configuration |
| displayRules | JSON | No | When to show form |
| submitUrl | Text (Short) | No | Form submission endpoint |
| successMessage | Text (Long) | No | Post-submit message |

**Example formFields JSON:**
```json
[
  {
    "name": "email",
    "type": "email",
    "label": "Email Address",
    "required": true,
    "placeholder": "you@example.com"
  },
  {
    "name": "name",
    "type": "text",
    "label": "Full Name",
    "required": true
  }
]
```

**Example displayRules JSON:**
```json
{
  "trigger": "exit-intent",
  "delay": 5000,
  "pages": ["/", "/about"],
  "showOnce": true
}
```

## Component Structures

Components are reusable content structures. Create these in **Content-Types Builder > Components**.

### Hero Component

**Category:** `sections`  
**Name:** `hero`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| heading | Text (Short) | Yes | Main headline |
| kicker | Text (Short) | No | Small text above heading |
| subhead | Text (Long) | No | Subtitle/description |
| image | Media (Single) | No | Hero image |
| links | Component (Repeatable) | No | CTA buttons (see Link component) |

### Feature Component

**Category:** `content-blocks`  
**Name:** `feature`

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| heading | Text (Short) | Yes | Feature title |
| text | Text (Long) | No | Feature description |
| image | Media (Single) | No | Feature icon/image |

### Feature List Component

**Category:** `sections`  
**Name:** `feature-list`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| kicker | Text (Short) | No |
| text | Text (Long) | No |
| content | Component (feature) | No |

### Benefit Component

**Category:** `content-blocks`  
**Name:** `benefit`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | Yes |
| text | Text (Long) | No |
| image | Media (Single) | No |

### Benefit List Component

**Category:** `sections`  
**Name:** `benefit-list`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| text | Text (Long) | No |
| content | Component (benefit) | No |

### Testimonial Component

**Category:** `content-blocks`  
**Name:** `testimonial`

| Field Name | Type | Required |
|------------|------|----------|
| quote | Text (Long) | Yes |
| source | Text (Short) | No |
| avatar | Media (Single) | No |

### Testimonial List Component

**Category:** `sections`  
**Name:** `testimonial-list`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| kicker | Text (Short) | No |
| content | Component (testimonial) | No |

### Stat Component

**Category:** `content-blocks`  
**Name:** `stat`

| Field Name | Type | Required |
|------------|------|----------|
| value | Text (Short) | Yes |
| label | Text (Short) | No |
| heading | Text (Short) | No |

### Stat List Component

**Category:** `sections`  
**Name:** `stat-list`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| kicker | Text (Short) | No |
| text | Text (Long) | No |
| content | Component (stat) | No |
| image | Media (Single) | No |
| links | Component (link) | No |

### Product Component

**Category:** `content-blocks`  
**Name:** `product`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | Yes |
| text | Text (Long) | No |
| image | Media (Single) | No |
| links | Component (link) | No |

### Product List Component

**Category:** `sections`  
**Name:** `product-list`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| kicker | Text (Short) | No |
| text | Text (Long) | No |
| content | Component (product) | No |

### Logo Component

**Category:** `content-blocks`  
**Name:** `logo`

| Field Name | Type | Required |
|------------|------|----------|
| alt | Text (Short) | Yes |
| image | Media (Single) | Yes |
| link | Text (Short) | No |

### Logo List Component

**Category:** `sections`  
**Name:** `logo-list`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| text | Text (Long) | No |
| content | Component (logo) | No |

### CTA Component

**Category:** `sections`  
**Name:** `cta`

| Field Name | Type | Required |
|------------|------|----------|
| heading | Text (Short) | No |
| kicker | Text (Short) | No |
| text | Text (Long) | No |
| image | Media (Single) | No |
| links | Component (link) | No |

### Link Component

**Category:** `elements`  
**Name:** `link`

| Field Name | Type | Required |
|------------|------|----------|
| text | Text (Short) | Yes |
| href | Text (Short) | Yes |

## API Configuration

### 1. Enable Public Access

For your Gatsby site to fetch content, you must enable public access:

1. Go to **Settings** > **Users & Permissions** > **Roles**
2. Click **Public** role
3. Under **Permissions**, enable the following:

**Homepage:**
- ✅ find
- ✅ findOne

**Blog-post:**
- ✅ find
- ✅ findOne

**Popup-form:**
- ✅ find
- ✅ findOne

4. **Save** the changes

### 2. Generate API Token

For authenticated requests (recommended for production):

1. Go to **Settings** > **API Tokens**
2. Click **Create new API Token**
3. Configure:
   - **Name:** Gatsby Frontend
   - **Description:** Read-only token for Gatsby site
   - **Token type:** Read-only
   - **Token duration:** Unlimited (or 90 days for rotation)
4. Click **Save**
5. **Copy the token immediately** (it won't be shown again)
6. Add to your Gatsby `.env` file:
   ```
   STRAPI_API_TOKEN=your_token_here
   ```

### 3. Configure CORS (for API requests)

If you're hosting Strapi separately from Gatsby:

Edit `config/middlewares.js` in your Strapi project:

```js
module.exports = [
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': ["'self'", 'data:', 'blob:', 'strapi.io'],
          'media-src': ["'self'", 'data:', 'blob:'],
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  {
    name: 'strapi::cors',
    config: {
      enabled: true,
      origin: ['http://localhost:8000', 'https://your-gatsby-domain.com'],
    },
  },
  'strapi::poweredBy',
  'strapi::logger',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
```

## Media Library Setup

### Upload Provider

By default, Strapi stores media files locally. For production, consider using a cloud provider:

- **AWS S3** - Most popular, scalable
- **Cloudinary** - Image optimization included
- **DigitalOcean Spaces** - Cost-effective S3 alternative

Install a provider plugin:

```sh
npm install @strapi/provider-upload-aws-s3
```

Configure in `config/plugins.js`:

```js
module.exports = {
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_ACCESS_SECRET,
        region: process.env.AWS_REGION,
        params: {
          Bucket: process.env.AWS_BUCKET,
        },
      },
    },
  },
};
```

### Image Optimization

Strapi automatically generates responsive image sizes. Configure in the Strapi admin:

**Settings > Media Library**

Recommended settings:
- Enable responsive image formats
- Image quality: 80-90%
- Max dimensions: 2000x2000px

## Next Steps

After setting up Strapi:

1. ✅ Create an admin user
2. ✅ Configure content types (this guide)
3. ✅ Set up API permissions
4. ✅ Generate API token
5. ✅ Add sample content (see [Editor Workflows](./editor-workflows.md))
6. ✅ Update Gatsby `.env` with Strapi URL and token
7. ✅ Test connection: `curl http://localhost:1337/api/homepage`

## Troubleshooting

### Content Types Not Appearing

If you've created content types but they're not showing in the Strapi admin:

```sh
npm run build
npm run develop
```

### API Returns Empty Data

Check that:
1. Content is **published** (not in draft)
2. Public role has `find` permissions
3. API token has correct permissions

### Build Errors

Clear Strapi cache and rebuild:

```sh
rm -rf .cache build
npm run build
npm run develop
```

For more help, see [Troubleshooting Guide](./troubleshooting.md) or the [Strapi Documentation](https://strapi.io/documentation).
