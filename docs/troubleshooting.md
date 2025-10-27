# Troubleshooting Guide

This guide helps resolve common issues when working with Strapi CMS and Gatsby.

## Table of Contents

- [Strapi Issues](#strapi-issues)
- [Gatsby Issues](#gatsby-issues)
- [Connection Issues](#connection-issues)
- [Content Issues](#content-issues)
- [Build and Deploy Issues](#build-and-deploy-issues)
- [Performance Issues](#performance-issues)

## Strapi Issues

### Strapi Won't Start

**Symptom:** `npm run develop` fails or Strapi doesn't start

**Common Causes & Solutions:**

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::1337
```

**Solution:**
```sh
# Find process using port 1337
lsof -i :1337

# Kill the process (replace PID with actual process ID)
kill -9 PID

# Or use a different port
PORT=1338 npm run develop
```

#### Database Connection Failed
```
Error: connect ECONNREFUSED
```

**Solution:**
```sh
# For SQLite (development)
# Delete database and restart
rm .tmp/data.db
npm run develop

# For PostgreSQL/MySQL
# Check database is running
# Verify credentials in config/database.js
```

#### Node Version Mismatch
```
Error: The engine "node" is incompatible
```

**Solution:**
```sh
# Check your Node version
node --version

# Use correct version (Strapi requires Node 14+, 16, or 18)
nvm use 18

# Or update Node.js
nvm install 18
```

### Strapi Admin Panel Won't Load

**Symptom:** Blank screen or "Failed to fetch" error

**Solution:**

1. Clear Strapi cache and rebuild:
   ```sh
   npm run strapi cache clear
   npm run build
   npm run develop
   ```

2. Clear browser cache:
   - Chrome: Ctrl+Shift+Delete (Cmd+Shift+Delete on Mac)
   - Select "Cached images and files"
   - Clear data

3. Check browser console for errors:
   - Open DevTools (F12)
   - Look for error messages
   - Often CORS or API token issues

### Content Types Not Appearing

**Symptom:** Created content types don't show in admin panel

**Solution:**

1. Rebuild Strapi admin:
   ```sh
   npm run build
   npm run develop
   ```

2. Check for errors in terminal during build

3. Verify content type files exist:
   ```sh
   ls -la src/api/*/content-types/*/*
   ```

### Cannot Save Content

**Symptom:** "An error occurred" when trying to save content

**Possible Causes:**

#### Missing Required Fields
- Check that all required fields are filled
- Look for red asterisks (*) next to field labels

#### Validation Errors
- Check field formats (e.g., valid URLs, email addresses)
- Verify JSON fields have valid JSON syntax

#### Permission Issues
- Check role permissions in Settings > Users & Permissions
- Ensure your user has create/update permissions

#### Database Issues
- Check database connection
- Verify database disk space
- Check database logs

**Solution:**
```sh
# Check Strapi logs
npm run develop

# Look for specific error messages
# Often provides details about validation failures
```

### API Returns 403 Forbidden

**Symptom:** API requests return 403 error

**Solution:**

1. **Check Public Permissions:**
   - Go to Settings > Users & Permissions > Roles > Public
   - Enable `find` and `findOne` for your content types
   - Save changes

2. **Verify API Token:**
   ```sh
   # Test with curl
   curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:1337/api/homepage
   ```

3. **Check Token Permissions:**
   - Go to Settings > API Tokens
   - Verify token has correct permissions
   - Regenerate token if needed

### Strapi Cache Issues

**Symptom:** Old content showing, changes not appearing

**Solution:**

**Clear Strapi cache:**
```sh
# In your Strapi directory
npm run strapi cache clear

# Or manually delete cache
rm -rf .cache
rm -rf build
```

**Restart with clean cache:**
```sh
npm run build
npm run develop
```

## Gatsby Issues

### Gatsby Build Fails

**Symptom:** `gatsby build` or `gatsby develop` exits with errors

**Common Errors:**

#### GraphQL Query Errors
```
Error: Field "xyz" must not have a selection since type "String" has no subfields.
```

**Solution:**
```sh
# Clear Gatsby cache
gatsby clean

# Check your GraphQL queries in components
# Verify field names match Strapi data structure

# Test queries in GraphiQL
http://localhost:8000/___graphql
```

#### Missing Environment Variables
```
Error: gatsby-source-strapi requires apiURL to be configured
```

**Solution:**
```sh
# Verify .env.development exists
ls -la .env.development

# Check variable is set
cat .env.development | grep STRAPI

# Restart Gatsby to load new env vars
gatsby develop
```

#### Plugin Errors
```
Error: Cannot find module 'gatsby-source-strapi'
```

**Solution:**
```sh
# Reinstall dependencies
rm -rf node_modules
yarn install

# Or
npm install

# Verify plugin is in package.json
cat package.json | grep gatsby-source-strapi
```

### Content Not Appearing on Gatsby Site

**Symptom:** Strapi content exists but doesn't show on Gatsby site

**Solution:**

1. **Check content is published in Strapi:**
   - Draft content won't appear
   - Click "Publish" in Strapi admin

2. **Verify API permissions:**
   - Content type must have public `find` permission
   - Check Settings > Users & Permissions > Public

3. **Clear Gatsby cache:**
   ```sh
   gatsby clean
   gatsby develop
   ```

4. **Check GraphQL data:**
   - Open http://localhost:8000/___graphql
   - Query your content:
     ```graphql
     {
       allStrapiBlogPost {
         nodes {
           id
           title
         }
       }
     }
     ```

5. **Verify source plugin configuration:**
   ```js
   // gatsby-config.js
   {
     resolve: "gatsby-source-strapi",
     options: {
       apiURL: process.env.STRAPI_API_URL,
       accessToken: process.env.STRAPI_API_TOKEN,
       collectionTypes: ["blog-post"], // Check this matches Strapi
       singleTypes: ["homepage"],
     },
   }
   ```

### Images Not Loading

**Symptom:** Broken images on Gatsby site

**Solution:**

1. **Check image URLs in GraphQL:**
   ```graphql
   {
     strapiBlogPost {
       image {
         url
         localFile {
           publicURL
         }
       }
     }
   }
   ```

2. **Verify gatsby-plugin-image is installed:**
   ```sh
   yarn add gatsby-plugin-image gatsby-plugin-sharp gatsby-transformer-sharp
   ```

3. **Check CORS settings in Strapi:**
   ```js
   // config/middlewares.js
   {
     name: 'strapi::cors',
     config: {
       origin: ['http://localhost:8000', 'https://your-gatsby-site.com'],
     },
   }
   ```

4. **Use correct image component:**
   ```jsx
   import { GatsbyImage, getImage } from "gatsby-plugin-image"
   
   const image = getImage(props.image)
   return <GatsbyImage image={image} alt={props.alt} />
   ```

## Connection Issues

### Cannot Connect to Strapi

**Symptom:** Gatsby can't fetch data from Strapi

**Check Connection:**

```sh
# Test Strapi is accessible
curl http://localhost:1337/api

# Should return: {"data":{"attributes":{...}}}
```

**Solutions:**

1. **Verify Strapi is running:**
   ```sh
   # In Strapi directory
   npm run develop
   
   # Should see: "Project information" and "Server running"
   ```

2. **Check URL is correct:**
   ```sh
   # In Gatsby directory
   echo $STRAPI_API_URL
   
   # Should be: http://localhost:1337 (no trailing slash)
   ```

3. **Firewall/Network Issues:**
   ```sh
   # Ping localhost
   ping localhost
   
   # Check port is open
   nc -zv localhost 1337
   ```

### CORS Errors

**Symptom:** Browser console shows CORS policy errors

```
Access to fetch at 'http://localhost:1337' has been blocked by CORS policy
```

**Solution:**

Edit Strapi `config/middlewares.js`:

```js
module.exports = [
  'strapi::errors',
  'strapi::security',
  {
    name: 'strapi::cors',
    config: {
      enabled: true,
      origin: [
        'http://localhost:8000',
        'http://localhost:9000',
        'https://your-production-domain.com',
      ],
      headers: '*',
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

Restart Strapi after changes.

## Content Issues

### Rich Text Not Rendering

**Symptom:** Blog post content appears as plain text or HTML

**Solution:**

1. **Use dangerouslySetInnerHTML for HTML:**
   ```jsx
   <div 
     dangerouslySetInnerHTML={{ 
       __html: post.content 
     }} 
   />
   ```

2. **Or use Markdown processor:**
   ```sh
   yarn add react-markdown
   ```
   ```jsx
   import ReactMarkdown from 'react-markdown'
   
   <ReactMarkdown>{post.content}</ReactMarkdown>
   ```

3. **For Strapi Rich Text (Blocks):**
   ```sh
   yarn add @strapi/blocks-react-renderer
   ```
   ```jsx
   import { BlocksRenderer } from '@strapi/blocks-react-renderer'
   
   <BlocksRenderer content={post.content} />
   ```

### Missing Relationships

**Symptom:** Related content not appearing

**Solution:**

1. **Populate relations in Strapi query:**
   ```graphql
   {
     strapiBlogPost {
       title
       author {
         name
         email
       }
     }
   }
   ```

2. **Configure gatsby-source-strapi:**
   ```js
   // gatsby-config.js
   {
     resolve: "gatsby-source-strapi",
     options: {
       apiURL: process.env.STRAPI_API_URL,
       accessToken: process.env.STRAPI_API_TOKEN,
       collectionTypes: [
         {
           singularName: "blog-post",
           populate: {
             author: "*",
             image: "*",
           },
         },
       ],
     },
   }
   ```

### Duplicate Content

**Symptom:** Content appears multiple times

**Solution:**

1. **Check for duplicate entries in Strapi:**
   - Go to Content Manager
   - Delete duplicate entries

2. **Check Gatsby queries:**
   ```graphql
   {
     allStrapiBlogPost {
       nodes {
         id  # Make sure id is unique
         title
       }
     }
   }
   ```

3. **Use unique keys in React:**
   ```jsx
   {posts.map((post) => (
     <article key={post.id}> {/* Use unique id */}
       <h2>{post.title}</h2>
     </article>
   ))}
   ```

## Build and Deploy Issues

### Production Build Fails

**Symptom:** `gatsby build` works locally but fails in production

**Solution:**

1. **Check environment variables:**
   ```sh
   # Verify production env vars are set
   echo $STRAPI_API_URL
   echo $STRAPI_API_TOKEN
   ```

2. **Use production Strapi URL:**
   ```sh
   # .env.production
   STRAPI_API_URL=https://your-strapi-production.com
   STRAPI_API_TOKEN=production_token_here
   ```

3. **Check Strapi is accessible from build environment:**
   ```sh
   curl https://your-strapi-production.com/api
   ```

4. **Verify API token works:**
   ```sh
   curl -H "Authorization: Bearer YOUR_TOKEN" \
     https://your-strapi-production.com/api/homepage
   ```

### Gatsby Cloud Build Timeouts

**Symptom:** Builds timeout on Gatsby Cloud

**Solution:**

1. **Optimize image processing:**
   ```js
   // gatsby-config.js
   {
     resolve: "gatsby-plugin-image",
     options: {
       defaults: {
         formats: ["auto", "webp"],
         quality: 75,
       },
     },
   }
   ```

2. **Limit concurrent API requests:**
   ```js
   // gatsby-config.js
   {
     resolve: "gatsby-source-strapi",
     options: {
       apiURL: process.env.STRAPI_API_URL,
       accessToken: process.env.STRAPI_API_TOKEN,
       collectionTypes: ["blog-post"],
       queryLimit: 100,
     },
   }
   ```

3. **Contact Gatsby Cloud support** for build resource limits

### Preview Not Updating

**Symptom:** Gatsby Cloud preview doesn't show latest content

**Solution:**

1. **Set up Strapi webhook:**
   - Install Gatsby Preview plugin in Strapi
   - Configure webhook URL from Gatsby Cloud
   - Test webhook in Strapi settings

2. **Manual trigger:**
   - Go to Gatsby Cloud dashboard
   - Click "Trigger build"
   - Select "Clear cache & rebuild"

3. **Check webhook logs in Strapi:**
   - Settings > Webhooks
   - View webhook history
   - Check for failed requests

## Performance Issues

### Slow Gatsby Builds

**Symptom:** Builds take too long

**Solution:**

1. **Enable incremental builds:**
   ```js
   // gatsby-config.js
   {
     resolve: "gatsby-source-strapi",
     options: {
       apiURL: process.env.STRAPI_API_URL,
       accessToken: process.env.STRAPI_API_TOKEN,
       collectionTypes: ["blog-post"],
       // Only fetch changed content
       incrementalUpdate: true,
     },
   }
   ```

2. **Optimize images during build:**
   - Reduce source image sizes in Strapi
   - Use appropriate formats (WEBP)
   - Limit number of image variants

3. **Use Gatsby Cloud** for faster builds

### Slow Strapi Response Times

**Symptom:** API requests are slow

**Solution:**

1. **Add database indexes:**
   ```js
   // In Strapi model schema
   {
     "indexes": [
       {
         "name": "blog_post_slug_index",
         "columns": ["slug"]
       }
     ]
   }
   ```

2. **Enable caching:**
   ```js
   // config/middlewares.js
   {
     name: 'strapi::cache',
     config: {
       maxAge: 1000 * 60 * 60, // 1 hour
     },
   }
   ```

3. **Optimize database queries:**
   - Limit populated relations
   - Use pagination
   - Add database indexes

4. **Use production database:**
   - SQLite is for development only
   - Use PostgreSQL or MySQL in production

### High Memory Usage

**Symptom:** Out of memory errors during builds

**Solution:**

1. **Increase Node.js memory:**
   ```sh
   # In package.json
   {
     "scripts": {
       "build": "NODE_OPTIONS='--max_old_space_size=4096' gatsby build"
     }
   }
   ```

2. **Process images in batches:**
   ```js
   // gatsby-node.js
   exports.createPages = async ({ actions }) => {
     // Process in batches of 50
     const batchSize = 50;
     // ... batching logic
   }
   ```

3. **Reduce concurrent image processing:**
   ```sh
   # Use fewer CPU cores
   GATSBY_CPU_COUNT=2 gatsby build
   ```

## Getting More Help

### Enable Debug Mode

**Strapi debug:**
```sh
# Show detailed logs
NODE_ENV=development npm run develop

# Or
DEBUG=strapi:* npm run develop
```

**Gatsby debug:**
```sh
# Verbose logging
gatsby develop --verbose

# Show GraphQL errors
GATSBY_GRAPHQL_IDE=playground gatsby develop
```

### Check Logs

**Strapi logs:**
- Terminal output during `npm run develop`
- Check `logs/` directory if configured

**Gatsby logs:**
- Terminal output
- `.cache/` directory for build artifacts
- Browser console for client-side errors

### Community Resources

- **Strapi Discord:** https://discord.strapi.io/
- **Gatsby Discord:** https://gatsby.dev/discord
- **Stack Overflow:** Tag questions with `strapi` and `gatsby`
- **GitHub Issues:**
  - Strapi: https://github.com/strapi/strapi/issues
  - Gatsby: https://github.com/gatsbyjs/gatsby/issues

### Professional Support

- **Strapi Enterprise:** https://strapi.io/enterprise
- **Gatsby Cloud Support:** https://support.gatsbyjs.com/
- **Hire a Developer:** Strapi and Gatsby experts available on Upwork, Toptal, etc.

## Prevention Tips

### Regular Maintenance

✅ **Keep dependencies updated:**
```sh
# Check for updates
npm outdated

# Update packages
npm update
```

✅ **Monitor performance:**
- Set up error tracking (Sentry, Bugsnag)
- Monitor build times
- Check API response times

✅ **Backup regularly:**
- Database backups
- Media library backups
- Configuration backups

✅ **Test before deploying:**
- Run builds locally
- Test on staging environment
- Verify content appears correctly

### Best Practices

✅ **Use environment variables** for all config
✅ **Enable draft/publish** workflow in Strapi
✅ **Set up proper permissions** for different roles
✅ **Clear caches** after major changes
✅ **Document custom configurations** for your team
✅ **Version control** your config files
✅ **Monitor error logs** regularly

---

**Still having issues?** Check the main [README](../README.md) or open an issue on GitHub.
