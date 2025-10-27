# Quick Start Guide

Get up and running with Gatsby + Strapi in minutes.

## Prerequisites

- Node.js >= 18.0.0
- Yarn or npm
- A database for Strapi (SQLite for dev, PostgreSQL/MySQL for production)

## 1. Set Up Strapi (5 minutes)

```sh
# Create a new Strapi project
npx create-strapi-app my-strapi-cms --quickstart

# Start Strapi
cd my-strapi-cms
npm run develop
```

Strapi will open at `http://localhost:1337/admin`. Create your admin account.

## 2. Configure Strapi Content Types (10 minutes)

### Quick Setup Option

Import pre-configured content types (if available):
1. Copy content type schemas to `my-strapi-cms/src/api/`
2. Restart Strapi: `npm run develop`

### Manual Setup Option

Follow the [Strapi Setup Guide](./docs/strapi-setup.md) to create:
- Homepage (Single Type)
- Blog Post (Collection Type)
- Components (Hero, Features, etc.)

### Enable API Access

1. Go to **Settings** > **Users & Permissions** > **Roles** > **Public**
2. Enable `find` and `findOne` for your content types
3. Save

### Generate API Token

1. Go to **Settings** > **API Tokens**
2. Create new token:
   - Name: "Gatsby Frontend"
   - Type: "Read-only"
   - Duration: "Unlimited"
3. Copy the token (save it somewhere safe!)

## 3. Set Up Gatsby (2 minutes)

```sh
# Clone or use this starter
npx gatsby new my-homepage https://github.com/gatsbyjs/gatsby-starter-wordpress-homepage
cd my-homepage
```

## 4. Configure Environment Variables (1 minute)

```sh
# Copy example env file
cp .env.EXAMPLE .env.development

# Edit .env.development
# Set these values:
STRAPI_API_URL=http://localhost:1337
STRAPI_API_TOKEN=your_api_token_from_step_2
```

## 5. Start Gatsby (2 minutes)

```sh
# Install dependencies (if needed)
yarn install

# Start Gatsby
yarn start
```

Visit `http://localhost:8000` to see your site!

## 6. Add Content in Strapi (5 minutes)

1. Open Strapi admin: `http://localhost:1337/admin`
2. Go to **Content Manager** > **Homepage**
3. Fill in:
   - Title
   - Description
   - Hero section
   - Add content sections
4. Click **Save** then **Publish**

Gatsby will automatically rebuild with the new content!

## Running Both Services

You'll need two terminal windows:

**Terminal 1 - Strapi:**
```sh
cd my-strapi-cms
npm run develop
```

**Terminal 2 - Gatsby:**
```sh
cd my-homepage
yarn start
```

## Next Steps

- 📖 Read the [Editor Workflows Guide](./docs/editor-workflows.md)
- 🎨 Customize the [color theme](./README.md#update-the-color-theme)
- 📝 Add a [blog](./docs/adding-a-blog.md)
- 🔧 Create [custom sections](./docs/creating-custom-sections.md)
- 🚀 [Deploy your site](./README.md#deploy-your-site)

## Troubleshooting

### Can't connect to Strapi?

```sh
# Test Strapi is running
curl http://localhost:1337/api

# Check environment variables
cat .env.development
```

### Content not appearing?

1. Check content is **published** in Strapi (not draft)
2. Verify public permissions are enabled
3. Clear Gatsby cache: `yarn clean && yarn start`

### More help?

See the [Troubleshooting Guide](./docs/troubleshooting.md).

## Migrating from WordPress?

See the [WordPress Migration Guide](./docs/wordpress-migration.md) for detailed instructions.

---

**Total time:** ~25 minutes to get everything running!
