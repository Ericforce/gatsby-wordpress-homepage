# Strapi CMS Backend

This is the Strapi v4 headless CMS backend for the Gatsby frontend.

## Features

- **GraphQL API** - Query content via GraphQL
- **Upload Plugin** - Manage media assets with alternative text
- **Single Types**: Homepage, About, Global Settings
- **Collection Types**: Pages, Blog Posts, Categories, Authors
- **Dynamic Zones** - Flexible content sections that mirror ACF blocks
- **Components** - Reusable content components

## Components/Blocks

The following components are available to build pages:

### Homepage Blocks
- **Hero** - Hero section with heading, text, image, and CTAs
- **Logo List** - Display partner/client logos
- **Feature List** - Highlight product features
- **Product List** - Showcase products or services
- **Benefit List** - List key benefits
- **Stat List** - Display statistics and metrics
- **Testimonial List** - Customer testimonials
- **CTA** - Call-to-action section

### About Page Blocks
- **About Hero** - Hero section for About page
- **About Stat List** - Statistics about the company
- **About Leadership** - Team member profiles
- **About Logo List** - Partners or press logos

## Getting Started

### Prerequisites

- Node.js 18 or 20 (specified in parent .nvmrc)
- Yarn or npm

### Installation

Dependencies are already installed. To reinstall:

```bash
yarn install
```

### Development

Start the development server:

```bash
yarn develop
```

The admin panel will be available at http://localhost:1337/admin

On first run, you'll be prompted to create an admin user.

### GraphQL Playground

The GraphQL playground is available at http://localhost:1337/graphql

### Environment Variables

Copy `.env.EXAMPLE` to `.env` and update with your values:

```bash
cp .env.EXAMPLE .env
```

Key environment variables:
- `HOST` - Server host (default: 0.0.0.0)
- `PORT` - Server port (default: 1337)
- `APP_URL` - Application URL
- `APP_KEYS` - Application encryption keys (generate unique values)
- `API_TOKEN_SALT` - API token salt (generate unique value)
- `ADMIN_JWT_SECRET` - Admin JWT secret (generate unique value)
- `TRANSFER_TOKEN_SALT` - Transfer token salt (generate unique value)
- `JWT_SECRET` - JWT secret (generate unique value)

### Database

By default, SQLite is used for development. The database file is stored at `.tmp/data.db`.

For production, configure PostgreSQL or MySQL in the `.env` file.

## Content Structure

### Single Types

#### Homepage
- **title** - Page title
- **description** - Meta description
- **image** - Featured image
- **content** - Dynamic zone with homepage blocks

#### About
- **title** - Page title
- **description** - Meta description
- **image** - Featured image
- **content** - Dynamic zone with about blocks

#### Global Settings
- **siteName** - Site name
- **siteDescription** - Site description
- **logo** - Site logo
- **favicon** - Site favicon
- **socialLinks** - Social media links

### Collection Types

#### Page
- **title** - Page title
- **slug** - URL slug
- **description** - Meta description
- **image** - Featured image
- **content** - Rich text content

#### Blog Post
- **title** - Post title
- **slug** - URL slug
- **excerpt** - Short excerpt
- **content** - Rich text content
- **featuredImage** - Featured image
- **publishedDate** - Publication date
- **author** - Relation to Author
- **categories** - Relations to Categories

#### Author
- **name** - Author name
- **slug** - URL slug
- **bio** - Author biography
- **avatar** - Author photo
- **posts** - Relation to Blog Posts

#### Category
- **name** - Category name
- **slug** - URL slug
- **description** - Category description
- **posts** - Relation to Blog Posts

## Permissions

Public read access is automatically configured for:
- Homepage
- About
- Global Settings
- Pages (find, findOne)
- Blog Posts (find, findOne)
- Categories (find, findOne)
- Authors (find, findOne)

## Media/Upload

Media files support alternative text for accessibility and are compatible with `gatsby-source-strapi` for image optimization in Gatsby.

## Seeding Data

Sample seed data is available in `data/fixtures/seed-data.json`. You can use this as a reference to populate initial content through the admin panel.

## Build for Production

Build the admin panel for production:

```bash
yarn build
```

Start the production server:

```bash
yarn start
```

## GraphQL Queries

Example queries:

### Get Homepage
```graphql
query {
  homepage {
    data {
      attributes {
        title
        description
        content {
          ... on ComponentBlocksHero {
            kicker
            heading
            text
            cta1 {
              text
              href
            }
            cta2 {
              text
              href
            }
            image {
              data {
                attributes {
                  url
                  alternativeText
                }
              }
            }
          }
          ... on ComponentBlocksFeatureList {
            kicker
            heading
            text
            content {
              heading
              text
              image {
                data {
                  attributes {
                    url
                    alternativeText
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
```

### Get Blog Posts
```graphql
query {
  blogPosts {
    data {
      id
      attributes {
        title
        slug
        excerpt
        publishedDate
        featuredImage {
          data {
            attributes {
              url
              alternativeText
            }
          }
        }
        author {
          data {
            attributes {
              name
            }
          }
        }
        categories {
          data {
            attributes {
              name
            }
          }
        }
      }
    }
  }
}
```

## Integration with Gatsby

To integrate with the Gatsby frontend, install `gatsby-source-strapi` in the parent project:

```bash
yarn add gatsby-source-strapi
```

Configure in `gatsby-config.js`:

```javascript
{
  resolve: 'gatsby-source-strapi',
  options: {
    apiURL: process.env.STRAPI_API_URL || 'http://localhost:1337',
    accessToken: process.env.STRAPI_TOKEN,
    collectionTypes: ['page', 'blog-post', 'category', 'author'],
    singleTypes: ['homepage', 'about', 'global-setting'],
  },
}
```

## Support

For Strapi documentation, visit: https://docs.strapi.io
