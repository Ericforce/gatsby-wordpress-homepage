# Adding a Blog to Your Homepage Starter

The Gatsby Homepage starter includes components for creating a homepage and an _About_ page as well as templates for simple pages like a _Privacy Policy_ page.

It does not include a blog by default, but you can add blog functionality by configuring Strapi content types and creating Gatsby templates.

## Overview

To add a blog to your site, you'll need to:

1. Create a Blog Post content type in Strapi (if not already done)
2. Add blog templates to your Gatsby site
3. Configure Gatsby to create blog pages
4. Create a blog index page

## Step 1: Set Up Strapi Blog Content Type

### Create the Blog Post Content Type

If you haven't already created the Blog Post content type in Strapi, follow these steps:

1. Open Strapi admin at `http://localhost:1337/admin`
2. Go to **Content-Types Builder**
3. Click **"Create new collection type"**
4. Name it `blog-post`
5. Add the following fields:

| Field Name | Type | Required | Configuration |
|------------|------|----------|---------------|
| title | Text (Short) | Yes | - |
| slug | UID | Yes | Attached to `title` |
| excerpt | Text (Long) | No | - |
| content | Rich Text | Yes | - |
| image | Media (Single) | No | - |
| author | Relation | No | Many-to-one with User |
| publishedDate | Date | No | - |
| category | Text (Short) | No | - |

6. Click **"Save"** and wait for Strapi to restart

### Enable Public Access

1. Go to **Settings** > **Users & Permissions** > **Roles** > **Public**
2. Under **Blog-post**, enable:
   - ✅ `find`
   - ✅ `findOne`
3. Click **"Save"**

### Add Sample Content

1. Go to **Content Manager** > **Blog Post**
2. Click **"Create new entry"**
3. Fill in the fields
4. Click **"Save"** and **"Publish"**

## Step 2: Configure Gatsby Source Plugin

Ensure your `gatsby-config.js` includes the Strapi source plugin with blog-post collection:

```js
// gatsby-config.js
module.exports = {
  plugins: [
    {
      resolve: "gatsby-source-strapi",
      options: {
        apiURL: process.env.STRAPI_API_URL,
        accessToken: process.env.STRAPI_API_TOKEN,
        collectionTypes: [
          {
            singularName: "blog-post",
            queryParams: {
              populate: {
                image: "*",
                author: "*",
              },
            },
          },
        ],
        singleTypes: ["homepage"],
      },
    },
    // ... other plugins
  ],
}
```

## Step 3: Create Gatsby Blog Templates

### Create Blog Index Template

Create `src/templates/blog-index.js`:

```js
import * as React from "react"
import { graphql, Link } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import Layout from "../components/layout"
import { Container, Heading, Box, Flex } from "../components/ui"

export default function BlogIndex(props) {
  const posts = props.data.allStrapiBlogPost.nodes

  return (
    <Layout title="Blog">
      <Container>
        <Box paddingY={5}>
          <Heading as="h1">Blog</Heading>
          <Box paddingY={4}>
            {posts.map((post) => (
              <Box key={post.id} paddingY={3}>
                <article>
                  {post.image && (
                    <Link to={`/blog/${post.slug}`}>
                      <GatsbyImage
                        alt={post.image.alternativeText || post.title}
                        image={getImage(post.image.localFile)}
                      />
                    </Link>
                  )}
                  <Heading as="h2">
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  </Heading>
                  {post.publishedDate && (
                    <p>
                      <time dateTime={post.publishedDate}>
                        {new Date(post.publishedDate).toLocaleDateString()}
                      </time>
                    </p>
                  )}
                  {post.excerpt && <p>{post.excerpt}</p>}
                  <Link to={`/blog/${post.slug}`}>Read more →</Link>
                </article>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Layout>
  )
}

export const query = graphql`
  query BlogIndexQuery {
    allStrapiBlogPost(
      sort: { publishedDate: DESC }
      filter: { publishedAt: { ne: null } }
    ) {
      nodes {
        id
        title
        slug
        excerpt
        publishedDate
        image {
          alternativeText
          localFile {
            childImageSharp {
              gatsbyImageData(width: 800, layout: CONSTRAINED)
            }
          }
        }
      }
    }
  }
