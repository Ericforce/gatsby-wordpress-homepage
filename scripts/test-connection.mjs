#!/usr/bin/env node

/**
 * Test WordPress GraphQL Connection
 * 
 * Simple script to test if WordPress GraphQL endpoint is accessible
 * and returning data correctly.
 * 
 * Usage:
 *   WPGRAPHQL_URL=https://example.com/graphql node scripts/test-connection.mjs
 */

const WPGRAPHQL_URL = process.env.WPGRAPHQL_URL;

if (!WPGRAPHQL_URL) {
  console.error('❌ Error: WPGRAPHQL_URL environment variable is required');
  console.error('\nUsage:');
  console.error('  WPGRAPHQL_URL=https://example.com/graphql node scripts/test-connection.mjs');
  process.exit(1);
}

async function testConnection() {
  console.log('\n🔍 Testing WordPress GraphQL Connection...\n');
  console.log(`Endpoint: ${WPGRAPHQL_URL}\n`);
  
  try {
    // Test 1: Basic connection
    console.log('1️⃣  Testing basic connection...');
    const response = await fetch(WPGRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: '{ __schema { queryType { name } } }'
      }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    console.log('   ✅ Connection successful!\n');
    
    // Test 2: Fetch pages
    console.log('2️⃣  Fetching pages...');
    const pagesResponse = await fetch(WPGRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query {
            pages(first: 5) {
              nodes {
                id
                title
                slug
              }
            }
          }
        `
      }),
    });
    
    const pagesData = await pagesResponse.json();
    
    if (pagesData.errors) {
      console.log('   ⚠️  GraphQL errors:', pagesData.errors[0].message);
    } else {
      const pages = pagesData.data?.pages?.nodes || [];
      console.log(`   ✅ Found ${pages.length} pages:`);
      pages.forEach(page => {
        console.log(`      - ${page.title} (/${page.slug})`);
      });
    }
    
    console.log('');
    
    // Test 3: Fetch media
    console.log('3️⃣  Fetching media...');
    const mediaResponse = await fetch(WPGRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query {
            mediaItems(first: 5) {
              nodes {
                id
                title
                sourceUrl
              }
            }
          }
        `
      }),
    });
    
    const mediaData = await mediaResponse.json();
    
    if (mediaData.errors) {
      console.log('   ⚠️  GraphQL errors:', mediaData.errors[0].message);
    } else {
      const media = mediaData.data?.mediaItems?.nodes || [];
      console.log(`   ✅ Found ${media.length} media items:`);
      media.slice(0, 3).forEach(item => {
        console.log(`      - ${item.title || 'Untitled'}`);
      });
    }
    
    console.log('');
    
    // Test 4: Check for homepage
    console.log('4️⃣  Checking for homepage...');
    const homepageResponse = await fetch(WPGRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query {
            pages(where: { name: "homepage" }) {
              nodes {
                id
                title
                homepage {
                  description
                }
              }
            }
          }
        `
      }),
    });
    
    const homepageData = await homepageResponse.json();
    
    if (homepageData.errors) {
      console.log('   ⚠️  No homepage found or ACF fields not exposed to GraphQL');
    } else {
      const homepage = homepageData.data?.pages?.nodes?.[0];
      if (homepage) {
        console.log(`   ✅ Homepage found: ${homepage.title}`);
        if (homepage.homepage?.description) {
          console.log(`      Description: ${homepage.homepage.description.substring(0, 60)}...`);
        }
      } else {
        console.log('   ⚠️  No homepage found');
      }
    }
    
    console.log('\n✅ Connection test complete!\n');
    console.log('You can now run the migration:');
    console.log('  npm run migrate:dry-run\n');
    
  } catch (error) {
    console.error('\n❌ Connection test failed:');
    console.error(`   ${error.message}\n`);
    console.error('Please check:');
    console.error('  - WPGRAPHQL_URL is correct');
    console.error('  - WordPress site is accessible');
    console.error('  - WPGraphQL plugin is installed and activated\n');
    process.exit(1);
  }
}

testConnection();
