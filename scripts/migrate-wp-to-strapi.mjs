#!/usr/bin/env node

/**
 * WordPress to Strapi Migration Script
 * 
 * Migrates content from WordPress (via WPGraphQL) to Strapi
 * Supports: Pages, Homepage, Media, Blog Posts, Categories, Authors, SEO
 * 
 * Usage:
 *   node scripts/migrate-wp-to-strapi.mjs [--dry-run]
 * 
 * Required Environment Variables:
 *   WPGRAPHQL_URL - WordPress GraphQL endpoint URL
 *   STRAPI_URL - Strapi instance URL (default: http://localhost:1337)
 *   STRAPI_API_TOKEN - Strapi API token for authentication
 */

import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const config = {
  wpGraphqlUrl: process.env.WPGRAPHQL_URL,
  strapiUrl: process.env.STRAPI_URL || 'http://localhost:1337',
  strapiToken: process.env.STRAPI_API_TOKEN,
  dryRun: process.argv.includes('--dry-run'),
  retryAttempts: 3,
  retryDelay: 1000,
};

// Validation
if (!config.wpGraphqlUrl) {
  console.error('❌ Error: WPGRAPHQL_URL environment variable is required');
  process.exit(1);
}

if (!config.strapiToken && !config.dryRun) {
  console.error('❌ Error: STRAPI_API_TOKEN environment variable is required (not needed for --dry-run)');
  process.exit(1);
}

// Migration state
const migrationState = {
  mediaMap: new Map(), // WordPress media ID -> Strapi media ID
  pageMap: new Map(),  // WordPress page ID -> Strapi page ID
  postMap: new Map(),  // WordPress post ID -> Strapi post ID
  categoryMap: new Map(), // WordPress category ID -> Strapi category ID
  authorMap: new Map(), // WordPress author ID -> Strapi author ID
  stats: {
    media: { fetched: 0, created: 0, updated: 0, skipped: 0, errors: 0 },
    pages: { fetched: 0, created: 0, updated: 0, skipped: 0, errors: 0 },
    posts: { fetched: 0, created: 0, updated: 0, skipped: 0, errors: 0 },
    categories: { fetched: 0, created: 0, updated: 0, skipped: 0, errors: 0 },
    authors: { fetched: 0, created: 0, updated: 0, skipped: 0, errors: 0 },
  }
};

// Utility Functions

/**
 * Sleep for specified milliseconds
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetch data with retry logic
 */
async function fetchWithRetry(url, options, attempt = 1) {
  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response;
  } catch (error) {
    if (attempt < config.retryAttempts) {
      const delay = config.retryDelay * Math.pow(2, attempt - 1);
      console.log(`   ⚠️  Retry attempt ${attempt}/${config.retryAttempts} after ${delay}ms...`);
      await sleep(delay);
      return fetchWithRetry(url, options, attempt + 1);
    }
    throw error;
  }
}

/**
 * Query WordPress GraphQL endpoint
 */