`
```

### Create Blog Post Template

Create `src/templates/blog-post.js`:

```js
import * as React from "react"
import { graphql, Link } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import Layout from "../components/layout"
import { Container, Heading, Box } from "../components/ui"

export default function BlogPost(props) {
  const post = props.data.strapiBlogPost

  return (
    <Layout title={post.title} description={post.excerpt}>
      <Container>
        <Box paddingY={5}>
          <Link to="/blog">← Back to Blog</Link>
          
          <Box paddingY={4}>
            <Heading as="h1">{post.title}</Heading>
            
            {post.publishedDate && (
              <p>
                <time dateTime={post.publishedDate}>
                  {new Date(post.publishedDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
              </p>
            )}
            
            {post.author && (
              <p>By {post.author.username}</p>
            )}
          </Box>

          {post.image && (
            <Box paddingY={3}>
              <GatsbyImage
                alt={post.image.alternativeText || post.title}
                image={getImage(post.image.localFile)}
              />
            </Box>
          )}

          <Box paddingY={4}>
            <div
              dangerouslySetInnerHTML={{
                __html: post.content,
              }}
            />
          </Box>
          
          {post.category && (
            <p>Category: {post.category}</p>
          )}
        </Box>
      </Container>
    </Layout>
  )
}

export const query = graphql`
  query BlogPostQuery($id: String!) {
    strapiBlogPost(id: { eq: $id }) {
      id
      title
      slug
      content
      excerpt
      publishedDate
      category
      author {
        username
        email
      }
      image {
        alternativeText
        localFile {
          childImageSharp {
            gatsbyImageData(width: 1200, layout: CONSTRAINED)
          }
        }
      }
    }
  }
`
```

## Step 4: Generate Blog Pages

Update `gatsby-node.js` to create pages for blog posts:

```js
// gatsby-node.js
const path = require("path")

exports.createPages = async ({ graphql, actions }) => {
  const { createPage } = actions

  // Query for blog posts
  const result = await graphql(`
    {
      allStrapiBlogPost(filter: { publishedAt: { ne: null } }) {
        nodes {
          id
          slug
        }
      }
    }
  `)

  if (result.errors) {
    throw result.errors
  }

  const posts = result.data.allStrapiBlogPost.nodes

  // Create blog post pages
  posts.forEach((post) => {
    createPage({
      path: `/blog/${post.slug}`,
      component: path.resolve(`./src/templates/blog-post.js`),
      context: {
        id: post.id,
      },
    })
  })

  // Create blog index page
  createPage({
    path: `/blog`,
    component: path.resolve(`./src/templates/blog-index.js`),
  })
}
```

## Step 5: Test Your Blog

1. **Restart Gatsby:**
   ```sh
   gatsby clean
   gatsby develop
   ```

2. **Visit your blog:**
   - Index: `http://localhost:8000/blog`
   - Post: `http://localhost:8000/blog/your-post-slug`

3. **Verify content:**
   - Check that posts are listed
   - Click through to individual posts
   - Verify images load correctly
   - Check formatting and styles

## Optional Enhancements

### Add Pagination

For sites with many blog posts, add pagination to the blog index:

```js
// gatsby-node.js
const postsPerPage = 10
const numPages = Math.ceil(posts.length / postsPerPage)

Array.from({ length: numPages }).forEach((_, i) => {
  createPage({
    path: i === 0 ? `/blog` : `/blog/${i + 1}`,
    component: path.resolve(`./src/templates/blog-index.js`),
    context: {
      limit: postsPerPage,
      skip: i * postsPerPage,
      numPages,
      currentPage: i + 1,
    },
  })
})
```

### Add Categories

Create category pages:

