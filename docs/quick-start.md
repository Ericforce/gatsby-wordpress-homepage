# Quick Start: Popup Forms

Get popup forms up and running in 10 minutes.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- WordPress instance with required plugins (see main README)

## Setup Steps

### 1. Install Dependencies

```bash
# Install Gatsby dependencies
npm install

# Install Strapi (optional - skip if using existing Strapi)
cd strapi
npx create-strapi-app@latest . --quickstart
cd ..
```

### 2. Configure Environment

Create `.env.development`:

```bash
# WordPress
WPGRAPHQL_URL="http://your-wordpress.local/graphql"

# Strapi (popup forms)
GATSBY_STRAPI_URL="http://localhost:1337"
```

### 3. Copy Strapi API Files

If you installed Strapi in step 1:

```bash
# Copy form API to Strapi
cp -r strapi/src/api/popup-form strapi-installation/src/api/
cp -r strapi/src/api/form-submission strapi-installation/src/api/
```

### 4. Start Services

```bash
# Terminal 1: Start Strapi
cd strapi
npm run develop
# Visit http://localhost:1337/admin to create admin account

# Terminal 2: Start Gatsby
npm run develop
# Visit http://localhost:8000
```

### 5. Create a Form in Strapi

1. Open http://localhost:1337/admin
2. Click **Content Manager** → **Popup Forms**
3. Click **Create new entry**
4. Fill in:
   - **Title**: Contact Form
   - **Slug**: contact-form (auto-generated)
   - **Trigger Type**: cta
   - **Fields** (paste this JSON):
     ```json
     [
       {
         "name": "name",
         "type": "text",
         "label": "Full Name",
         "required": true,
         "placeholder": "John Doe"
       },
       {
         "name": "email",
         "type": "email",
         "label": "Email",
         "required": true,
         "placeholder": "you@example.com"
       },
       {
         "name": "message",
         "type": "textarea",
         "label": "Message",
         "required": true,
         "placeholder": "Your message..."
       }
     ]
     ```
   - **Success Message**: `<p>Thank you! We'll be in touch soon.</p>`
   - **Submit Button Text**: Send
   - **Enabled**: Yes
5. Click **Save** and **Publish**

### 6. Configure Permissions

1. In Strapi Admin, go to **Settings** → **Users & Permissions Plugin** → **Roles** → **Public**
2. Under **Popup-form**:
   - Check: `find`, `findOne`, `submit`
3. Click **Save**

### 7. Link Form to WordPress CTA

In WordPress:
1. Edit your Homepage
2. Find a CTA or Hero section with buttons
3. For the button you want to trigger the form:
   - Add a custom field `formSlug` with value `contact-form`
   - OR configure in ACF (see integration-guide.md)

> **Note**: This requires ACF configuration. For quick testing, you can modify `gatsby-node.js` to hardcode a formSlug:

```javascript
// Temporary hardcoded form slug for testing
links: [hero.cta1, hero.cta2]
  .filter(Boolean)
  .map((link, i) => ({
    ...link,
    formSlug: i === 0 ? 'contact-form' : null // First button opens form
  }))
  .map(createLinkNode(node.id))
```

### 8. Test!

1. Visit http://localhost:8000
2. Click the first CTA button on your homepage
3. Modal should open with your contact form
4. Fill it out and submit
5. Check Strapi Admin → Form Submissions to see your entry

## Next Steps

- [ ] Configure email notifications (see integration-guide.md)
- [ ] Add more forms for different use cases
- [ ] Customize form styling
- [ ] Set up proper ACF fields for formSlug
- [ ] Add Cypress tests
- [ ] Deploy to production

## Troubleshooting

### Modal doesn't open

```bash
# Check if forms are loading
# In browser console:
localStorage.debug = '*'
# Reload page and check console logs
```

### Form not found

```bash
# Verify form exists in Strapi
curl http://localhost:1337/api/popup-forms

# Check specific form
curl "http://localhost:1337/api/popup-forms?filters[slug][\$eq]=contact-form"
```

### Submission fails

1. Check Strapi permissions (Public role needs `submit`)
2. Check browser console for errors
3. Look at Network tab in DevTools
4. Check Strapi logs in terminal

### CORS errors

Add to `strapi/config/middlewares.js`:

```javascript
module.exports = [
  'strapi::errors',
  {
    name: 'strapi::cors',
    config: {
      origin: ['http://localhost:8000'],
    },
  },
  // ... rest of middlewares
]
```

## Need Help?

- Read: `docs/popup-forms-setup.md` (detailed setup)
- Read: `docs/integration-guide.md` (advanced configuration)
- Check: `strapi/sample-forms.json` (example forms)
- Run: `npm run test:e2e:open` (see Cypress tests)
