# Editor Workflows Guide

This guide explains how content editors can manage website content using the Strapi CMS admin interface.

## Table of Contents

- [Accessing Strapi Admin](#accessing-strapi-admin)
- [Managing Homepage Content](#managing-homepage-content)
- [Managing Blog Posts](#managing-blog-posts)
- [Managing Popup Forms](#managing-popup-forms)
- [Working with Media](#working-with-media)
- [Publishing Workflow](#publishing-workflow)

## Accessing Strapi Admin

### Local Development

1. Ensure Strapi is running:
   ```sh
   cd my-strapi-cms
   npm run develop
   ```

2. Open your browser to: `http://localhost:1337/admin`

3. Log in with your admin credentials

### Production

Your Strapi admin URL will be at your deployed domain:
- Example: `https://cms.yourwebsite.com/admin`

## Managing Homepage Content

The homepage is a **Single Type**, meaning there's only one homepage that you edit and update.

### Editing the Homepage

1. In the Strapi admin sidebar, click **Content Manager**
2. Under **Single Types**, click **Homepage**
3. You'll see the homepage editor with multiple sections

### Homepage Fields

#### Basic Information

**Title** (required)
- This is your page's SEO title
- Appears in browser tabs and search results
- Example: "Welcome to Acme Corporation"

**Description** (required)
- SEO meta description for search engines
- Keep it under 160 characters
- Example: "Acme provides innovative solutions for modern businesses."

**Image** (optional)
- Social sharing image (OG image)
- Recommended size: 1200x630px
- Appears when homepage is shared on social media

#### Hero Section

The hero is the first thing visitors see on your homepage.

**Kicker** (optional)
- Small text above the main heading
- Example: "Introducing our new product"

**Heading** (required)
- Main headline of your homepage
- Example: "Build Better Products Faster"

**Subhead** (optional)
- Supporting text below the heading
- 1-2 sentences explaining your value proposition

**Image** (optional)
- Hero image or illustration
- Recommended size: 1600x900px

**Links** (optional)
- Add call-to-action buttons
- Click "+ Add component" to add a link
- Each link needs:
  - **Text**: Button label (e.g., "Get Started")
  - **href**: URL to link to (e.g., "/contact" or "https://example.com")

### Content Sections

The `content` field is where you add sections to your homepage. Each section appears in order on the page.

#### Adding a Section

1. Scroll to the **Content** field
2. Click **"+ Add a component to content"**
3. Choose a section type from the dropdown

#### Section Types

**Feature List**
- Showcase product features or services
- Includes heading, description, and repeatable feature items
- Each feature has: heading, text, and optional image

**Benefit List**
- Highlight customer benefits
- Similar to features but focused on outcomes
- Each benefit has: heading, text, and optional image

**Logo List**
- Display client logos or partner brands
- Optional heading and text
- Each logo needs: alt text, image, and optional link

**Product List**
- Showcase products or offerings
- Each product has: heading, text, image, and links

**Testimonial List**
- Show customer reviews or quotes
- Each testimonial has: quote text, source name, and optional avatar

**Stat List**
- Display impressive numbers or metrics
- Example: "500+ customers", "99% uptime"
- Each stat has: value, label, and heading

**CTA Section**
- Call-to-action banner
- Encourage visitors to take action
- Includes: heading, text, image, and action links

### Reordering Sections

To change the order of homepage sections:

1. Use the drag handle (⋮⋮) on the left of each section
2. Drag sections up or down to reorder
3. Save your changes

### Removing a Section

1. Click the trash icon (🗑) on the section you want to remove
2. Confirm the deletion
3. Save your changes

### Example Homepage Structure

```
Hero Section
├─ Heading: "Welcome to Acme"
├─ Subhead: "We help businesses grow"
└─ Links: [Get Started, Learn More]

Content Sections
├─ Logo List
│  └─ Show trusted client logos
├─ Feature List
│  ├─ Feature: Fast Performance
│  ├─ Feature: Secure by Default
│  └─ Feature: Easy to Use
├─ Testimonial List
│  ├─ Testimonial: "Best product ever!" - Jane Doe
│  └─ Testimonial: "Saved us hours!" - John Smith
├─ Stat List
│  ├─ Stat: 10,000+ Users
│  └─ Stat: 99.9% Uptime
└─ CTA Section
   └─ "Ready to get started?"
```

## Managing Blog Posts

Blog posts are a **Collection Type**, meaning you can create multiple posts.

### Creating a New Blog Post

1. In the sidebar, click **Content Manager**
2. Under **Collection Types**, click **Blog Post**
3. Click **"+ Create new entry"** (top right)

### Blog Post Fields

**Title** (required)
- The blog post title
- Example: "10 Tips for Better Marketing"

**Slug** (auto-generated)
- URL-friendly version of the title
- Example: "10-tips-for-better-marketing"
- Can be manually edited if needed

**Excerpt** (optional)
- Short summary of the post
- Appears in blog listings
- Keep it to 1-2 sentences

**Content** (required)
- Main blog post content
- Use the rich text editor to format:
  - **Bold**, *Italic*, ~~Strikethrough~~
  - Headings (H1-H6)
  - Lists (bullet and numbered)
  - Links
  - Code blocks
  - Quotes

**Image** (optional)
- Featured image for the post
- Recommended size: 1200x800px
- Appears at the top of the post and in listings

**Author** (optional)
- Select the post author from existing users
- Click the dropdown to choose

**Published Date** (optional)
- When the post was/will be published
- Defaults to creation date
- Use date picker to schedule posts

**Category** (optional)
- Post category or tag
- Example: "Tutorial", "News", "Product Update"

### Publishing a Blog Post

1. Complete all required fields
2. Click **"Save"** (top right)
3. Click **"Publish"** to make it live
4. The post will appear on your Gatsby site after the next build

### Editing a Blog Post

1. Go to **Content Manager** > **Blog Post**
2. Click on the post you want to edit
3. Make your changes
4. Click **"Save"** and **"Publish"** again

### Unpublishing a Blog Post

To remove a post from your website without deleting it:

1. Open the blog post
2. Click **"Unpublish"** (top right)
3. The post is now in draft state and won't appear on the site

### Deleting a Blog Post

1. Open the blog post
2. Click the trash icon (🗑) in the top right
3. Confirm the deletion
4. The post is permanently deleted

## Managing Popup Forms

Popup forms capture visitor information or display announcements.

### Creating a Popup Form

1. Go to **Content Manager** > **Popup Form**
2. Click **"+ Create new entry"**

### Popup Form Fields

**Title** (required)
- Form heading shown to visitors
- Example: "Subscribe to our newsletter"

**Description** (optional)
- Additional text below the title
- Example: "Get weekly updates delivered to your inbox"

**Form Fields** (required)
- JSON configuration of form inputs
- See examples below

**Display Rules** (optional)
- JSON configuration for when to show the form
- See examples below

**Submit URL** (optional)
- Endpoint to send form data
- Leave blank to use default handler

**Success Message** (optional)
- Message shown after successful submission
- Example: "Thanks! Check your email to confirm."

### Form Fields JSON Examples

**Newsletter Signup:**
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
    "name": "firstName",
    "type": "text",
    "label": "First Name",
    "required": false,
    "placeholder": "Jane"
  }
]
```

**Contact Form:**
```json
[
  {
    "name": "name",
    "type": "text",
    "label": "Full Name",
    "required": true
  },
  {
    "name": "email",
    "type": "email",
    "label": "Email",
    "required": true
  },
  {
    "name": "message",
    "type": "textarea",
    "label": "Message",
    "required": true,
    "rows": 5
  },
  {
    "name": "consent",
    "type": "checkbox",
    "label": "I agree to the privacy policy",
    "required": true
  }
]
```

### Display Rules JSON Examples

**Show on exit intent:**
```json
{
  "trigger": "exit-intent",
  "delay": 0,
  "showOnce": true
}
```

**Show after 10 seconds on specific pages:**
```json
{
  "trigger": "time-delay",
  "delay": 10000,
  "pages": ["/", "/pricing"],
  "showOnce": false
}
```

**Show on scroll (50% down page):**
```json
{
  "trigger": "scroll-percentage",
  "scrollPercentage": 50,
  "pages": ["/blog/*"],
  "showOnce": true
}
```

## Working with Media

### Uploading Media

1. Click **Media Library** in the sidebar
2. Click **"+ Add new assets"** or drag files into the window
3. Files are automatically uploaded

### Supported File Types

- **Images:** JPG, PNG, GIF, SVG, WEBP
- **Documents:** PDF
- **Videos:** MP4, WEBM
- **Other:** Various formats supported

### Image Best Practices

**Homepage Hero Images:**
- Size: 1600x900px or larger
- Format: JPG or PNG
- Keep file size under 500KB

**Blog Featured Images:**
- Size: 1200x800px
- Format: JPG
- Keep file size under 300KB

**Logos:**
- Size: 200x200px (or proportional)
- Format: PNG with transparent background
- Keep file size under 50KB

**Social Share Images (OG):**
- Size: 1200x630px
- Format: JPG or PNG
- Include text overlay for clarity

### Using Media in Content

When editing content with an image field:

1. Click the image field
2. Choose from three options:
   - **"Select files"** - Browse existing media
   - **"From computer"** - Upload new file
   - **"From URL"** - Link to external image
3. Select or upload your image
4. Click **"Finish"**

### Organizing Media

Create folders to organize your media:

1. In Media Library, click **"+ Add new folder"**
2. Name your folder (e.g., "Blog Images", "Logos")
3. Drag files into folders to organize

## Publishing Workflow

### Draft vs. Published

Strapi uses a **Draft & Publish** system:

- **Draft:** Content is saved but not visible on your website
- **Published:** Content is live on your website

### Workflow States

**Creating new content:**
1. Fill out content fields
2. Click **"Save"** - Content is in draft state
3. Review and preview content
4. Click **"Publish"** - Content goes live

**Editing published content:**
1. Make changes to published content
2. Click **"Save"** - Changes are saved but not live yet
3. Click **"Publish"** - Changes go live

### Gatsby Build Process

**Important:** After publishing changes in Strapi, your Gatsby site needs to rebuild to show the updates.

**Automatic Builds (Gatsby Cloud):**
- Set up webhooks to trigger automatic builds
- Changes appear within 2-5 minutes

**Manual Builds (Development):**
- Stop and restart `gatsby develop`
- Or trigger a build: `gatsby build`

### Preview Before Publishing

To preview content before publishing:

1. Save your draft content
2. Use Gatsby Preview (if configured)
3. Or build locally: `gatsby develop`

## Tips & Tricks

### Keyboard Shortcuts

- **Ctrl+S / Cmd+S:** Save draft
- **Ctrl+Shift+P / Cmd+Shift+P:** Publish

### Bulk Operations

To manage multiple blog posts:

1. Go to **Content Manager** > **Blog Post**
2. Use checkboxes to select multiple posts
3. Use bulk actions: Publish, Unpublish, Delete

### Duplicate Content

To create similar content quickly:

1. Open existing content
2. Click the **"Duplicate"** button (top right)
3. Edit the duplicated content
4. Save and publish

### Rich Text Editor Tips

**Links:**
1. Select text
2. Click link icon
3. Enter URL
4. Choose to open in new tab (optional)

**Images in Content:**
1. Click image icon
2. Upload or select from library
3. Add alt text (important for SEO!)

**Code Blocks:**
1. Click code icon
2. Paste your code
3. Select language (optional)

### Workflow for Team Collaboration

**Content Creator:**
1. Create draft content
2. Fill out all fields
3. Save draft
4. Notify editor for review

**Editor/Reviewer:**
1. Review draft content
2. Make edits as needed
3. Save changes
4. Publish when approved

## Need Help?

- Can't find a feature? Check the [Strapi Documentation](https://strapi.io/documentation)
- Having technical issues? See [Troubleshooting Guide](./troubleshooting.md)
- Need new content types? Contact your developer
