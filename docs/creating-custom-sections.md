# Creating Custom Sections Guide

This guide explains how to create new custom sections for your homepage using Strapi components and Gatsby.

## Overview

To create a custom section, you'll need to:

1. Create a component in Strapi
2. Add the component to your homepage content type
3. Create a React component in Gatsby
4. Update gatsby-node.js to handle the new section
5. Export the component and add it to the homepage query

## Example: Creating a "Banner" Section

Let's walk through creating a simple banner section as an example.

### Step 1: Create Strapi Component

1. Open Strapi admin at `http://localhost:1337/admin`
2. Go to **Content-Types Builder**
3. Click **"Create new component"**
4. Configure the component:
   - **Category:** `sections` (or create a new category)
   - **Name:** `banner`
   - **Icon:** Choose an appropriate icon

5. Add fields to the banner component:

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| heading | Text (Short) | Yes | Main banner heading |
| text | Text (Long) | No | Banner description |
| image | Media (Single) | No | Background or featured image |
| links | Component | No | Call-to-action buttons (use existing Link component) |

6. Click **"Save"** and wait for Strapi to restart

### Step 2: Add Component to Homepage

1. In **Content-Types Builder**, click on **Homepage** (Single Type)
2. Find the `content` field (should be a Dynamic Zone or repeatable component field)
3. Click to edit the field
4. Add `banner` to the list of allowed components
5. Click **"Save"**

If you don't have a dynamic zone for content sections yet:

1. Add a new field to Homepage
2. Choose **"Dynamic Zone"**
3. Name it `content`
4. Add all your section components (hero, feature-list, banner, etc.)
5. Save

### Step 3: Create React Component

Create a new file `src/components/banner.js`:

```jsx
import * as React from "react"
import { graphql } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import {
  Container,
  Section,
  Heading,
  Text,
  Kicker,
  Box,
  ButtonList,
} from "./ui"

export default function Banner(props) {
  return (
    <Section>
      <Container>
        <Box center>
          {props.image && (
            <GatsbyImage
              alt={props.image.alt || ""}
              image={getImage(props.image)}
            />
          )}
          <Heading as="h2">{props.heading}</Heading>
          {props.text && <Text>{props.text}</Text>}
          {props.links && props.links.length > 0 && (
            <ButtonList links={props.links} />
          )}
        </Box>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepageBannerContent on HomepageBanner {
    id
    heading
    text
    image {
      id
      alt
      gatsbyImageData
    }
    links {
      id
      text
      href
    }
  }
`
```

### Step 4: Update gatsby-node.js

Edit `gatsby-node.js` to create nodes for the new Banner section:

```js
exports.createSchemaCustomization = async ({ actions }) => {
  const { createTypes } = actions

  // Define the Banner type
  createTypes(`
    type HomepageBanner implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      heading: String
      text: String
      image: HomepageImage
      links: [HomepageLink]
    }
  `)
}

exports.onCreateNode = ({ actions, node, createNodeId, createContentDigest }) => {
  const { createNode } = actions

  // Handle Strapi homepage
  if (node.internal.type === "StrapiHomepage") {
    const content = node.content || []

    content.forEach((section, i) => {
      // Check if this is a banner section
      if (section.strapi_component === "sections.banner") {
        const bannerId = createNodeId(`${node.id} >>> HomepageBanner ${i}`)

        createNode({
          id: bannerId,
          internal: {
            type: "HomepageBanner",
            contentDigest: createContentDigest(JSON.stringify(section)),
          },
          parent: node.id,
          blocktype: "HomepageBanner",
          heading: section.heading,
          text: section.text,
          image: section.image ? {
            id: section.image.id,
            alt: section.image.alternativeText || "",
            gatsbyImageData: section.image.localFile?.childImageSharp?.gatsbyImageData,
          } : null,
          links: section.links || [],
        })
      }
    })
  }
}
```

### Step 5: Export Component

Add your new component to `src/components/sections.js`:

```js
// src/components/sections.js
export { default as HomepageHero } from "./hero"
export { default as HomepageFeature } from "./feature"
export { default as HomepageFeatureList } from "./feature-list"
export { default as HomepageLogoList } from "./logo-list"
export { default as HomepageBenefitList } from "./benefit-list"
export { default as HomepageTestimonialList } from "./testimonial-list"
export { default as HomepageStatList } from "./stat-list"
export { default as HomepageCta } from "./cta"
export { default as HomepageProductList } from "./product-list"

