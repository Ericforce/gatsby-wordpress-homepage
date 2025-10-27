<a href="https://www.gatsbyjs.com">
  <img alt="Gatsby" src="https://www.gatsbyjs.com/Gatsby-Monogram.svg" width="60" />
</a>

# Gatsby Strapi Homepage Starter

Create a homepage using Gatsby and Strapi CMS. This starter demonstrates how to use Strapi as a headless CMS to build a customizable homepage with your own visual branding.

[View the Demo](https://gatsbywordpresshomepage.gatsbyjs.io/)

**Note:**
This version of the homepage starter is written in JavaScript. A TypeScript version is also available on [GitHub](https://github.com/gatsbyjs/gatsby-starter-wordpress-homepage-ts).

## Architecture Overview

This project consists of two main services:

1. **Strapi CMS** - A headless CMS for managing content (homepage sections, blog posts, forms)
2. **Gatsby Frontend** - A static site generator that builds your site from Strapi content

Both services run independently and communicate via Strapi's REST or GraphQL API.

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- Yarn or npm
- PostgreSQL, MySQL, SQLite, or MongoDB (for Strapi database)

### 1. Set up Strapi CMS

First, you'll need to set up a Strapi instance. You can either:

- **Run Strapi locally** (recommended for development)
- **Use an existing Strapi instance**
- **Deploy Strapi to a hosting provider**

#### Running Strapi Locally

```sh
# Clone or create a new Strapi project
npx create-strapi-app my-strapi-cms --quickstart

# Start Strapi (default port 1337)
cd my-strapi-cms
npm run develop
```

Strapi will open at `http://localhost:1337/admin`. Create your admin user when prompted.

#### Configure Strapi Content Types

After Strapi is running, you'll need to create the following content types via the Strapi admin panel:

**Content Types to Create:**

1. **Homepage** (Single Type)
   - Title (Text)
   - Description (Text)
   - Image (Media)
   - Hero Section (Component)
   - Features (Components - Repeatable)
   - Benefits (Components - Repeatable)
   - Testimonials (Components - Repeatable)
   - Stats (Components - Repeatable)
   - CTA Section (Component)

2. **Blog Post** (Collection Type)
   - Title (Text)
   - Slug (UID)
   - Excerpt (Text)
   - Content (Rich Text)
   - Image (Media)
   - Author (Relation to User)
   - Published Date (Date)

3. **Popup Form** (Collection Type)
   - Title (Text)
   - Description (Text)
   - Form Fields (JSON or Components)
   - Display Rules (JSON)

See [docs/strapi-setup.md](./docs/strapi-setup.md) for detailed content type schemas and component structures.

#### Configure Strapi API Permissions

In the Strapi admin:

1. Go to **Settings** > **Users & Permissions** > **Roles** > **Public**
2. Enable the following permissions for public access:
   - **Homepage**: `find`, `findOne`
   - **Blog-post**: `find`, `findOne`
   - **Popup-form**: `find`, `findOne`
3. Save the changes

### 2. Set up the Gatsby Frontend

1. **Create a Gatsby site**

   Use the Gatsby CLI to get started locally:

   ```sh
   npx gatsby new my-homepage https://github.com/gatsbyjs/gatsby-starter-wordpress-homepage
   cd my-homepage
   ```

2. **Configure environment variables**

   Create `.env.development` and `.env.production` files in your Gatsby project root:

   ```sh
   cp .env.EXAMPLE .env.development
   ```

   Update the variables with your Strapi details:

   ```
   STRAPI_API_URL=http://localhost:1337
   STRAPI_API_TOKEN=your_api_token_here
   ```

   To generate an API token in Strapi:
   - Go to **Settings** > **API Tokens** > **Create new API Token**
   - Name: "Gatsby Frontend"
   - Token type: "Read-only"
   - Token duration: "Unlimited"
   - Copy the generated token

3. **Start developing**

   Make sure Strapi is running, then start the Gatsby development server:

   ```sh
   yarn start
   ```

   Your site should now be running at <http://localhost:8000>

4. **Open the source code and start editing**

   Edit content in Strapi CMS, and Gatsby will automatically rebuild the affected pages.

## Running Both Services

For local development, you'll need to run both Strapi and Gatsby:

```sh
# Terminal 1 - Run Strapi
cd my-strapi-cms
npm run develop

# Terminal 2 - Run Gatsby
cd my-homepage
yarn start
```

**Pro Tip:** Use a tool like [concurrently](https://www.npmjs.com/package/concurrently) to run both services with a single command:

```json
{
  "scripts": {
    "dev": "concurrently \"cd ../my-strapi-cms && npm run develop\" \"gatsby develop\""
  }
}
```

## Migrating from WordPress

If you're migrating from a WordPress site, see the [Migration Guide](./docs/wordpress-migration.md) for detailed instructions on using the WordPress-to-Strapi migration script.

**Quick migration steps:**

1. Export your WordPress content via WP-CLI or the WordPress admin
2. Run the migration script: `node scripts/migrate-wordpress-to-strapi.js`
3. Review and verify the migrated content in Strapi
4. Update your Gatsby environment variables to point to Strapi

See [docs/wordpress-migration.md](./docs/wordpress-migration.md) for complete details.

## Deploy Your Site

### Deploy Strapi

Strapi can be deployed to various platforms:

- [Strapi Cloud](https://strapi.io/cloud)
- [Heroku](https://strapi.io/documentation/developer-docs/latest/setup-deployment-guides/deployment/hosting-guides/heroku.html)
- [AWS](https://strapi.io/documentation/developer-docs/latest/setup-deployment-guides/deployment/hosting-guides/amazon-aws.html)
- [DigitalOcean](https://strapi.io/documentation/developer-docs/latest/setup-deployment-guides/deployment/hosting-guides/digitalocean.html)
- Any VPS with Node.js support

**Important:** Make sure to:
1. Use a production database (PostgreSQL recommended)
2. Set `NODE_ENV=production`
3. Configure proper environment variables
4. Set up SSL/HTTPS
5. Configure CORS to allow your Gatsby domain

### Deploy Gatsby

Once Strapi is deployed and accessible, deploy your Gatsby site to [Gatsby Cloud](https://gatsbyjs.com/products/cloud):

1. Push your local site to a new repo in either GitHub, GitLab, or Bitbucket
2. Log into your [Gatsby Cloud Dashboard][] and click on **Add a site**
3. Use the **Import from a Git repository** option to find your site
4. Add the environment variables from your `.env.production` file to Gatsby Cloud during setup:
   - `STRAPI_API_URL` - Your production Strapi URL
   - `STRAPI_API_TOKEN` - Your production API token
5. Click **Build site** and your site should start building

For a more detailed walkthrough, see the tutorial on how to [build your site with Gatsby Cloud][tutorial].

[gatsby cloud dashboard]: https://gatsbyjs.com/dashboard
[tutorial]: https://www.gatsbyjs.com/docs/tutorial/part-1/#build-your-site-with-gatsby-cloud

### Setting up Gatsby Cloud Preview

To enable live preview in Gatsby Cloud:

1. In your Strapi admin, install the [Gatsby Preview plugin](https://market.strapi.io/plugins/strapi-plugin-gatsby-preview)
2. Configure the plugin with your Gatsby Cloud webhook URL
3. Follow the [Gatsby Cloud Preview documentation](https://support.gatsbyjs.com/hc/en-us/articles/360056720091-Preview-Setup)

## What's Included?

```sh
├── README.md
├── gatsby-config.js
├── gatsby-node.js
├── src
│   ├── components
│   ├── pages
│   ├── templates
│   ├── colors.css.ts
│   ├── styles.css.ts
│   └── theme.css.ts
├── docs
│   ├── strapi-setup.md
│   ├── editor-workflows.md
│   ├── wordpress-migration.md
│   └── troubleshooting.md
└── .env.EXAMPLE
```

1. **`gatsby-config.js`**: [Gatsby config][] file that includes the Strapi source plugin and other required plugins.
2. **`gatsby-node.js`**: [Gatsby Node][] config file that creates an abstract data model for the homepage content.
3. **`src/`**: The source directory for the starter, including pages, components, and [Vanilla Extract][] files for styling.
4. **`docs/`**: Detailed documentation for setup, workflows, and troubleshooting.

[gatsby config]: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-config/
[gatsby node]: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-node/
[vanilla extract]: https://vanilla-extract.style/

## Editor Workflows

For detailed information on managing content in Strapi, see:

- [Editor Workflows Guide](./docs/editor-workflows.md) - Managing homepage sections, blog posts, and forms
- [Strapi Setup Guide](./docs/strapi-setup.md) - Content type schemas and configuration

## How To

### Update the Color Theme

To update the colors used in this starter, edit the `src/colors.css.ts` file:

```ts
// src/colors.css.ts
export const colors = {
  background: "#fff",
  text: "#004ca3",
  primary: "#004ca3",
  muted: "#f5fcff",
  active: "#001d3d",
  black: "#000",
}
```

If you'd like to add additional colors, add additional keys to this object.
This file is imported into `src/theme.css.ts` and creates CSS custom properties, that can be imported and used in other `.css.ts` files.

### Add Your Logo

![Logo](./docs/images/logo.png)

Replace the `src/components/brand-logo.js` component with your own brand logo.
If you have an SVG version, it can be rendered inline as a React component, following the example in this file.

Using an inline SVG for the logo allows it to pick up the colors used in CSS, which is how the logo colors are inverted for the mobile menu.

If you prefer to use an image, use the [`StaticImage`](https://www.gatsbyjs.com/docs/reference/built-in-components/gatsby-plugin-image/#staticimage) component from `gatsby-plugin-image` in place of the SVG in this file.

### Customize Headings, Buttons, and Other Styles

![Headings & Buttons](./docs/images/headings-buttons.png)

To further customize the look and feel of the homepage, edit the UI components in `src/components/ui.js` and styles in `src/components/ui.css.ts`.

### Customize Section Components

To customize any of the sections of the homepage, edit the relevant component in `src/components`.
Most of the styles for these components are handled with shared UI components in `src/components/ui.js`.

### Create Custom Section Components

To create a new type of section in your homepage, you'll want to create a new section component, using the existing components as an example.

See the [Creating Custom Sections Guide](./docs/creating-custom-sections.md) for detailed instructions.

## Troubleshooting

### Strapi Connection Issues

If Gatsby can't connect to Strapi:

1. Verify Strapi is running: `curl http://localhost:1337/api`
2. Check your `STRAPI_API_URL` in `.env.development`
3. Verify the API token is valid in Strapi Settings > API Tokens
4. Check that public permissions are enabled for your content types

### Clearing Caches

If you're seeing stale content or build errors:

**Clear Gatsby cache:**
```sh
yarn clean && yarn start
```

**Clear Strapi cache:**
```sh
# In your Strapi directory
npm run strapi cache clear
# Or manually delete .cache folder
rm -rf .cache
```

**Regenerate Strapi API Token:**
1. Go to Settings > API Tokens in Strapi admin
2. Delete the old token
3. Create a new token with the same permissions
4. Update your Gatsby `.env` files

### Content Not Appearing

If content from Strapi isn't showing on your Gatsby site:

1. Verify the content is published in Strapi (not in draft state)
2. Check that the public role has `find` and `findOne` permissions
3. Clear Gatsby cache: `yarn clean`
4. Check the GraphiQL explorer at `http://localhost:8000/___graphql`

### Build Errors After Schema Changes

If you've made changes to the Strapi content types or Gatsby schema:

```sh
yarn clean && yarn start
```

For more troubleshooting help, see [docs/troubleshooting.md](./docs/troubleshooting.md).

---

## 🎓 Learning Gatsby

Looking for more guidance? Full documentation for Gatsby lives [on the website](https://www.gatsbyjs.com/). Here are some places to start:

- **For most developers, we recommend starting with our [in-depth tutorial for creating a site with Gatsby](https://www.gatsbyjs.com/tutorial/).** It starts with zero assumptions about your level of ability and walks through every step of the process.
- **To dive straight into code samples, head [to our documentation](https://www.gatsbyjs.com/docs/).**

## 🎓 Learning Strapi

New to Strapi? Check out these resources:

- [Strapi Documentation](https://strapi.io/documentation)
- [Strapi Tutorials](https://strapi.io/resource-center)
- [Strapi Blog](https://strapi.io/blog)

## 💫 Deploy

[Build, Deploy, and Host On The Only Cloud Built For Gatsby](https://www.gatsbyjs.com/cloud/)

Gatsby Cloud is an end-to-end cloud platform specifically built for the Gatsby framework that combines a modern developer experience with an optimized, global edge network.