async function queryWordPress(query, variables = {}) {
  try {
    const response = await fetchWithRetry(config.wpGraphqlUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    
    const data = await response.json();
    
    if (data.errors) {
      throw new Error(`GraphQL Errors: ${JSON.stringify(data.errors)}`);
    }
    
    return data.data;
  } catch (error) {
    console.error(`❌ WordPress query error: ${error.message}`);
    throw error;
  }
}

/**
 * Make authenticated Strapi API request
 */
async function strapiRequest(endpoint, options = {}) {
  if (config.dryRun) {
    console.log(`   [DRY-RUN] Would make request to: ${endpoint}`);
    return { data: { id: 'dry-run-id', attributes: {} } };
  }
  
  const url = `${config.strapiUrl}/api${endpoint}`;
  const headers = {
    'Authorization': `Bearer ${config.strapiToken}`,
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  try {
    const response = await fetchWithRetry(url, { ...options, headers });
    
    if (response.status === 404) {
      return null;
    }
    
    return await response.json();
  } catch (error) {
    console.error(`❌ Strapi request error (${endpoint}): ${error.message}`);
    throw error;
  }
}

/**
 * Download file from URL
 */
async function downloadFile(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    protocol.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download: ${response.statusCode}`));
        return;
      }
      
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks)));
      response.on('error', reject);
    }).on('error', reject);
  });
}

/**
 * Upload media to Strapi
 */
async function uploadMediaToStrapi(mediaItem) {
  if (config.dryRun) {
    console.log(`   [DRY-RUN] Would upload: ${mediaItem.title || 'Untitled'}`);
    return { id: `dry-run-media-${mediaItem.id}` };
  }
  
  try {
    const sourceUrl = mediaItem.sourceUrl || mediaItem.mediaItemUrl;
    
    if (!sourceUrl) {
      throw new Error('No source URL available for media item');
    }
    
    // Download the file
    const fileBuffer = await downloadFile(sourceUrl);
    
    // Create form data
    const FormData = (await import('form-data')).default;
    const form = new FormData();
    
    const filename = path.basename(new URL(sourceUrl).pathname);
    form.append('files', fileBuffer, {
      filename,
      contentType: mediaItem.mimeType || 'image/jpeg',
    });
    
    // Upload to Strapi
    const url = `${config.strapiUrl}/api/upload`;
    const headers = {
      'Authorization': `Bearer ${config.strapiToken}`,
      ...form.getHeaders(),
    };
    
    const response = await fetchWithRetry(url, {
      method: 'POST',
      headers,
      body: form,
    });
    
    const uploaded = await response.json();
    return uploaded[0];
  } catch (error) {
    console.error(`   ❌ Failed to upload media: ${error.message}`);
    throw error;
  }
}

// WordPress Data Fetching

/**
 * Fetch all media items from WordPress
 */
async function fetchWordPressMedia() {
  console.log('\n📷 Fetching media from WordPress...');
  
  const query = `
    query GetMedia($after: String) {
      mediaItems(first: 100, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          id
          databaseId
          title
          altText
          caption
          description
          mediaItemUrl
          sourceUrl
          mimeType
          fileSize
          mediaDetails {
            width
            height
          }
        }
      }
    }
  `;
  
  let allMedia = [];
  let hasNextPage = true;
  let after = null;
  
  while (hasNextPage) {
    const data = await queryWordPress(query, { after });
    const { nodes, pageInfo } = data.mediaItems;
    
    allMedia = allMedia.concat(nodes);
    hasNextPage = pageInfo.hasNextPage;
    after = pageInfo.endCursor;
  }
  
  migrationState.stats.media.fetched = allMedia.length;
  console.log(`   ✓ Found ${allMedia.length} media items`);
  
  return allMedia;
}

/**
 * Fetch homepage data from WordPress
 */
async function fetchWordPressHomepage() {
  console.log('\n🏠 Fetching homepage from WordPress...');
  
  const query = `
    query GetHomepage {
      pages(where: { name: "homepage" }) {
        nodes {
          id
          databaseId
          title
          slug
          featuredImage {
            node {
              id
              databaseId
              sourceUrl
              altText
            }
          }
          homepage {
            description
            hero {
              kicker
              heading
              text
              subhead
              image {
                id
                databaseId
                sourceUrl
                altText
              }
              cta1 {
                url
                title
              }
              cta2 {
                url
                title
              }
            }
            logoList {
              text
              logos {
                id
                databaseId
                sourceUrl
                altText
              }
            }
            featureList {
              kicker
              heading
              text
              feature1 {
                heading
                kicker
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
                link {
                  url
                  title
                }
              }
              feature2 {
                heading
                kicker
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
                link {
                  url
                  title
                }
              }
            }
            productList {
              kicker
              heading
              text
              product1 {
                heading
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
                link {
                  url
                  title
                }
              }
              product2 {
                heading
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
                link {
                  url
                  title
                }
              }
              product3 {
                heading
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
                link {
                  url
                  title
                }
              }
            }
            benefitList {
              heading
              text
              benefit1 {
                heading
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
              benefit2 {
                heading
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
              benefit3 {
                heading
                text
                image {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
            }
            statList {
              kicker
              heading
              text
              image {
                id
                databaseId
                sourceUrl
                altText
              }
              icon {
                id
                databaseId
                sourceUrl
                altText
              }
              link {
                url
                title
              }
              stat1 {
                value
                label
                heading
              }
              stat2 {
                value
                label
                heading
              }
              stat3 {
                value
                label
                heading
              }
            }
            testimonialList {
              kicker
              heading
              testimonial1 {
                quote
                source
                avatar {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
              testimonial2 {
                quote
                source
                avatar {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
              testimonial3 {
                quote
                source
                avatar {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
              testimonial4 {
                quote
                source
                avatar {
                  id
                  databaseId
                  sourceUrl
                  altText
                }
              }
            }
            cta {
              kicker
              heading
              text
              image {
                id
                databaseId
                sourceUrl
                altText
              }
              link1 {
                url
                title
              }
              link2 {
                url
                title
              }
            }
          }
          seo {
            title
            metaDesc
            opengraphTitle
            opengraphDescription
            opengraphImage {
              sourceUrl
            }
          }
        }
      }
    }
  `;
  
  try {
    const data = await queryWordPress(query);
    const homepage = data.pages?.nodes?.[0];
    
    if (homepage) {
      console.log(`   ✓ Found homepage: ${homepage.title}`);
      return homepage;
    } else {
      console.log('   ⚠️  No homepage found');
      return null;
    }
  } catch (error) {
    console.log(`   ⚠️  Homepage query failed (this is ok if homepage doesn't exist): ${error.message}`);
    return null;
  }
}

/**
 * Fetch all generic pages from WordPress
 */
async function fetchWordPressPages() {
  console.log('\n📄 Fetching pages from WordPress...');
  
  const query = `
    query GetPages($after: String) {
      pages(first: 100, after: $after, where: { notIn: "homepage" }) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          id
          databaseId
          title
          slug
          content
          featuredImage {
            node {
              id
              databaseId
              sourceUrl
              altText
            }
          }
          page {
            description
          }
          seo {
            title
            metaDesc
            opengraphTitle
            opengraphDescription
            opengraphImage {
              sourceUrl
            }
          }
        }
      }
    }
  `;
  
  let allPages = [];
  let hasNextPage = true;
  let after = null;
  
  while (hasNextPage) {
    const data = await queryWordPress(query, { after });
    const { nodes, pageInfo } = data.pages;
    
    // Filter out homepage if it somehow got included
    const filteredNodes = nodes.filter(page => page.slug !== 'homepage');
    allPages = allPages.concat(filteredNodes);
    
    hasNextPage = pageInfo.hasNextPage;
    after = pageInfo.endCursor;
  }
  
  migrationState.stats.pages.fetched = allPages.length;
  console.log(`   ✓ Found ${allPages.length} pages`);
  
  return allPages;
}

/**
 * Fetch all blog posts from WordPress
 */
async function fetchWordPressPosts() {
  console.log('\n📝 Fetching blog posts from WordPress...');
  
  const query = `
    query GetPosts($after: String) {
      posts(first: 100, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          id
          databaseId
          title
          slug
          content
          excerpt
          date
          modified
          featuredImage {
            node {
              id
              databaseId
              sourceUrl
              altText
            }
          }
          author {
            node {
              id
              databaseId
              name
              email
              description
              avatar {
                url
              }
            }
          }
          categories {
            nodes {
              id
              databaseId
              name
              slug
              description
            }
          }
          seo {
            title
            metaDesc
            opengraphTitle
            opengraphDescription
            opengraphImage {
              sourceUrl
            }
          }
        }
      }
    }
  `;
  
  try {
    let allPosts = [];
    let hasNextPage = true;
    let after = null;
    
    while (hasNextPage) {
      const data = await queryWordPress(query, { after });
      const { nodes, pageInfo } = data.posts;
      
      allPosts = allPosts.concat(nodes);
      hasNextPage = pageInfo.hasNextPage;
      after = pageInfo.endCursor;
    }
    
    migrationState.stats.posts.fetched = allPosts.length;
    console.log(`   ✓ Found ${allPosts.length} blog posts`);
    
    return allPosts;
  } catch (error) {
    console.log(`   ⚠️  Posts query failed (this is ok if posts aren't used): ${error.message}`);
    return [];
  }
}

/**
 * Fetch all categories from WordPress
 */
async function fetchWordPressCategories() {
  console.log('\n🏷️  Fetching categories from WordPress...');
  
  const query = `
    query GetCategories {
      categories(first: 100) {
        nodes {
          id
          databaseId
          name
          slug
          description
        }
      }
    }
  `;
  
  try {
    const data = await queryWordPress(query);
    const categories = data.categories?.nodes || [];
    
    migrationState.stats.categories.fetched = categories.length;
    console.log(`   ✓ Found ${categories.length} categories`);
    
    return categories;
  } catch (error) {
    console.log(`   ⚠️  Categories query failed: ${error.message}`);
    return [];
  }
}

// Strapi Data Migration

/**
 * Find existing Strapi entry by WordPress ID
 */
async function findExistingStrapiEntry(contentType, wpId) {
  try {
    const response = await strapiRequest(
      `/${contentType}?filters[wpId][$eq]=${wpId}&pagination[limit]=1`
    );
    
    return response?.data?.[0] || null;
  } catch (error) {
    return null;
  }
}

/**
 * Find existing Strapi media by filename
 */
async function findExistingStrapiMedia(filename) {
  try {
    const response = await strapiRequest(
      `/upload/files?filters[name][$eq]=${encodeURIComponent(filename)}&pagination[limit]=1`
    );
    
    return response?.[0] || null;
  } catch (error) {
    return null;
  }
}

/**
 * Migrate media items to Strapi
 */
async function migrateMedia(mediaItems) {
  console.log('\n📤 Migrating media to Strapi...');
  
  for (const item of mediaItems) {
    const sourceUrl = item.sourceUrl || item.mediaItemUrl;
    const filename = path.basename(new URL(sourceUrl).pathname);
    
    try {
      // Check if media already exists
      const existing = await findExistingStrapiMedia(filename);
      
      if (existing) {
        console.log(`   ⏭️  Skipped (exists): ${filename}`);
        migrationState.mediaMap.set(item.databaseId, existing.id);
        migrationState.stats.media.skipped++;
        continue;
      }
      
      // Upload new media
      const uploaded = await uploadMediaToStrapi(item);
      migrationState.mediaMap.set(item.databaseId, uploaded.id);
      migrationState.stats.media.created++;
      console.log(`   ✓ Uploaded: ${filename}`);
    } catch (error) {
      console.error(`   ❌ Failed to migrate: ${filename} - ${error.message}`);
      migrationState.stats.media.errors++;
    }
  }
}

/**
 * Resolve media reference from WordPress ID to Strapi ID
 */
function resolveMediaReference(wpMedia) {
  if (!wpMedia) return null;
  
  const wpId = wpMedia.databaseId || wpMedia.id;
  return migrationState.mediaMap.get(parseInt(wpId)) || null;
}

/**
 * Transform link data
 */
function transformLink(link) {
  if (!link) return null;
  return {
    url: link.url,
    text: link.title,
  };
}

/**
 * Transform homepage hero block
 */
function transformHeroBlock(hero) {
  if (!hero) return null;
  
  return {
    __component: 'blocks.hero',
    kicker: hero.kicker || null,
    heading: hero.heading || null,
    subhead: hero.subhead || null,
    text: hero.text || null,
    image: resolveMediaReference(hero.image),
    links: [hero.cta1, hero.cta2].filter(Boolean).map(transformLink),
  };
}

/**
 * Transform logo list block
 */
function transformLogoListBlock(logoList) {
  if (!logoList) return null;
  
  return {
    __component: 'blocks.logo-list',
    text: logoList.text || null,
    logos: (logoList.logos || []).filter(Boolean).map(resolveMediaReference).filter(Boolean),
  };
}

/**
 * Transform feature list block
 */
function transformFeatureListBlock(featureList) {
  if (!featureList) return null;
  
  const features = [featureList.feature1, featureList.feature2]
    .filter(Boolean)
    .map(feature => ({
      heading: feature.heading || null,
      kicker: feature.kicker || null,
      text: feature.text || null,
      image: resolveMediaReference(feature.image),
      links: [feature.link].filter(Boolean).map(transformLink),
    }));
  
  return {
    __component: 'blocks.feature-list',
    kicker: featureList.kicker || null,
    heading: featureList.heading || null,
    text: featureList.text || null,
    content: features,
  };
}

/**
 * Transform product list block
 */
function transformProductListBlock(productList) {
  if (!productList) return null;
  
  const products = [productList.product1, productList.product2, productList.product3]
    .filter(Boolean)
    .map(product => ({
      heading: product.heading || null,
      text: product.text || null,
      image: resolveMediaReference(product.image),
      links: [product.link].filter(Boolean).map(transformLink),
    }));
  
  return {
    __component: 'blocks.product-list',
    kicker: productList.kicker || null,
    heading: productList.heading || null,
    text: productList.text || null,
    content: products,
  };
}

/**
 * Transform benefit list block
 */
function transformBenefitListBlock(benefitList) {
  if (!benefitList) return null;
  
  const benefits = [benefitList.benefit1, benefitList.benefit2, benefitList.benefit3]
    .filter(Boolean)
    .map(benefit => ({
      heading: benefit.heading || null,
      text: benefit.text || null,
      image: resolveMediaReference(benefit.image),
    }));
  
  return {
    __component: 'blocks.benefit-list',
    heading: benefitList.heading || null,
    text: benefitList.text || null,
    content: benefits,
  };
}

/**
 * Transform stat list block
 */
function transformStatListBlock(statList) {
  if (!statList) return null;
  
  const stats = [statList.stat1, statList.stat2, statList.stat3]
    .filter(Boolean)
    .map(stat => ({
      value: stat.value || null,
      label: stat.label || null,
      heading: stat.heading || null,
    }));
  
  return {
    __component: 'blocks.stat-list',
    kicker: statList.kicker || null,
    heading: statList.heading || null,
    text: statList.text || null,
    image: resolveMediaReference(statList.image),
    icon: resolveMediaReference(statList.icon),
    links: [statList.link].filter(Boolean).map(transformLink),
    content: stats,
  };
}

/**
 * Transform testimonial list block
 */
function transformTestimonialListBlock(testimonialList) {
  if (!testimonialList) return null;
  
  const testimonials = [
    testimonialList.testimonial1,
    testimonialList.testimonial2,
    testimonialList.testimonial3,
    testimonialList.testimonial4,
  ]
    .filter(Boolean)
    .map(testimonial => ({
      quote: testimonial.quote || null,
      source: testimonial.source || null,
      avatar: resolveMediaReference(testimonial.avatar),
    }));
  
  return {
    __component: 'blocks.testimonial-list',
    kicker: testimonialList.kicker || null,
    heading: testimonialList.heading || null,
    content: testimonials,
  };
}

/**
 * Transform CTA block
 */
function transformCtaBlock(cta) {
  if (!cta) return null;
  
  return {
    __component: 'blocks.cta',
    kicker: cta.kicker || null,
    heading: cta.heading || null,
    text: cta.text || null,
    image: resolveMediaReference(cta.image),
    links: [cta.link1, cta.link2].filter(Boolean).map(transformLink),
  };
}

/**
 * Transform homepage to Strapi format
 */
function transformHomepage(homepage) {
  const data = homepage.homepage;
  
  // Build dynamic zone content in order
  const content = [];
  
  if (data.hero) content.push(transformHeroBlock(data.hero));
  if (data.logoList) content.push(transformLogoListBlock(data.logoList));
  if (data.productList) content.push(transformProductListBlock(data.productList));
  if (data.featureList) content.push(transformFeatureListBlock(data.featureList));
  if (data.benefitList) content.push(transformBenefitListBlock(data.benefitList));
  if (data.statList) content.push(transformStatListBlock(data.statList));
  if (data.testimonialList) content.push(transformTestimonialListBlock(data.testimonialList));
  if (data.cta) content.push(transformCtaBlock(data.cta));
  
  return {
    data: {
      wpId: homepage.databaseId,
      title: homepage.title,
      description: data.description || null,
      image: resolveMediaReference(homepage.featuredImage?.node),
      content: content.filter(Boolean),
      seo: homepage.seo ? {
        metaTitle: homepage.seo.title || homepage.title,
        metaDescription: homepage.seo.metaDesc || data.description,
        shareImage: resolveMediaReference({ sourceUrl: homepage.seo.opengraphImage?.sourceUrl }),
      } : null,
    }
  };
}

/**
 * Migrate homepage to Strapi
 */
async function migrateHomepage(homepage) {
  if (!homepage) {
    console.log('   ⏭️  No homepage to migrate');
    return;
  }
  
  console.log('\n🏠 Migrating homepage to Strapi...');
  
  try {
    const existing = await findExistingStrapiEntry('homepage', homepage.databaseId);
    const transformed = transformHomepage(homepage);
    
    if (existing) {
      // Update existing
      await strapiRequest(`/homepage/${existing.id}`, {
        method: 'PUT',
        body: JSON.stringify(transformed),
      });
      console.log(`   ✓ Updated homepage: ${homepage.title}`);
      migrationState.stats.pages.updated++;
    } else {
      // Create new
      await strapiRequest('/homepage', {
        method: 'POST',
        body: JSON.stringify(transformed),
      });
      console.log(`   ✓ Created homepage: ${homepage.title}`);
      migrationState.stats.pages.created++;
    }
  } catch (error) {
    console.error(`   ❌ Failed to migrate homepage: ${error.message}`);
    migrationState.stats.pages.errors++;
  }
}

/**
 * Transform generic page to Strapi format
 */
function transformPage(page) {
  return {
    data: {
      wpId: page.databaseId,
      slug: page.slug,
      title: page.title,
      description: page.page?.description || null,
      image: resolveMediaReference(page.featuredImage?.node),
      html: page.content || null,
      seo: page.seo ? {
        metaTitle: page.seo.title || page.title,
        metaDescription: page.seo.metaDesc || page.page?.description,
        shareImage: resolveMediaReference({ sourceUrl: page.seo.opengraphImage?.sourceUrl }),
      } : null,
    }
  };
}

/**
 * Migrate generic pages to Strapi
 */
async function migratePages(pages) {
  console.log('\n📄 Migrating pages to Strapi...');
  
  for (const page of pages) {
    try {
      const existing = await findExistingStrapiEntry('pages', page.databaseId);
      const transformed = transformPage(page);
      
      if (existing) {
        await strapiRequest(`/pages/${existing.id}`, {
          method: 'PUT',
          body: JSON.stringify(transformed),
        });
        console.log(`   ✓ Updated page: ${page.title}`);
        migrationState.stats.pages.updated++;
        migrationState.pageMap.set(page.databaseId, existing.id);
      } else {
        const created = await strapiRequest('/pages', {
          method: 'POST',
          body: JSON.stringify(transformed),
        });
        console.log(`   ✓ Created page: ${page.title}`);
        migrationState.stats.pages.created++;
        migrationState.pageMap.set(page.databaseId, created.data.id);
      }
    } catch (error) {
      console.error(`   ❌ Failed to migrate page ${page.title}: ${error.message}`);
      migrationState.stats.pages.errors++;
    }
  }
}

/**
 * Migrate categories to Strapi
 */
async function migrateCategories(categories) {
  if (categories.length === 0) {
    console.log('   ⏭️  No categories to migrate');
    return;
  }
  
  console.log('\n🏷️  Migrating categories to Strapi...');
  
  for (const category of categories) {
    try {
      const existing = await findExistingStrapiEntry('categories', category.databaseId);
      const data = {
        data: {
          wpId: category.databaseId,
          name: category.name,
          slug: category.slug,
          description: category.description || null,
        }
      };
      
      if (existing) {
        await strapiRequest(`/categories/${existing.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        console.log(`   ✓ Updated category: ${category.name}`);
        migrationState.stats.categories.updated++;
        migrationState.categoryMap.set(category.databaseId, existing.id);
      } else {
        const created = await strapiRequest('/categories', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        console.log(`   ✓ Created category: ${category.name}`);
        migrationState.stats.categories.created++;
        migrationState.categoryMap.set(category.databaseId, created.data.id);
      }
    } catch (error) {
      console.error(`   ❌ Failed to migrate category ${category.name}: ${error.message}`);
      migrationState.stats.categories.errors++;
    }
  }
}

/**
 * Migrate authors to Strapi
 */
async function migrateAuthors(posts) {
  const uniqueAuthors = new Map();
  
  // Collect unique authors from posts
  posts.forEach(post => {
    const author = post.author?.node;
    if (author && !uniqueAuthors.has(author.databaseId)) {
      uniqueAuthors.set(author.databaseId, author);
    }
  });
  
  if (uniqueAuthors.size === 0) {
    console.log('   ⏭️  No authors to migrate');
    return;
  }
  
  console.log(`\n👤 Migrating authors to Strapi...`);
  
  for (const [id, author] of uniqueAuthors) {
    try {
      const existing = await findExistingStrapiEntry('authors', author.databaseId);
      const data = {
        data: {
          wpId: author.databaseId,
          name: author.name,
          email: author.email || null,
          description: author.description || null,
          avatar: author.avatar?.url || null,
        }
      };
      
      if (existing) {
        await strapiRequest(`/authors/${existing.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        console.log(`   ✓ Updated author: ${author.name}`);
        migrationState.stats.authors.updated++;
        migrationState.authorMap.set(author.databaseId, existing.id);
      } else {
        const created = await strapiRequest('/authors', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        console.log(`   ✓ Created author: ${author.name}`);
        migrationState.stats.authors.created++;
        migrationState.authorMap.set(author.databaseId, created.data.id);
      }
    } catch (error) {
      console.error(`   ❌ Failed to migrate author ${author.name}: ${error.message}`);
      migrationState.stats.authors.errors++;
    }
  }
}

/**
 * Transform blog post to Strapi format
 */
function transformPost(post) {
  const categoryIds = (post.categories?.nodes || [])
    .map(cat => migrationState.categoryMap.get(cat.databaseId))
    .filter(Boolean);
  
  const authorId = post.author?.node?.databaseId 
    ? migrationState.authorMap.get(post.author.node.databaseId)
    : null;
  
  return {
    data: {
      wpId: post.databaseId,
      title: post.title,
      slug: post.slug,
      content: post.content || null,
      excerpt: post.excerpt || null,
      publishedAt: post.date,
      updatedAt: post.modified,
      image: resolveMediaReference(post.featuredImage?.node),
      categories: categoryIds,
      author: authorId,
      seo: post.seo ? {
        metaTitle: post.seo.title || post.title,
        metaDescription: post.seo.metaDesc || post.excerpt,
        shareImage: resolveMediaReference({ sourceUrl: post.seo.opengraphImage?.sourceUrl }),
      } : null,
    }
  };
}

/**
 * Migrate blog posts to Strapi
 */
async function migratePosts(posts) {
  if (posts.length === 0) {
    console.log('   ⏭️  No posts to migrate');
    return;
  }
  
  console.log('\n📝 Migrating blog posts to Strapi...');
  
  for (const post of posts) {
    try {
      const existing = await findExistingStrapiEntry('posts', post.databaseId);
      const transformed = transformPost(post);
      
      if (existing) {
        await strapiRequest(`/posts/${existing.id}`, {
          method: 'PUT',
          body: JSON.stringify(transformed),
        });
        console.log(`   ✓ Updated post: ${post.title}`);
        migrationState.stats.posts.updated++;
        migrationState.postMap.set(post.databaseId, existing.id);
      } else {
        const created = await strapiRequest('/posts', {
          method: 'POST',
          body: JSON.stringify(transformed),
        });
        console.log(`   ✓ Created post: ${post.title}`);
        migrationState.stats.posts.created++;
        migrationState.postMap.set(post.databaseId, created.data.id);
      }
    } catch (error) {
      console.error(`   ❌ Failed to migrate post ${post.title}: ${error.message}`);
      migrationState.stats.posts.errors++;
    }
  }
}

/**
 * Print migration summary
 */
function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 MIGRATION SUMMARY');
  console.log('='.repeat(60));
  
  if (config.dryRun) {
    console.log('\n⚠️  DRY-RUN MODE - No actual changes were made\n');
  }
  
  Object.entries(migrationState.stats).forEach(([type, stats]) => {
    const total = stats.created + stats.updated + stats.skipped;
    console.log(`\n${type.toUpperCase()}:`);
    console.log(`  Fetched: ${stats.fetched}`);
    console.log(`  Created: ${stats.created}`);
    console.log(`  Updated: ${stats.updated}`);
    console.log(`  Skipped: ${stats.skipped}`);
    if (stats.errors > 0) {
      console.log(`  ❌ Errors: ${stats.errors}`);
    }
    console.log(`  ✓ Total processed: ${total}`);
  });
  
  const totalErrors = Object.values(migrationState.stats)
    .reduce((sum, stats) => sum + stats.errors, 0);
  
  if (totalErrors > 0) {
    console.log(`\n⚠️  Migration completed with ${totalErrors} error(s)`);
  } else {
    console.log('\n✅ Migration completed successfully!');
  }
  
  console.log('='.repeat(60) + '\n');
}

/**
 * Validate migration results
 */
async function validateMigration() {
  if (config.dryRun) {
    console.log('   [DRY-RUN] Skipping validation');
    return;
  }
  
  console.log('\n🔍 Validating migration results...');
  
  try {
    // Validate media count
    const strapiMediaResponse = await strapiRequest('/upload/files?pagination[limit]=1');
    const strapiMediaCount = strapiMediaResponse?.pagination?.total || 0;
    console.log(`   Media: ${migrationState.stats.media.fetched} (WP) vs ${strapiMediaCount} (Strapi)`);
    
    // Validate pages count
    const strapiPagesResponse = await strapiRequest('/pages?pagination[limit]=1');
    const strapiPagesCount = strapiPagesResponse?.meta?.pagination?.total || 0;
    console.log(`   Pages: ${migrationState.stats.pages.fetched} (WP) vs ${strapiPagesCount} (Strapi)`);
    
    // Validate posts count if applicable
    if (migrationState.stats.posts.fetched > 0) {
      const strapiPostsResponse = await strapiRequest('/posts?pagination[limit]=1');
      const strapiPostsCount = strapiPostsResponse?.meta?.pagination?.total || 0;
      console.log(`   Posts: ${migrationState.stats.posts.fetched} (WP) vs ${strapiPostsCount} (Strapi)`);
    }
    
    console.log('   ✓ Validation complete');
  } catch (error) {
    console.log(`   ⚠️  Validation failed: ${error.message}`);
  }
}

/**
 * Main migration function
 */
async function migrate() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 WordPress to Strapi Migration');
  console.log('='.repeat(60));
  console.log(`\nSource: ${config.wpGraphqlUrl}`);
  console.log(`Target: ${config.strapiUrl}`);
  
  if (config.dryRun) {
    console.log('\n⚠️  DRY-RUN MODE - No actual changes will be made');
  }
  
  try {
    // Fetch all data from WordPress
    const [media, homepage, pages, posts, categories] = await Promise.all([
      fetchWordPressMedia(),
      fetchWordPressHomepage(),
      fetchWordPressPages(),
      fetchWordPressPosts(),
      fetchWordPressCategories(),
    ]);
    
    // Migrate in order (media first, then dependencies)
    await migrateMedia(media);
    await migrateCategories(categories);
    await migrateAuthors(posts);
    await migrateHomepage(homepage);
    await migratePages(pages);
    await migratePosts(posts);
    
    // Validate results
    await validateMigration();
    
    // Print summary
    printSummary();
    
    process.exit(0);
  } catch (error) {
    console.error(`\n❌ Migration failed: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run migration
migrate();
