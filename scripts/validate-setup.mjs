#!/usr/bin/env node

/**
 * WordPress & Strapi Setup Validation Script
 * 
 * Validates that WordPress and Strapi are properly configured
 * for migration.
 * 
 * Usage:
 *   node scripts/validate-setup.mjs
 */

import 'dotenv/config';

const config = {
  wpGraphqlUrl: process.env.WPGRAPHQL_URL,
  strapiUrl: process.env.STRAPI_URL || 'http://localhost:1337',
  strapiToken: process.env.STRAPI_API_TOKEN,
};

const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
};

function printHeader() {
  console.log('\n' + '='.repeat(60));
  console.log('🔍 WordPress & Strapi Setup Validation');
  console.log('='.repeat(60) + '\n');
}

function printResult(emoji, message, status = 'info') {
  console.log(`${emoji} ${message}`);
  if (status === 'pass') results.passed++;
  if (status === 'fail') results.failed++;
  if (status === 'warn') results.warnings++;
}

function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 Validation Summary');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`⚠️  Warnings: ${results.warnings}`);
  
  if (results.failed === 0) {
    console.log('\n✅ All checks passed! You\'re ready to migrate.');
  } else {
    console.log('\n❌ Some checks failed. Please fix the issues above before migrating.');
  }
  console.log('='.repeat(60) + '\n');
}

async function validateEnvironmentVariables() {
  console.log('📋 Checking Environment Variables...\n');
  
  if (config.wpGraphqlUrl) {
    printResult('✅', `WPGRAPHQL_URL is set: ${config.wpGraphqlUrl}`, 'pass');
  } else {
    printResult('❌', 'WPGRAPHQL_URL is not set', 'fail');
    printResult('  ', 'Set it in .env file or export it: export WPGRAPHQL_URL="https://your-site.com/graphql"');
  }
  
  if (config.strapiUrl) {
    printResult('✅', `STRAPI_URL is set: ${config.strapiUrl}`, 'pass');
  } else {
    printResult('⚠️ ', 'STRAPI_URL not set, using default: http://localhost:1337', 'warn');
  }
  
  if (config.strapiToken) {
    printResult('✅', 'STRAPI_API_TOKEN is set', 'pass');
  } else {
    printResult('❌', 'STRAPI_API_TOKEN is not set', 'fail');
    printResult('  ', 'Get it from Strapi Admin → Settings → API Tokens');
  }
}

async function validateWordPress() {
  console.log('\n🔌 Checking WordPress Connection...\n');
  
  if (!config.wpGraphqlUrl) {
    printResult('⏭️ ', 'Skipping WordPress checks (WPGRAPHQL_URL not set)');
    return;
  }
  
  try {
    const response = await fetch(config.wpGraphqlUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: '{ __schema { queryType { name } } }'
      }),
    });
    
    if (response.ok) {
      printResult('✅', 'WordPress GraphQL endpoint is reachable', 'pass');
      
      const data = await response.json();
      
      if (data.errors) {
        printResult('❌', `GraphQL errors: ${data.errors[0].message}`, 'fail');
      } else {
        printResult('✅', 'GraphQL endpoint is functioning', 'pass');
      }
      
      // Check for required plugins
      const pluginCheck = await fetch(config.wpGraphqlUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `{
            pages(first: 1) { nodes { id } }
            mediaItems(first: 1) { nodes { id } }
          }`
        }),
      });
      
      const pluginData = await pluginCheck.json();
      
      if (pluginData.data?.pages) {
        printResult('✅', 'WPGraphQL plugin is working', 'pass');
      } else {
        printResult('❌', 'WPGraphQL plugin may not be installed', 'fail');
      }
      
      if (pluginData.data?.mediaItems) {
        printResult('✅', 'Media items are accessible', 'pass');
      }
      
    } else {
      printResult('❌', `WordPress endpoint returned ${response.status}`, 'fail');
    }
  } catch (error) {
    printResult('❌', `Failed to connect to WordPress: ${error.message}`, 'fail');
    printResult('  ', 'Check that the WPGRAPHQL_URL is correct and WordPress is running');
  }
}