```js
// gatsby-node.js
exports.createPages = async ({ graphql, actions }) => {
  const { createPage } = actions

  // Get unique categories
  const result = await graphql(`
    {
      allStrapiBlogPost {
        distinct(field: category)
      }
    }
  `)

  const categories = result.data.allStrapiBlogPost.distinct

  // Create category pages
  categories.forEach((category) => {
    createPage({
      path: `/blog/category/${category}`,
      component: path.resolve(`./src/templates/blog-category.js`),
      context: {
        category,
      },
    })
  })
}
```

### Add Search

Install a search plugin like:

- `gatsby-plugin-local-search` - Local search index
- `gatsby-plugin-algolia` - Hosted search with Algolia

### Add RSS Feed

Generate an RSS feed for your blog:

```sh
yarn add gatsby-plugin-feed
```

```js
// gatsby-config.js
{
  resolve: `gatsby-plugin-feed`,
  options: {
    query: `
      {
        site {
          siteMetadata {
            title
            description
            siteUrl
          }
        }
      }
    `,
    feeds: [
      {
        serialize: ({ query: { site, allStrapiBlogPost } }) => {
          return allStrapiBlogPost.nodes.map(post => {
            return {
              title: post.title,
              description: post.excerpt,
              date: post.publishedDate,
              url: site.siteMetadata.siteUrl + "/blog/" + post.slug,
              guid: site.siteMetadata.siteUrl + "/blog/" + post.slug,
            }
          })
        },
        query: `
          {
            allStrapiBlogPost(
              sort: { publishedDate: DESC }
              filter: { publishedAt: { ne: null } }
            ) {
              nodes {
                title
                slug
                excerpt
                publishedDate
              }
            }
          }
        `,
        output: "/rss.xml",
        title: "Your Site's RSS Feed",
      },
    ],
  },
}
```

## Using a Different CMS for Your Blog

While this starter uses Strapi for content management, you can use a different CMS for your blog if you prefer:

### Available Gatsby Source Plugins

- **Contentful:** `gatsby-source-contentful`
- **DatoCMS:** `gatsby-source-datocms`
- **Sanity:** `gatsby-source-sanity`
- **Markdown files:** `gatsby-source-filesystem` + `gatsby-transformer-remark`

### Using Multiple CMSs

You can use Strapi for your homepage content and a different CMS for your blog:

```js
// gatsby-config.js
module.exports = {
  plugins: [
    // Strapi for homepage
    {
      resolve: "gatsby-source-strapi",
      options: {
        apiURL: process.env.STRAPI_API_URL,
        accessToken: process.env.STRAPI_API_TOKEN,
        singleTypes: ["homepage"],
      },
    },
    // Contentful for blog
    {
      resolve: "gatsby-source-contentful",
      options: {
        spaceId: process.env.CONTENTFUL_SPACE_ID,
        accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
      },
    },
  ],
}
```

## Troubleshooting

### Blog Posts Not Appearing

1. Verify posts are published in Strapi (not in draft)
2. Check public role has `find` permission for blog-post
3. Clear Gatsby cache: `gatsby clean`
4. Check GraphiQL: `http://localhost:8000/___graphql`

### Images Not Loading

1. Verify `gatsby-plugin-image` is installed
2. Check image URLs in GraphQL
3. Ensure images are uploaded in Strapi Media Library

### Build Errors

```sh
# Clear cache and rebuild
gatsby clean
gatsby develop

# Check for GraphQL query errors
# Verify field names match Strapi schema
```

## Additional Resources

- [Gatsby Node API](https://www.gatsbyjs.com/docs/reference/config-files/gatsby-node/)
- [Creating Pages](https://www.gatsbyjs.com/docs/creating-and-modifying-pages/)
- [Strapi Blog Tutorial](https://strapi.io/blog/build-a-blog-with-strapi-and-gatsby)
- [Gatsby Plugin Image](https://www.gatsbyjs.com/plugins/gatsby-plugin-image/)
