# Popup Forms Setup Guide

This guide explains how to configure popup forms with Strapi and integrate them with your Gatsby site.

## Overview

The popup forms feature allows CMS editors to:
1. Create reusable form definitions in Strapi
2. Link CTAs and buttons to open forms in modals
3. Collect submissions that persist to Strapi
4. Trigger email/webhook notifications

## Architecture

- **Strapi Backend**: Manages form definitions and stores submissions
- **Gatsby Frontend**: Renders forms in accessible modals with validation
- **Modal Manager**: Centralized modal state with focus trap and keyboard navigation

## Setup Instructions

### 1. Configure Strapi

1. Follow the instructions in `/strapi/README.md` to set up Strapi
2. Copy the API files to your Strapi installation
3. Configure permissions in Strapi Admin Panel:
   - Public: `find` and `findOne` on `popup-form`
   - Public: Custom route `submit` for form submissions
4. (Optional) Configure email plugin for notifications

### 2. Create a Form in Strapi

1. Log into Strapi Admin
2. Navigate to "Content Manager" → "Popup Forms"
3. Click "Create new entry"
4. Fill in the form details:

   **Title**: Contact Form
   
   **Slug**: contact-form (auto-generated, used to reference the form)
   
   **Trigger Type**: Select "cta"
   
   **Fields** (JSON):
   ```json
   [
     {
       "name": "name",
       "type": "text",
       "label": "Full Name",
       "required": true,
       "minLength": 2,
       "maxLength": 100,
       "placeholder": "John Doe"
     },
     {
       "name": "email",
       "type": "email",
       "label": "Email Address",
       "required": true,
       "placeholder": "you@example.com"
     },
     {
       "name": "company",
       "type": "text",
       "label": "Company",
       "required": false,
       "placeholder": "Acme Inc."
     },
     {
       "name": "message",
       "type": "textarea",
       "label": "Message",
       "required": true,
       "minLength": 10,
       "maxLength": 500,
       "placeholder": "Tell us about your project..."
     },
     {
       "name": "consent",
       "type": "checkbox",
       "label": "I agree to receive marketing communications",
       "required": false
     }
   ]
   ```
   
   **Success Message**:
   ```
   <p>Thank you for contacting us! We'll get back to you within 24 hours.</p>
   ```
   
   **Submit Button Text**: Send Message
   
   **Integration Target**: your-email@example.com (or webhook URL)
   
   **Enabled**: Yes

5. Click "Save" and "Publish"

### 3. Link Form to CTA in WordPress

To link a CTA button to open a popup form instead of navigating to a URL:

1. In WordPress Admin, edit your Homepage
2. Scroll to the CTA section
3. In the CTA link fields (e.g., "Link 1"):
   - **URL**: Leave empty or use `#` (will be ignored)
   - **Title**: Button text (e.g., "Get Started")
   - **Custom Field**: Add a custom field called `formSlug` with value `contact-form`

**Note**: You'll need to extend the WordPress ACF link field to support the `formSlug` attribute. Add this to your ACF configuration:

```json
{
  "key": "field_form_slug",
  "label": "Form Slug",
  "name": "formSlug",
  "type": "text",
  "instructions": "Enter the slug of a Strapi popup form to open it in a modal",
  "required": 0,
  "parent": "field_62194e26159c5"
}
```

Alternatively, you can use a WordPress plugin like ACF Extended to add custom fields to link fields.

### 4. Configure Environment Variables

Create or update `.env.development` and `.env.production`:

```env
# Strapi API URL
GATSBY_STRAPI_URL=http://localhost:1337
```

For production:
```env
GATSBY_STRAPI_URL=https://your-strapi-domain.com
```

### 5. Test the Form

1. Start your Strapi backend: `cd strapi && npm run develop`
2. Start Gatsby: `npm run develop`
3. Navigate to your homepage
4. Click the CTA button linked to your form
5. The modal should open with your form
6. Fill out and submit the form
7. Check Strapi Admin → Form Submissions to see the entry

## Supported Field Types

### Text Input
```json
{
  "name": "fieldName",
  "type": "text",
  "label": "Field Label",
  "required": true,
  "placeholder": "Optional placeholder",
  "minLength": 2,
  "maxLength": 100
}
```

### Email Input
```json
{
  "name": "email",
  "type": "email",
  "label": "Email Address",
  "required": true
}
```

### Textarea
```json
{
  "name": "message",
  "type": "textarea",
  "label": "Message",
  "required": false,
  "maxLength": 500
}
```

