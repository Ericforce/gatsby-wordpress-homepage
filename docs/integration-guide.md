# Popup Forms Integration Guide

This guide walks through the complete integration between Strapi, WordPress, and Gatsby for popup forms.

## System Overview

```
WordPress (CMS) → Gatsby (Frontend) ← Strapi (Forms Backend)
     ↓                    ↓                    ↓
  ACF Fields         Modal Manager      Form Definitions
  Link Config        React Components    Submissions API
```

## Component Flow

1. **Editor creates form in Strapi**: Define fields, validation, success message
2. **Editor links CTA in WordPress**: Adds `formSlug` to button/link
3. **Gatsby build**: Fetches WordPress content and Strapi forms
4. **User clicks CTA**: Modal opens with form from Strapi
5. **User submits form**: Data sent to Strapi, notification triggered
6. **Success**: Modal shows success message

## Step-by-Step Integration

### 1. Strapi Setup (Backend)

```bash
# In project root
cd strapi

# Initialize Strapi (if not already done)
npx create-strapi-app@latest . --quickstart

# Copy API files
cp -r ../strapi/src/api/* ./src/api/
```

Configure permissions in Strapi Admin:
- **Public** role:
  - `popup-form`: `find`, `findOne`
  - Custom route: `submit` (for form submissions)
- **Authenticated** role:
  - `popup-form`: All actions
  - `form-submission`: `find`, `findOne`, `create`

### 2. WordPress ACF Configuration

To enable `formSlug` on links, you need to modify the ACF field groups.

**Option A: Manual Configuration**

1. In WordPress Admin → Custom Fields
2. Edit the field group containing CTA links
3. For each link field (e.g., `cta1`, `cta2`), note that ACF's link field returns an array
4. You'll need to manually add the formSlug in WordPress metadata or use ACF Extended

**Option B: Using ACF Extended**

Install ACF Extended plugin to add custom data to link fields:

```php
// In your theme's functions.php
add_filter('acf/load_field/name=cta1', function($field) {
    $field['wrapper']['data-enable-form-slug'] = true;
    return $field;
});

// Add formSlug field to link data
add_filter('acf/format_value/type=link', function($value, $post_id, $field) {
    if (!is_array($value)) return $value;
    
    // Add formSlug from post meta
    $form_slug = get_post_meta($post_id, $field['name'] . '_formSlug', true);
    if ($form_slug) {
        $value['formSlug'] = $form_slug;
    }
    
    return $value;
}, 10, 3);
```

**Option C: Custom Field (Recommended)**

Add a separate text field for form slug in your ACF group:

```json
{
  "key": "field_hero_cta1_form",
  "label": "CTA1 Form Slug",
  "name": "hero_cta1_form_slug",
  "type": "text",
  "instructions": "Enter a Strapi form slug to open in modal (optional)",
  "parent": "field_62194deb159c0"
}
```

Then update `gatsby-node.js` to map this field:

```javascript
// In createLinkNode function
const createLinkNode = (parent) => ({ url, title, formSlug }, i) => {
  // ... existing code
}

// When creating hero links
links: [
  {
    url: hero.cta1?.url,
    title: hero.cta1?.title,
    formSlug: hero.cta1FormSlug // from separate field
  },
  // ...
].filter(Boolean).map(createLinkNode(node.id))
```

### 3. Gatsby Configuration

The integration is already set up in the codebase:

**Key Files:**
- `gatsby-browser.js` - Wraps app with ModalProvider
- `gatsby-ssr.js` - SSR support for modal
- `src/hooks/use-forms.js` - Fetches forms from Strapi
- `src/components/modal-manager.js` - Modal state and rendering
- `src/components/popup-form.js` - Form rendering and validation
- `src/components/modal-button-list.js` - Connects buttons to modals

**Environment Variables:**

```bash
# .env.development
WPGRAPHQL_URL="http://your-wordpress-site.local/graphql"
GATSBY_STRAPI_URL="http://localhost:1337"

# .env.production
WPGRAPHQL_URL="https://your-wordpress-site.com/graphql"
GATSBY_STRAPI_URL="https://your-strapi-domain.com"
```

