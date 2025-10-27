import type { Attribute, Schema } from "@strapi/strapi"

export interface BlocksAboutHero extends Schema.Component {
  collectionName: "components_blocks_about_heroes"
  info: {
    description: "Hero section for About page"
    displayName: "About Hero"
    icon: "picture"
  }
  attributes: {
    heading: Attribute.String
    image: Attribute.Media<"images">
    text: Attribute.Text
  }
}

export interface BlocksAboutLeadership extends Schema.Component {
  collectionName: "components_blocks_about_leaderships"
  info: {
    description: "Leadership section for About page"
    displayName: "About Leadership"
    icon: "users"
  }
  attributes: {
    content: Attribute.Component<"elements.profile", true>
    heading: Attribute.String
    kicker: Attribute.String
    subhead: Attribute.Text
  }
}

export interface BlocksAboutLogoList extends Schema.Component {
  collectionName: "components_blocks_about_logo_lists"
  info: {
    description: "Logo list for About page"
    displayName: "About Logo List"
    icon: "apps"
  }
  attributes: {
    heading: Attribute.String
    links: Attribute.Component<"elements.link", true>
    logos: Attribute.Media<"images", true>
  }
}

export interface BlocksAboutStatList extends Schema.Component {
  collectionName: "components_blocks_about_stat_lists"
  info: {
    description: "Statistics list for About page"
    displayName: "About Stat List"
    icon: "chartLine"
  }
  attributes: {
    content: Attribute.Component<"elements.about-stat", true>
  }
}

export interface BlocksBenefitList extends Schema.Component {
  collectionName: "components_blocks_benefit_lists"
  info: {
    description: "A list of benefits"
    displayName: "Benefit List"
    icon: "check"
  }
  attributes: {
    content: Attribute.Component<"elements.benefit", true>
    heading: Attribute.String
    text: Attribute.Text
  }
}

export interface BlocksCta extends Schema.Component {
  collectionName: "components_blocks_ctas"
  info: {
    description: "Call to action section"
    displayName: "CTA"
    icon: "bullhorn"
  }
  attributes: {
    heading: Attribute.String
    image: Attribute.Media<"images">
    kicker: Attribute.String
    links: Attribute.Component<"elements.link", true>
    text: Attribute.Text
  }
}

export interface BlocksFeatureList extends Schema.Component {
  collectionName: "components_blocks_feature_lists"
  info: {
    description: "A list of features"
    displayName: "Feature List"
    icon: "star"
  }
  attributes: {
    content: Attribute.Component<"elements.feature", true>
    heading: Attribute.String
    kicker: Attribute.String
    text: Attribute.Text
  }
}

export interface BlocksHero extends Schema.Component {
  collectionName: "components_blocks_heroes"
  info: {
    description: "Hero section with heading, text, image and CTAs"
    displayName: "Hero"
    icon: "picture"
  }
  attributes: {
    cta1: Attribute.Component<"elements.link">
    cta2: Attribute.Component<"elements.link">
    heading: Attribute.String
    image: Attribute.Media<"images">
    kicker: Attribute.String
    text: Attribute.Text
  }
}

export interface BlocksLogoList extends Schema.Component {
  collectionName: "components_blocks_logo_lists"
  info: {
    description: "A list of logos"
    displayName: "Logo List"
    icon: "apps"
  }
  attributes: {
    logos: Attribute.Media<"images", true>
    text: Attribute.String
  }
}

export interface BlocksProductList extends Schema.Component {
  collectionName: "components_blocks_product_lists"
  info: {
    description: "A list of products"
    displayName: "Product List"
    icon: "shoppingCart"
  }
  attributes: {
    content: Attribute.Component<"elements.product", true>
    heading: Attribute.String
    kicker: Attribute.String
    text: Attribute.Text
  }
}

export interface BlocksStatList extends Schema.Component {
  collectionName: "components_blocks_stat_lists"
  info: {
    description: "A list of statistics"
    displayName: "Stat List"
    icon: "chartLine"
  }
  attributes: {
    content: Attribute.Component<"elements.stat", true>
    heading: Attribute.String
    icon: Attribute.Media<"images">
    image: Attribute.Media<"images">
    kicker: Attribute.String
    links: Attribute.Component<"elements.link", true>
    text: Attribute.Text
  }
}