async function validateStrapi() {
  console.log('\n🔌 Checking Strapi Connection...\n');
  
  if (!config.strapiToken) {
    printResult('⏭️ ', 'Skipping Strapi checks (STRAPI_API_TOKEN not set)');
    return;
  }
  
  try {
    // Test basic connection
    const response = await fetch(`${config.strapiUrl}/api/users/me`, {
      headers: {
        'Authorization': `Bearer ${config.strapiToken}`,
      },
    });
    
    if (response.ok) {
      printResult('✅', 'Strapi API is reachable', 'pass');
      printResult('✅', 'API token is valid', 'pass');
    } else if (response.status === 401) {
      printResult('❌', 'Strapi API token is invalid or expired', 'fail');
      printResult('  ', 'Generate a new token in Strapi Admin → Settings → API Tokens');
    } else {
      printResult('❌', `Strapi API returned ${response.status}`, 'fail');
    }
    
    // Check for required content types
    const contentTypes = [
      { name: 'pages', displayName: 'Page' },
      { name: 'posts', displayName: 'Post' },
      { name: 'categories', displayName: 'Category' },
      { name: 'authors', displayName: 'Author' },
    ];
    
    console.log('\n📦 Checking Strapi Content Types...\n');
    
    for (const ct of contentTypes) {
      try {
        const ctResponse = await fetch(`${config.strapiUrl}/api/${ct.name}?pagination[limit]=1`, {
          headers: {
            'Authorization': `Bearer ${config.strapiToken}`,
          },
        });
        
        if (ctResponse.ok) {
          printResult('✅', `${ct.displayName} content type exists`, 'pass');
        } else if (ctResponse.status === 404) {
          printResult('⚠️ ', `${ct.displayName} content type not found`, 'warn');
          printResult('  ', `Create it in Strapi Admin → Content-Type Builder → Create new collection type`);
        }
      } catch (error) {
        printResult('⚠️ ', `Could not check ${ct.displayName} content type`, 'warn');
      }
    }
    
    // Check upload plugin
    try {
      const uploadResponse = await fetch(`${config.strapiUrl}/api/upload/files?pagination[limit]=1`, {
        headers: {
          'Authorization': `Bearer ${config.strapiToken}`,
        },
      });
      
      if (uploadResponse.ok) {
        printResult('✅', 'Media upload endpoint is accessible', 'pass');
      }
    } catch (error) {
      printResult('⚠️ ', 'Could not check media upload endpoint', 'warn');
    }
    
  } catch (error) {
    printResult('❌', `Failed to connect to Strapi: ${error.message}`, 'fail');
    printResult('  ', 'Check that STRAPI_URL is correct and Strapi is running');
  }
}

async function validateDependencies() {
  console.log('\n📦 Checking Dependencies...\n');
  
  try {
    // Check for form-data
    await import('form-data');
    printResult('✅', 'form-data package is installed', 'pass');
  } catch (error) {
    printResult('❌', 'form-data package is not installed', 'fail');
    printResult('  ', 'Run: npm install form-data');
  }
  
  try {
    // Check for dotenv
    await import('dotenv');
    printResult('✅', 'dotenv package is installed', 'pass');
  } catch (error) {
    printResult('⚠️ ', 'dotenv package is not installed', 'warn');
    printResult('  ', 'Run: npm install dotenv (optional but recommended)');
  }
}

async function main() {
  printHeader();
  
  await validateEnvironmentVariables();
  await validateDependencies();
  await validateWordPress();
  await validateStrapi();
  
  printSummary();
  
  if (results.failed > 0) {
    process.exit(1);
  }
}

main().catch(error => {
  console.error('\n❌ Validation script error:', error);
  process.exit(1);
});