### 4. Creating Your First Form

1. **Start Strapi**:
   ```bash
   cd strapi
   npm run develop
   ```

2. **Create Form** in Strapi Admin (http://localhost:1337/admin):
   - Navigate to Content Manager → Popup Forms
   - Click "Create new entry"
   - Use example from `strapi/sample-forms.json`

3. **Publish** the form

4. **Test** the API:
   ```bash
   curl http://localhost:1337/api/popup-forms?filters[slug][$eq]=contact-form
   ```

### 5. Linking Form to CTA

In WordPress:
1. Edit Homepage
2. Find Hero or CTA section
3. For a button/link:
   - **URL**: `#` or leave empty
   - **Title**: Button text (e.g., "Get Started")
   - **Form Slug Field**: `contact-form` (your Strapi form slug)

### 6. Testing

1. **Start development**:
   ```bash
   # Terminal 1 - Strapi
   cd strapi && npm run develop

   # Terminal 2 - Gatsby
   npm run develop
   ```

2. **Visit** http://localhost:8000

3. **Click** the CTA button

4. **Expected behavior**:
   - Modal opens
   - Form fields visible
   - Validation works
   - Submission succeeds
   - Success message displays

5. **Verify** in Strapi Admin → Form Submissions

## Advanced Configuration

### Custom Validation

Add custom validation rules in form fields JSON:

```json
{
  "name": "website",
  "type": "text",
  "label": "Website",
  "pattern": "^https?://.*",
  "validationMessage": "Please enter a valid URL starting with http:// or https://"
}
```

### Email Notifications

Install email provider in Strapi:

```bash
cd strapi
npm install @strapi/provider-email-sendgrid
```

Configure in `strapi/config/plugins.js`:

```javascript
module.exports = {
  email: {
    config: {
      provider: 'sendgrid',
      providerOptions: {
        apiKey: process.env.SENDGRID_API_KEY,
      },
      settings: {
        defaultFrom: 'noreply@yoursite.com',
        defaultReplyTo: 'support@yoursite.com',
      },
    },
  },
}
```

Set form's Integration Target to email address.

### Webhook Integration

For Zapier, Make, or custom webhooks:

1. Set Integration Target to webhook URL
2. Webhook receives POST with:
   ```json
   {
     "formSlug": "contact-form",
     "formTitle": "Contact Form",
     "data": { "name": "...", "email": "..." },
     "timestamp": "2024-01-15T12:00:00.000Z"
   }
   ```

### Custom Styling

Override form styles in your theme:

```typescript
// src/components/custom-form.css.ts
import { style } from "@vanilla-extract/css"
import { theme } from "../theme.css"

export const customInput = style({
  // Your custom styles
  borderColor: theme.colors.primary,
  // ...
})
```

Apply in component:

```jsx
import * as customStyles from "./custom-form.css"

<input className={customStyles.customInput} />
```

## Troubleshooting

### Forms not loading

**Symptom**: Modal opens but no form renders

**Solutions**:
1. Check browser console for fetch errors
2. Verify `GATSBY_STRAPI_URL` is correct
3. Ensure Strapi is running
4. Check Strapi permissions (public `find` access)
5. Verify form is published in Strapi

```bash
# Test Strapi API
curl http://localhost:1337/api/popup-forms

# Check form by slug
curl "http://localhost:1337/api/popup-forms?filters[slug][\$eq]=contact-form"
```

### Modal won't open

**Symptom**: Clicking button doesn't open modal

**Solutions**:
1. Check `data-form-slug` attribute on button
2. Verify form slug exists in Strapi
3. Check browser console for React errors
4. Ensure ModalProvider wraps app (gatsby-browser.js)

```jsx
// Debug: Add console log in modal-button-list.js
onClick: (e) => {
  console.log('Opening form:', link.formSlug)
  e.preventDefault()
  openModal(link.formSlug)
}
```

### Submission fails

**Symptom**: Form submits but shows error

**Solutions**:
1. Check Strapi logs for validation errors
2. Verify public submission permissions
3. Check network tab for API response
4. Ensure all required fields are filled

```bash
# Test submission manually
curl -X POST http://localhost:1337/api/popup-forms/submit \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "contact-form",
    "data": {
      "name": "Test",
      "email": "test@example.com"
    }
  }'
```

### Build-time vs Runtime Forms

**Build-time**: Forms fetched during `gatsby build`, baked into static site
**Runtime**: Forms fetched when app loads in browser

Current implementation uses runtime fetching for flexibility.

To switch to build-time:

```javascript
// gatsby-node.js
exports.onPreInit = async () => {
  const response = await fetch(`${process.env.GATSBY_STRAPI_URL}/api/popup-forms`)
  const forms = await response.json()
  // Store forms in GraphQL
}
```

## Performance Optimization

### Lazy Load Modal

Modal renders only when opened (via React portal).

### Form Validation

Client-side validation reduces server requests.

### Caching

Forms cached in React state after first fetch.

### Bundle Size

- Modal components tree-shaken when not used
- Vanilla-extract generates minimal CSS
- No external dependencies (e.g., jQuery, Bootstrap)

## Security Considerations

### CORS

Configure Strapi CORS in `config/middlewares.js`:

```javascript
module.exports = [
  // ... other middlewares
  {
    name: 'strapi::cors',
    config: {
      origin: ['http://localhost:8000', 'https://yoursite.com'],
    },
  },
]
```

### Rate Limiting

Add rate limiting to submission endpoint:

```javascript
// strapi/src/api/popup-form/routes/popup-form.js
{
  method: 'POST',
  path: '/popup-forms/submit',
  handler: 'popup-form.submit',
  config: {
    auth: false,
    middlewares: ['plugin::users-permissions.rateLimit'],
  },
}
```

### Input Sanitization

Strapi automatically sanitizes inputs. For additional protection:

```javascript
// strapi/src/api/popup-form/controllers/popup-form.js
const sanitize = (str) => {
  return str.replace(/[<>]/g, '')
}

const sanitizedData = Object.entries(data).reduce((acc, [key, value]) => {
  acc[key] = typeof value === 'string' ? sanitize(value) : value
  return acc
}, {})
```

## Testing

### Unit Tests

```javascript
// src/components/__tests__/popup-form.test.js
import { render, screen, fireEvent } from '@testing-library/react'
import PopupForm from '../popup-form'

test('validates required fields', () => {
  const form = {
    fields: [
      { name: 'email', type: 'email', label: 'Email', required: true }
    ]
  }
  render(<PopupForm form={form} />)
  
  fireEvent.click(screen.getByText('Submit'))
  expect(screen.getByText(/required/i)).toBeInTheDocument()
})
```

### E2E Tests

See `cypress/e2e/popup-forms.cy.js` for complete test suite.

Run tests:

```bash
# Install Cypress
npm install -D cypress

# Run tests
npx cypress open
```

## Production Deployment

### Checklist

- [ ] Strapi deployed and accessible
- [ ] Environment variables configured
- [ ] Email provider configured (if using)
- [ ] Webhook endpoints tested (if using)
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Forms tested in staging
- [ ] Analytics tracking added (optional)

### Environment Variables

```bash
# Gatsby Cloud / Netlify / Vercel
GATSBY_STRAPI_URL=https://strapi.yoursite.com

# Strapi (Heroku / Railway / DigitalOcean)
SENDGRID_API_KEY=your-key-here
DATABASE_URL=postgres://...
```

### Monitoring

Monitor form submissions in Strapi Admin or set up alerts:

```javascript
// strapi/src/api/popup-form/controllers/popup-form.js
// Add logging/monitoring
strapi.log.info('Form submission', {
  formSlug: slug,
  timestamp: new Date().toISOString()
})
```

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review `docs/popup-forms-setup.md`
3. Check Strapi documentation: https://docs.strapi.io
4. Check Gatsby documentation: https://www.gatsbyjs.com/docs
