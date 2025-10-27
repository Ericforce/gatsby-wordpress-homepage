# Strapi Backend for Popup Forms

This directory contains the Strapi configuration and API for managing popup forms.

## Setup

1. Initialize a new Strapi project (if not already done):
   ```bash
   npx create-strapi-app@latest strapi --quickstart
   ```

2. Copy the API files from this directory into your Strapi installation:
   - `src/api/popup-form/` → Manages popup form definitions
   - `src/api/form-submission/` → Stores form submissions

3. Configure permissions in Strapi Admin:
   - Public access: `find` and `findOne` for `popup-form`
   - Public access: `submit` endpoint for form submissions
   - Authenticated access: All permissions for managing forms and viewing submissions

## Content Type: Popup Form

### Fields

- **title** (String, required): Display name of the form
- **slug** (UID, required): Unique identifier used to reference the form
- **triggerType** (Enum): How the form is triggered - "cta", "link", or "auto"
- **fields** (JSON, required): Schema defining form fields, e.g.:
  ```json
  [
    {
      "name": "email",
      "type": "email",
      "label": "Email Address",
      "required": true,
      "placeholder": "you@example.com"
    },
    {
      "name": "name",
      "type": "text",
      "label": "Full Name",
      "required": true,
      "minLength": 2,
      "maxLength": 100
    },
    {
      "name": "message",
      "type": "textarea",
      "label": "Message",
      "required": false,
      "maxLength": 500
    }
  ]
  ```
- **successMessage** (Rich Text): Message shown after successful submission
- **submitButtonText** (String): Text for the submit button
- **integrationTarget** (String): Email address or webhook URL for notifications
- **enabled** (Boolean): Whether the form is active

### Supported Field Types

- `text`: Single-line text input
- `email`: Email input with validation
- `textarea`: Multi-line text input
- `select`: Dropdown selection (requires `options` array)
- `checkbox`: Checkbox input
- `radio`: Radio button group (requires `options` array)

### Field Properties

- `name`: Field identifier (required)
- `type`: Field type (required)
- `label`: Display label (required)
- `required`: Whether field is mandatory (boolean)
- `placeholder`: Placeholder text
- `minLength`: Minimum character length
- `maxLength`: Maximum character length
- `pattern`: Regex pattern for validation
- `validationMessage`: Custom validation error message
- `options`: Array of options for select/radio fields

## API Endpoints

### Get All Forms
```
GET /api/popup-forms
```

### Get Form by Slug
```
GET /api/popup-forms?filters[slug][$eq]=contact-form
```

### Submit Form
```
POST /api/popup-forms/submit
Content-Type: application/json

{
  "slug": "contact-form",
  "data": {
    "email": "user@example.com",
    "name": "John Doe",
    "message": "Hello world"
  }
}
```

## Integration with Gatsby

The Gatsby frontend can fetch form definitions at build time or dynamically:

```javascript
// Build-time (gatsby-node.js)
const response = await fetch('http://localhost:1337/api/popup-forms');
const forms = await response.json();

// Runtime (React component)
const form = await fetch(`${STRAPI_URL}/api/popup-forms?filters[slug][$eq]=${slug}`);
```

## Email Configuration

To enable email notifications, configure Strapi's email plugin in `config/plugins.js`:

```javascript
module.exports = {
  email: {
    config: {
      provider: 'sendgrid', // or 'nodemailer', 'amazon-ses', etc.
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