// Add your new component
export { default as HomepageBanner } from "./banner"
```

### Step 6: Update Homepage Query

Add the fragment to your homepage GraphQL query in `src/pages/index.js`:

```js
export const query = graphql`
  {
    homepage {
      id
      title
      description
      image {
        id
        url
      }
      blocks: content {
        id
        blocktype
        ...HomepageHeroContent
        ...HomepageFeatureContent
        ...HomepageFeatureListContent
        ...HomepageCtaContent
        ...HomepageLogoListContent
        ...HomepageTestimonialListContent
        ...HomepageBenefitListContent
        ...HomepageStatListContent
        ...HomepageProductListContent
        # Add your new fragment
        ...HomepageBannerContent
      }
    }
  }
`
```

### Step 7: Test Your Component

1. **Clear Gatsby cache:**
   ```sh
   gatsby clean
   ```

2. **Restart Gatsby:**
   ```sh
   gatsby develop
   ```

3. **Add content in Strapi:**
   - Go to Content Manager > Homepage
   - In the `content` field, click "Add a component"
   - Select "Banner"
   - Fill in the fields
   - Save and Publish

4. **View on your site:**
   - Visit `http://localhost:8000`
   - Your banner should appear in the homepage content

## Advanced Examples

### Example: Pricing Table Section

**Strapi Component Structure:**

**Component:** `sections.pricing-table`

Fields:
- heading (Text)
- kicker (Text)
- plans (Repeatable Component)

**Component:** `content-blocks.pricing-plan`

Fields:
- name (Text)
- price (Text)
- interval (Text - e.g., "/month")
- features (JSON or Text Array)
- highlighted (Boolean)
- buttonText (Text)
- buttonLink (Text)

**React Component:**

```jsx
// src/components/pricing-table.js
import * as React from "react"
import { graphql } from "gatsby"
import { Container, Section, Heading, Kicker, Box, Button } from "./ui"
import * as styles from "./pricing-table.css"

export default function PricingTable(props) {
  return (
    <Section>
      <Container>
        <Box center>
          {props.kicker && <Kicker>{props.kicker}</Kicker>}
          {props.heading && <Heading as="h2">{props.heading}</Heading>}
        </Box>
        <Box paddingY={4}>
          <div className={styles.pricingGrid}>
            {props.plans?.map((plan, i) => (
              <div
                key={i}
                className={`${styles.pricingCard} ${
                  plan.highlighted ? styles.highlighted : ""
                }`}
              >
                <h3>{plan.name}</h3>
                <div className={styles.price}>
                  <span className={styles.amount}>{plan.price}</span>
                  <span className={styles.interval}>{plan.interval}</span>
                </div>
                <ul className={styles.features}>
                  {plan.features?.map((feature, j) => (
                    <li key={j}>{feature}</li>
                  ))}
                </ul>
                <Button href={plan.buttonLink}>
                  {plan.buttonText || "Get Started"}
                </Button>
              </div>
            ))}
          </div>
        </Box>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepagePricingTableContent on HomepagePricingTable {
    id
    heading
    kicker
    plans {
      name
      price
      interval
      features
      highlighted
      buttonText
      buttonLink
    }
  }
`
```

**Styling:**

```ts
// src/components/pricing-table.css.ts
import { style } from "@vanilla-extract/css"
import { theme } from "../theme.css"

export const pricingGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: theme.space[4],
  marginTop: theme.space[4],
})

export const pricingCard = style({
  padding: theme.space[4],
  border: `1px solid ${theme.colors.border}`,
  borderRadius: theme.radii.large,
  textAlign: "center",
})

export const highlighted = style({
  borderColor: theme.colors.primary,
  boxShadow: `0 0 0 2px ${theme.colors.primary}`,
  transform: "scale(1.05)",
})

export const price = style({
  fontSize: theme.fontSizes[5],
  fontWeight: theme.fontWeights.bold,
  marginTop: theme.space[3],
  marginBottom: theme.space[3],
})

export const amount = style({
  display: "block",
})

export const interval = style({
  fontSize: theme.fontSizes[2],
  color: theme.colors.textSecondary,
})

export const features = style({
  listStyle: "none",
  padding: 0,
  marginTop: theme.space[4],
  marginBottom: theme.space[4],
})
```

### Example: FAQ Section

**Strapi Component Structure:**

**Component:** `sections.faq`

Fields:
- heading (Text)
- items (Repeatable Component)

**Component:** `content-blocks.faq-item`

Fields:
- question (Text)
- answer (Rich Text)

**React Component:**

```jsx
// src/components/faq.js
import * as React from "react"
import { graphql } from "gatsby"
import { Container, Section, Heading, Box } from "./ui"
import * as styles from "./faq.css"