### Select Dropdown
```json
{
  "name": "department",
  "type": "select",
  "label": "Department",
  "required": true,
  "options": [
    { "value": "sales", "label": "Sales" },
    { "value": "support", "label": "Support" },
    { "value": "other", "label": "Other" }
  ]
}
```

### Checkbox
```json
{
  "name": "newsletter",
  "type": "checkbox",
  "label": "Subscribe to newsletter",
  "required": false
}
```

### Radio Group
```json
{
  "name": "budget",
  "type": "radio",
  "label": "Budget Range",
  "required": true,
  "options": [
    { "value": "small", "label": "Under $10k" },
    { "value": "medium", "label": "$10k - $50k" },
    { "value": "large", "label": "Over $50k" }
  ]
}
```

## Custom Validation

Add custom validation with regex patterns:

```json
{
  "name": "phone",
  "type": "text",
  "label": "Phone Number",
  "required": true,
  "pattern": "^[0-9]{10}$",
  "validationMessage": "Please enter a 10-digit phone number"
}
```

## Accessibility Features

The modal implementation includes:
- **Focus trap**: Tab navigation stays within modal
- **Keyboard navigation**: ESC closes modal, Tab/Shift+Tab cycles through fields
- **ARIA labels**: Proper labels and roles for screen readers
- **Error announcements**: Validation errors announced to screen readers
- **Focus restoration**: Focus returns to trigger element on close

## Email Notifications

To send email notifications on form submission, configure Strapi's email plugin:

1. Install email provider:
   ```bash
   npm install @strapi/provider-email-sendgrid
   ```

2. Configure in `strapi/config/plugins.js`:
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
   };
   ```

3. Add `SENDGRID_API_KEY` to `.env`

4. In Strapi, set the form's Integration Target to an email address

## Webhook Notifications

To send submissions to a webhook:

1. Set up your webhook endpoint (e.g., Zapier, Make, custom API)
2. In Strapi, set the form's Integration Target to the webhook URL
3. The webhook will receive a POST request with:
   ```json
   {
     "formSlug": "contact-form",
     "formTitle": "Contact Form",
     "data": {
       "name": "John Doe",
       "email": "john@example.com",
       "message": "Hello world"
     },
     "timestamp": "2024-01-15T12:00:00.000Z"
   }
   ```

## Styling

Forms use the existing design tokens from `vanilla-extract`:
- Colors from `src/colors.css.ts`
- Typography from `src/theme.css.ts`
- Spacing and radii from theme

To customize form styles, edit:
- `src/components/popup-form.css.ts` - Form field styles
- `src/components/modal-manager.css.ts` - Modal container styles

## Testing

### Manual Testing Checklist

- [ ] Modal opens when CTA is clicked
- [ ] Modal closes with X button, ESC key, or overlay click
- [ ] Focus trapped within modal
- [ ] Required field validation works
- [ ] Email validation works
- [ ] Form submits successfully
- [ ] Success message displays
- [ ] Submission appears in Strapi
- [ ] Email/webhook notification sent (if configured)
- [ ] Focus returns to trigger button on close

### Automated Testing

Example Cypress test:

```javascript
describe('Popup Form', () => {
  it('opens modal and submits form', () => {
    cy.visit('/')
    cy.contains('Get Started').click()
    cy.get('[role="dialog"]').should('be.visible')
    cy.get('#name').type('John Doe')
    cy.get('#email').type('john@example.com')
    cy.get('#message').type('Test message')
    cy.get('button[type="submit"]').click()
    cy.contains('Thank you').should('be.visible')
  })

  it('validates required fields', () => {
    cy.visit('/')
    cy.contains('Get Started').click()
    cy.get('button[type="submit"]').click()
    cy.contains('is required').should('be.visible')
  })

  it('closes on ESC key', () => {
    cy.visit('/')
    cy.contains('Get Started').click()
    cy.get('[role="dialog"]').should('be.visible')
    cy.get('body').type('{esc}')
    cy.get('[role="dialog"]').should('not.exist')
  })
})
```

## Troubleshooting

### Modal doesn't open
- Check browser console for errors
- Verify `formSlug` matches a published form in Strapi
- Ensure Strapi is running and accessible
- Check `GATSBY_STRAPI_URL` environment variable

### Form submission fails
- Check Strapi logs for validation errors
- Verify Strapi permissions allow public submission
- Check network tab for API request/response
- Ensure all required fields are filled

### Styling issues
- Clear Gatsby cache: `npm run clean`
- Check vanilla-extract compilation
- Verify theme tokens are properly imported

### Email not sending
- Check Strapi logs for email errors
- Verify email plugin configuration
- Test email provider credentials
- Check Integration Target field is set correctly