export interface BlocksTestimonialList extends Schema.Component {
  collectionName: "components_blocks_testimonial_lists"
  info: {
    description: "A list of testimonials"
    displayName: "Testimonial List"
    icon: "quoteRight"
  }
  attributes: {
    content: Attribute.Component<"elements.testimonial", true>
    heading: Attribute.String
    kicker: Attribute.String
  }
}

export interface ElementsAboutStat extends Schema.Component {
  collectionName: "components_elements_about_stats"
  info: {
    description: "A statistic for About page"
    displayName: "About Stat"
    icon: "chartLine"
  }
  attributes: {
    label: Attribute.String
    value: Attribute.String
  }
}

export interface ElementsBenefit extends Schema.Component {
  collectionName: "components_elements_benefits"
  info: {
    description: "A single benefit item"
    displayName: "Benefit"
    icon: "check"
  }
  attributes: {
    heading: Attribute.String
    image: Attribute.Media<"images">
    text: Attribute.Text
  }
}

export interface ElementsFeature extends Schema.Component {
  collectionName: "components_elements_features"
  info: {
    description: "A single feature item"
    displayName: "Feature"
    icon: "star"
  }
  attributes: {
    heading: Attribute.String
    image: Attribute.Media<"images">
    kicker: Attribute.String
    links: Attribute.Component<"elements.link", true>
    text: Attribute.Text
  }
}

export interface ElementsLink extends Schema.Component {
  collectionName: "components_elements_links"
  info: {
    description: "A hyperlink with text and URL"
    displayName: "Link"
    icon: "link"
  }
  attributes: {
    href: Attribute.String & Attribute.Required
    text: Attribute.String & Attribute.Required
  }
}

export interface ElementsProduct extends Schema.Component {
  collectionName: "components_elements_products"
  info: {
    description: "A single product item"
    displayName: "Product"
    icon: "shoppingCart"
  }
  attributes: {
    heading: Attribute.String
    image: Attribute.Media<"images">
    links: Attribute.Component<"elements.link", true>
    text: Attribute.Text
  }
}

export interface ElementsProfile extends Schema.Component {
  collectionName: "components_elements_profiles"
  info: {
    description: "A profile for team member or leader"
    displayName: "Profile"
    icon: "user"
  }
  attributes: {
    image: Attribute.Media<"images">
    jobTitle: Attribute.String
    name: Attribute.String
  }
}

export interface ElementsStat extends Schema.Component {
  collectionName: "components_elements_stats"
  info: {
    description: "A single statistic"
    displayName: "Stat"
    icon: "chartLine"
  }
  attributes: {
    heading: Attribute.String
    label: Attribute.String
    value: Attribute.String
  }
}

export interface ElementsTestimonial extends Schema.Component {
  collectionName: "components_elements_testimonials"
  info: {
    description: "A single testimonial"
    displayName: "Testimonial"
    icon: "quoteRight"
  }
  attributes: {
    avatar: Attribute.Media<"images">
    quote: Attribute.Text
    source: Attribute.String
  }
}

declare module "@strapi/types" {
  export module Shared {
    export interface Components {
      "blocks.about-hero": BlocksAboutHero
      "blocks.about-leadership": BlocksAboutLeadership
      "blocks.about-logo-list": BlocksAboutLogoList
      "blocks.about-stat-list": BlocksAboutStatList
      "blocks.benefit-list": BlocksBenefitList
      "blocks.cta": BlocksCta
      "blocks.feature-list": BlocksFeatureList
      "blocks.hero": BlocksHero
      "blocks.logo-list": BlocksLogoList
      "blocks.product-list": BlocksProductList
      "blocks.stat-list": BlocksStatList
      "blocks.testimonial-list": BlocksTestimonialList
      "elements.about-stat": ElementsAboutStat
      "elements.benefit": ElementsBenefit
      "elements.feature": ElementsFeature
      "elements.link": ElementsLink
      "elements.product": ElementsProduct
      "elements.profile": ElementsProfile
      "elements.stat": ElementsStat
      "elements.testimonial": ElementsTestimonial
    }
  }
}