function FaqItem({ question, answer }) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className={styles.faqItem}>
      <button
        className={styles.question}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>{question}</span>
        <span className={styles.icon}>{isOpen ? "−" : "+"}</span>
      </button>
      {isOpen && (
        <div
          className={styles.answer}
          dangerouslySetInnerHTML={{ __html: answer }}
        />
      )}
    </div>
  )
}

export default function Faq(props) {
  return (
    <Section>
      <Container>
        <Box center>
          <Heading as="h2">{props.heading}</Heading>
        </Box>
        <Box paddingY={4}>
          <div className={styles.faqList}>
            {props.items?.map((item, i) => (
              <FaqItem key={i} question={item.question} answer={item.answer} />
            ))}
          </div>
        </Box>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepageFaqContent on HomepageFaq {
    id
    heading
    items {
      question
      answer
    }
  }
`
```

## Best Practices

### Strapi Component Organization

**Use categories to organize components:**

- `sections` - Full-width page sections (Hero, Banner, FAQ)
- `content-blocks` - Repeatable items within sections (Feature, Testimonial, FAQ Item)
- `elements` - Small reusable elements (Link, Button)

**Keep components focused:**

- Each component should have a single, clear purpose
- Avoid deeply nested component structures
- Use repeatable components for lists of items

### React Component Structure

**Follow the existing pattern:**

```jsx
// 1. Imports
import * as React from "react"
import { graphql } from "gatsby"
import { Container, Section, Heading } from "./ui"

// 2. Component function
export default function MySection(props) {
  return (
    <Section>
      <Container>
        {/* Your markup */}
      </Container>
    </Section>
  )
}

// 3. GraphQL fragment
export const query = graphql`
  fragment HomepageMySectionContent on HomepageMySection {
    id
    # fields...
  }
`
```

**Use UI components:**

- Leverage existing UI components from `src/components/ui.js`
- Maintains consistent spacing, typography, and layout
- Examples: `Container`, `Section`, `Heading`, `Text`, `Button`, `Box`

**Handle optional fields:**

```jsx
{props.image && <GatsbyImage image={getImage(props.image)} />}
{props.links?.length > 0 && <ButtonList links={props.links} />}
```

### gatsby-node.js Patterns

**Type definitions:**

```js
createTypes(`
  type HomepageMySection implements Node & HomepageBlock {
    id: ID!
    blocktype: String
    heading: String
    text: String
    # Add all your fields with correct types
  }
`)
```

**Node creation:**

```js
// Check for your component
if (section.strapi_component === "sections.my-section") {
  const nodeId = createNodeId(`${node.id} >>> HomepageMySection ${i}`)
  
  createNode({
    id: nodeId,
    internal: {
      type: "HomepageMySection",
      contentDigest: createContentDigest(JSON.stringify(section)),
    },
    parent: node.id,
    blocktype: "HomepageMySection",
    // Map Strapi fields to node fields
    heading: section.heading,
    text: section.text,
  })
}
```

## Troubleshooting

### Component Not Appearing

1. **Check Strapi:**
   - Component is saved in Content-Types Builder
   - Component is added to Homepage content field
   - Content is published (not draft)

2. **Check Gatsby:**
   - Cleared cache: `gatsby clean`
   - Component exported in `sections.js`
   - Fragment added to homepage query
   - Type defined in `gatsby-node.js`

3. **Check Console:**
   - Look for GraphQL errors
   - Check terminal for build errors

### GraphQL Errors

**Error: Cannot query field "xyz"**

- Field name in fragment doesn't match node type
- Check your `createTypes` definition
- Verify field name matches node creation

**Error: Unknown fragment "HomepageMySectionContent"**

- Fragment not exported
- Check component exports in `sections.js`
- Verify fragment is defined in component file

### Styling Issues

**Component renders but looks wrong:**

1. Use existing UI components for consistency
2. Check your CSS imports
3. Use `Box` component for spacing
4. Follow the pattern of similar components

## Additional Resources

- [Strapi Components Documentation](https://strapi.io/documentation/developer-docs/latest/development/backend-customization/models.html#component-models)
- [Gatsby Node API](https://www.gatsbyjs.com/docs/reference/config-files/gatsby-node/)
- [GraphQL Fragments](https://www.gatsbyjs.com/docs/reference/graphql-data-layer/using-graphql-fragments/)
- [Vanilla Extract Documentation](https://vanilla-extract.style/)

## Need Help?

- Review existing section components in `src/components/`
- Check [Troubleshooting Guide](./troubleshooting.md)
- See [Strapi Setup Guide](./strapi-setup.md) for component structures
