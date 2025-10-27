[1mdiff --git a/.env.EXAMPLE b/.env.EXAMPLE[m
[1mindex 4e39615..ed4fa8b 100644[m
[1m--- a/.env.EXAMPLE[m
[1m+++ b/.env.EXAMPLE[m
[36m@@ -1,4 +1,7 @@[m
 # Create a .env.development and a .env.production file[m
[31m-# with the following key.[m
[32m+[m[32m# with the following keys.[m
 # Do NOT check these files into source control[m
[31m-WPGRAPHQL_URL=""[m
[32m+[m[32mSTRAPI_API_URL=""[m
[32m+[m[32mSTRAPI_TOKEN=""[m
[32m+[m[32m# Optional: provide a preview token when using Gatsby Preview[m
[32m+[m[32mSTRAPI_PREVIEW_TOKEN=""[m
[1mdiff --git a/README.md b/README.md[m
[1mindex 6493b77..27ca882 100644[m
[1m--- a/README.md[m
[1m+++ b/README.md[m
[36m@@ -2,9 +2,11 @@[m
   <img alt="Gatsby" src="https://www.gatsbyjs.com/Gatsby-Monogram.svg" width="60" />[m
 </a>[m
 [m
[31m-# Gatsby Starter WordPress Homepage[m
[32m+[m[32m# Gatsby Starter Strapi Homepage[m
 [m
[31m-Create a homepage using Gatsby and WordPress. This starter demonstrates how to use WordPress to build a homepage and can be customized to match your own visual branding.[m
[32m+[m[32m> ⚠️ This starter now sources content from Strapi. The documentation is being updated; refer to `.env.EXAMPLE` for the required environment variables when connecting your Strapi instance.[m
[32m+[m
[32m+[m[32mCreate a homepage using Gatsby and Strapi. This starter demonstrates how to use Strapi to build a homepage and can be customized to match your own visual branding.[m
 [m
 [View the Demo](https://gatsbywordpresshomepage.gatsbyjs.io/)[m
 [m
[1mdiff --git a/gatsby-config.js b/gatsby-config.js[m
[1mindex 20a0519..32497bf 100644[m
[1m--- a/gatsby-config.js[m
[1m+++ b/gatsby-config.js[m
[36m@@ -4,19 +4,65 @@[m [mrequire("dotenv").config({[m
   path: `.env.${process.env.NODE_ENV}`,[m
 })[m
 [m
[32m+[m[32mconst DEFAULT_STRAPI_URL = "http://127.0.0.1:1337"[m
[32m+[m[32mconst isPreview = process.env.GATSBY_IS_PREVIEW === "true"[m
[32m+[m[32mconst isNonProduction = process.env.NODE_ENV !== "production"[m
[32m+[m
[32m+[m[32mconst strapiApiUrl =[m
[32m+[m[32m  process.env.STRAPI_API_URL || (isNonProduction ? DEFAULT_STRAPI_URL : null)[m
[32m+[m
[32m+[m[32mif (!strapiApiUrl) {[m
[32m+[m[32m  throw new Error([m
[32m+[m[32m    "STRAPI_API_URL must be defined when building the site. Set it in your environment variables."[m
[32m+[m[32m  )[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mconst strapiAccessToken = isPreview[m
[32m+[m[32m  ? process.env.STRAPI_PREVIEW_TOKEN || process.env.STRAPI_TOKEN[m
[32m+[m[32m  : process.env.STRAPI_TOKEN[m
[32m+[m
[32m+[m[32mconst createQueryParams = () => ({[m
[32m+[m[32m  populate: {[m
[32m+[m[32m    deep: {[m
[32m+[m[32m      count: 5,[m
[32m+[m[32m    },[m
[32m+[m[32m  },[m
[32m+[m[32m  publicationState: isPreview ? "preview" : "live",[m
[32m+[m[32m})[m
[32m+[m
[32m+[m[32mconst strapiOptions = {[m
[32m+[m[32m  apiURL: strapiApiUrl,[m
[32m+[m[32m  version: 5,[m
[32m+[m[32m  collectionTypes: [[m
[32m+[m[32m    {[m
[32m+[m[32m      singularName: "page",[m
[32m+[m[32m      queryLimit: 100,[m
[32m+[m[32m      queryParams: createQueryParams(),[m
[32m+[m[32m    },[m
[32m+[m[32m  ],[m
[32m+[m[32m  singleTypes: [[m
[32m+[m[32m    {[m
[32m+[m[32m      singularName: "homepage",[m
[32m+[m[32m      queryParams: createQueryParams(),[m
[32m+[m[32m    },[m
[32m+[m[32m  ],[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mif (strapiAccessToken) {[m
[32m+[m[32m  strapiOptions.accessToken = strapiAccessToken[m
[32m+[m[32m}[m
[32m+[m
 module.exports = {[m
   siteMetadata: {[m
     siteUrl: "https://gatsbywordpresshomepage.gatsbyjs.io/",[m
[31m-    title: "Gatsby WordPress Homepage Starter",[m
[32m+[m[32m    title: "Gatsby Strapi Homepage Starter",[m
     author: `Gatsby`,[m
[31m-    description: "A Gatsby Starter for building homepages with WordPress",[m
[32m+[m[32m    description: "A Gatsby Starter for building homepages with Strapi",[m
   },[m
   plugins: [[m
     {[m
[31m-      resolve: "gatsby-source-wordpress",[m
[31m-      options: {[m
[31m-        url: process.env.WPGRAPHQL_URL,[m
[31m-      },[m
[32m+[m[32m      resolve: "gatsby-source-strapi",[m
[32m+[m[32m      options: strapiOptions,[m
     },[m
     "gatsby-plugin-sharp",[m
     "gatsby-plugin-image",[m
[36m@@ -25,7 +71,7 @@[m [mmodule.exports = {[m
     {[m
       resolve: "gatsby-plugin-manifest",[m
       options: {[m
[31m-        name: "Gatsby Starter WordPress Homepage",[m
[32m+[m[32m        name: "Gatsby Starter Strapi Homepage",[m
         short_name: "Gatsby",[m
         start_url: "/",[m
         // These can be imported once ESM support lands[m
[1mdiff --git a/gatsby-node.js b/gatsby-node.js[m
[1mindex 9285999..357834a 100644[m
[1m--- a/gatsby-node.js[m
[1m+++ b/gatsby-node.js[m
[36m@@ -1,46 +1,503 @@[m
 const { getGatsbyImageResolver } = require("gatsby-plugin-image/graphql-utils")[m
 [m
[31m-exports.createSchemaCustomization = async ({ actions }) => {[m
[31m-  actions.createFieldExtension({[m
[31m-    name: "wpImagePassthroughResolver",[m
[31m-    extend(options) {[m
[32m+[m[32mconst META_NODE_FIELDS = new Set([[m
[32m+[m[32m  "parent",[m
[32m+[m[32m  "children",[m
[32m+[m[32m  "internal",[m
[32m+[m[32m  "documentId",[m
[32m+[m[32m  "documentID",[m
[32m+[m[32m  "strapi_id",[m
[32m+[m[32m  "strapiId",[m
[32m+[m[32m  "strapi_document_id_or_regular_id",[m
[32m+[m[32m  "createdAt",[m
[32m+[m[32m  "updatedAt",[m
[32m+[m[32m  "publishedAt",[m
[32m+[m[32m  "created_at",[m
[32m+[m[32m  "updated_at",[m
[32m+[m[32m  "published_at",[m
[32m+[m[32m  "locale",[m
[32m+[m[32m  "localizations",[m
[32m+[m[32m])[m
[32m+[m
[32m+[m[32mconst REPEATABLE_EXCLUDE_KEYS = new Set([[m
[32m+[m[32m  "id",[m
[32m+[m[32m  "blocktype",[m
[32m+[m[32m  "blockType",[m
[32m+[m[32m  "strapiComponent",[m
[32m+[m[32m  "strapi_component",[m
[32m+[m[32m  "__component",[m
[32m+[m[32m  "__typename",[m
[32m+[m[32m  "heading",[m
[32m+[m[32m  "kicker",[m
[32m+[m[32m  "subhead",[m
[32m+[m[32m  "text",[m
[32m+[m[32m  "description",[m
[32m+[m[32m  "title",[m
[32m+[m[32m  "image",[m
[32m+[m[32m  "icon",[m
[32m+[m[32m  "links",[m
[32m+[m[32m  "link",[m
[32m+[m[32m  "cta",[m
[32m+[m[32m  "cta1",[m
[32m+[m[32m  "cta2",[m
[32m+[m[32m  "ctaPrimary",[m
[32m+[m[32m  "ctaSecondary",[m
[32m+[m[32m  "primaryLink",[m
[32m+[m[32m  "secondaryLink",[m
[32m+[m[32m  "buttons",[m
[32m+[m[32m  "logo",[m
[32m+[m[32m  "logos",[m
[32m+[m[32m  "items",[m
[32m+[m[32m  "content",[m
[32m+[m[32m  "summary",[m
[32m+[m[32m  "slug",[m
[32m+[m[32m])[m
[32m+[m
[32m+[m[32mconst BLOCK_TYPE_ALIASES = new Map([[m
[32m+[m[32m  ["hero", "HomepageHero"],[m
[32m+[m[32m  ["homepagehero", "HomepageHero"],[m
[32m+[m[32m  ["homepage-hero", "HomepageHero"],[m
[32m+[m[32m  ["home-hero", "HomepageHero"],[m
[32m+[m[32m  ["feature-list", "HomepageFeatureList"],[m
[32m+[m[32m  ["featurelist", "HomepageFeatureList"],[m
[32m+[m[32m  ["features", "HomepageFeatureList"],[m
[32m+[m[32m  ["product-list", "HomepageProductList"],[m
[32m+[m[32m  ["productlist", "HomepageProductList"],[m
[32m+[m[32m  ["products", "HomepageProductList"],[m
[32m+[m[32m  ["benefit-list", "HomepageBenefitList"],[m
[32m+[m[32m  ["benefitlist", "HomepageBenefitList"],[m
[32m+[m[32m  ["benefits", "HomepageBenefitList"],[m
[32m+[m[32m  ["logo-list", "HomepageLogoList"],[m
[32m+[m[32m  ["logolist", "HomepageLogoList"],[m
[32m+[m[32m  ["logos", "HomepageLogoList"],[m
[32m+[m[32m  ["testimonial-list", "HomepageTestimonialList"],[m
[32m+[m[32m  ["testimoniallist", "HomepageTestimonialList"],[m
[32m+[m[32m  ["testimonials", "HomepageTestimonialList"],[m
[32m+[m[32m  ["stat-list", "HomepageStatList"],[m
[32m+[m[32m  ["statlist", "HomepageStatList"],[m
[32m+[m[32m  ["stats", "HomepageStatList"],[m
[32m+[m[32m  ["cta", "HomepageCta"],[m
[32m+[m[32m  ["calltoaction", "HomepageCta"],[m
[32m+[m[32m  ["call-to-action", "HomepageCta"],[m
[32m+[m[32m  ["call_to_action", "HomepageCta"],[m
[32m+[m[32m  ["about-hero", "AboutHero"],[m
[32m+[m[32m  ["abouthero", "AboutHero"],[m
[32m+[m[32m  ["about-hero-section", "AboutHero"],[m
[32m+[m[32m  ["about-stat-list", "AboutStatList"],[m
[32m+[m[32m  ["aboutstatlist", "AboutStatList"],[m
[32m+[m[32m  ["about-stats", "AboutStatList"],[m
[32m+[m[32m  ["about-leadership", "AboutLeadership"],[m
[32m+[m[32m  ["aboutleadership", "AboutLeadership"],[m
[32m+[m[32m  ["about-logo-list", "AboutLogoList"],[m
[32m+[m[32m  ["aboutlogolist", "AboutLogoList"],[m
[32m+[m[32m])[m
[32m+[m
[32m+[m[32mconst STRAPI_BASE_URL = getStrapiBaseUrl()[m
[32m+[m
[32m+[m[32mfunction getStrapiBaseUrl() {[m
[32m+[m[32m  if (process.env.STRAPI_API_URL) {[m
[32m+[m[32m    return process.env.STRAPI_API_URL[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (process.env.NODE_ENV !== "development") {[m
[32m+[m[32m    return ""[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return "http://127.0.0.1:1337"[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction withStrapiBaseUrl(url) {[m
[32m+[m[32m  if (!url || typeof url !== "string") {[m
[32m+[m[32m    return url[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (/^https?:\/\//i.test(url)) {[m
[32m+[m[32m    return url[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (!STRAPI_BASE_URL) {[m
[32m+[m[32m    return url[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return `${STRAPI_BASE_URL.replace(/\/$/, "")}/${url.replace(/^\//, "")}`[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction toCamelCase(value) {[m
[32m+[m[32m  if (typeof value !== "string") {[m
[32m+[m[32m    return value[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return value[m
[32m+[m[32m    .replace(/[_-]+(\w)/g, (_, char) => (char ? char.toUpperCase() : ""))[m
[32m+[m[32m    .replace(/^[A-Z]/, (match) => match.toLowerCase())[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction normalizeKeysDeep(value) {[m
[32m+[m[32m  if (Array.isArray(value)) {[m
[32m+[m[32m    return value[m
[32m+[m[32m      .map((item) => normalizeKeysDeep(item))[m
[32m+[m[32m      .filter((item) => item !== undefined)[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (value && typeof value === "object") {[m
[32m+[m[32m    const result = {}[m
[32m+[m
[32m+[m[32m    for (const [key, val] of Object.entries(value)) {[m
[32m+[m[32m      if (val === undefined) continue[m
[32m+[m[32m      const normalizedKey =[m
[32m+[m[32m        key === "id" || key.startsWith("__") ? key : toCamelCase(key)[m
[32m+[m[32m      result[normalizedKey] = normalizeKeysDeep(val)[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    return result[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return value[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction stripMeta(value) {[m
[32m+[m[32m  if (!value || typeof value !== "object") {[m
[32m+[m[32m    return value[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const result = { ...value }[m
[32m+[m
[32m+[m[32m  delete result.__typename[m
[32m+[m[32m  delete result.__component[m
[32m+[m[32m  delete result.strapiComponent[m
[32m+[m[32m  delete result.strapi_component[m
[32m+[m[32m  delete result.documentId[m
[32m+[m[32m  delete result.documentID[m
[32m+[m[32m  delete result.locale[m
[32m+[m[32m  delete result.localizations[m
[32m+[m[32m  delete result.createdAt[m
[32m+[m[32m  delete result.updatedAt[m
[32m+[m[32m  delete result.publishedAt[m
[32m+[m[32m  delete result.created_at[m
[32m+[m[32m  delete result.updated_at[m
[32m+[m[32m  delete result.published_at[m
[32m+[m
[32m+[m[32m  return result[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction normalizeStrapiEntity(node, getNode, visited = new Set()) {[m
[32m+[m[32m  if (!node) return null[m
[32m+[m
[32m+[m[32m  if (visited.has(node.id)) {[m
[32m+[m[32m    return { id: node.id }[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  visited.add(node.id)[m
[32m+[m
[32m+[m[32m  const base = {}[m
[32m+[m
[32m+[m[32m  for (const [key, value] of Object.entries(node)) {[m
[32m+[m[32m    if (META_NODE_FIELDS.has(key)) continue[m
[32m+[m[32m    if (key.endsWith("___NODE")) continue[m
[32m+[m[32m    base[key] = value[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  for (const [key, value] of Object.entries(node)) {[m
[32m+[m[32m    if (!key.endsWith("___NODE")) continue[m
[32m+[m[32m    const fieldName = key.slice(0, -7)[m
[32m+[m
[32m+[m[32m    if (Array.isArray(value)) {[m
[32m+[m[32m      base[fieldName] = value[m
[32m+[m[32m        .map((id) => normalizeStrapiEntity(getNode(id), getNode, visited))[m
[32m+[m[32m        .filter(Boolean)[m
[32m+[m[32m    } else {[m
[32m+[m[32m      base[fieldName] = normalizeStrapiEntity(getNode(value), getNode, visited)[m
[32m+[m[32m    }[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (node.internal?.type === "STRAPI__MEDIA") {[m
[32m+[m[32m    base.alt = node.alternativeText || node.caption || node.name || null[m
[32m+[m[32m    base.mime = node.mime[m
[32m+[m[32m    base.ext = node.ext[m
[32m+[m[32m    base.size = node.size[m
[32m+[m[32m    base.url = node.url[m
[32m+[m[32m    base.previewUrl = node.previewUrl[m
[32m+[m[32m    base.provider = node.provider[m
[32m+[m[32m    base.width = node.width[m
[32m+[m[32m    base.height = node.height[m
[32m+[m
[32m+[m[32m    if (node.formats) {[m
[32m+[m[32m      base.formats = node.formats[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    if (node.localFile___NODE) {[m
[32m+[m[32m      base.localFile = { id: node.localFile___NODE }[m
[32m+[m[32m    }[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  base.id = node.id[m
[32m+[m
[32m+[m[32m  return normalizeKeysDeep(base)[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction getImageId(value) {[m
[32m+[m[32m  if (!value) return undefined[m
[32m+[m
[32m+[m[32m  if (typeof value === "string") {[m
[32m+[m[32m    return value[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (Array.isArray(value)) {[m
[32m+[m[32m    const results = value.map((item) => getImageId(item)).filter(Boolean)[m
[32m+[m[32m    return results.length ? results : undefined[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (typeof value === "object") {[m
[32m+[m[32m    if (value.id) return value.id[m
[32m+[m[32m    if (value.image) return getImageId(value.image)[m
[32m+[m[32m    if (value.data) return getImageId(value.data)[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return undefined[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction asFirstImageId(value) {[m
[32m+[m[32m  const id = getImageId(value)[m
[32m+[m
[32m+[m[32m  if (Array.isArray(id)) {[m
[32m+[m[32m    return id.length ? id[0] : undefined[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return id[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction collectImageIds(...values) {[m
[32m+[m[32m  const results = [][m
[32m+[m
[32m+[m[32m  const visit = (input) => {[m
[32m+[m[32m    if (!input) return[m
[32m+[m
[32m+[m[32m    if (Array.isArray(input)) {[m
[32m+[m[32m      input.forEach(visit)[m
[32m+[m[32m      return[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    const id = getImageId(input)[m
[32m+[m
[32m+[m[32m    if (Array.isArray(id)) {[m
[32m+[m[32m      id.forEach(visit)[m
[32m+[m[32m      return[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    if (id) {[m
[32m+[m[32m      results.push(id)[m
[32m+[m[32m    }[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  values.forEach(visit)[m
[32m+[m
[32m+[m[32m  return Array.from(new Set(results))[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction getRepeatableItems(source, preferredKeys = []) {[m
[32m+[m[32m  if (!source) return [][m
[32m+[m
[32m+[m[32m  for (const key of preferredKeys) {[m
[32m+[m[32m    const value = source[key][m
[32m+[m[32m    if (Array.isArray(value) && value.length) {[m
[32m+[m[32m      return value.filter(Boolean)[m
[32m+[m[32m    }[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (Array.isArray(source)) {[m
[32m+[m[32m    return source.filter(Boolean)[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return Object.entries(source)[m
[32m+[m[32m    .filter([m
[32m+[m[32m      ([key, value]) =>[m
[32m+[m[32m        !REPEATABLE_EXCLUDE_KEYS.has(key) &&[m
[32m+[m[32m        value &&[m
[32m+[m[32m        typeof value === "object"[m
[32m+[m[32m    )[m
[32m+[m[32m    .map(([, value]) => value)[m
[32m+[m[32m    .filter(Boolean)[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction componentNameToBlocktype(componentName) {[m
[32m+[m[32m  if (!componentName || typeof componentName !== "string") return null[m
[32m+[m
[32m+[m[32m  const normalized = componentName.toLowerCase()[m
[32m+[m[32m  const parts = normalized.split(".")[m
[32m+[m[32m  const candidates = new Set([normalized, parts[parts.length - 1]])[m
[32m+[m
[32m+[m[32m  for (const candidate of [...candidates]) {[m
[32m+[m[32m    if (!candidate) continue[m
[32m+[m
[32m+[m[32m    const hyphenated = candidate.replace(/_/g, "-")[m
[32m+[m[32m    const collapsed = hyphenated.replace(/-/g, "")[m
[32m+[m
[32m+[m[32m    candidates.add(hyphenated)[m
[32m+[m[32m    candidates.add(collapsed)[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  for (const candidate of candidates) {[m
[32m+[m[32m    if (!candidate) continue[m
[32m+[m
[32m+[m[32m    if (BLOCK_TYPE_ALIASES.has(candidate)) {[m
[32m+[m[32m      return BLOCK_TYPE_ALIASES.get(candidate)[m
[32m+[m[32m    }[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return null[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction extractPageHtml(page) {[m
[32m+[m[32m  if (!page) return ""[m
[32m+[m
[32m+[m[32m  if (typeof page.html === "string") return page.html[m
[32m+[m[32m  if (typeof page.body === "string") return page.body[m
[32m+[m[32m  if (page.body?.html) return page.body.html[m
[32m+[m[32m  if (page.body?.data?.childMarkdownRemark?.html)[m
[32m+[m[32m    return page.body.data.childMarkdownRemark.html[m
[32m+[m[32m  if (page.body?.data?.childRichText?.html)[m
[32m+[m[32m    return page.body.data.childRichText.html[m
[32m+[m[32m  if (page.body?.data && typeof page.body.data === "string") {[m
[32m+[m[32m    return page.body.data[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (typeof page.content === "string") return page.content[m
[32m+[m[32m  if (page.content?.html) return page.content.html[m
[32m+[m[32m  if (page.content?.data?.childMarkdownRemark?.html)[m
[32m+[m[32m    return page.content.data.childMarkdownRemark.html[m
[32m+[m
[32m+[m[32m  if (Array.isArray(page.content)) {[m
[32m+[m[32m    return page.content[m
[32m+[m[32m      .map((section) => {[m
[32m+[m[32m        if (typeof section === "string") return section[m
[32m+[m[32m        if (typeof section?.body === "string") return section.body[m
[32m+[m[32m        if (section?.body?.html) return section.body.html[m
[32m+[m[32m        return ""[m
[32m+[m[32m      })[m
[32m+[m[32m      .filter(Boolean)[m
[32m+[m[32m      .join("\n")[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  return ""[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction getHomepageBlockEntries(homepage) {[m
[32m+[m[32m  if (!homepage) return [][m
[32m+[m
[32m+[m[32m  const dynamicSource = [homepage.content, homepage.blocks, homepage.sections].find([m
[32m+[m[32m    (value) => Array.isArray(value) && value.length[m
[32m+[m[32m  )[m
[32m+[m
[32m+[m[32m  if (Array.isArray(dynamicSource)) {[m
[32m+[m[32m    return dynamicSource[m
[32m+[m[32m      .map((block) => {[m
[32m+[m[32m        const rawType =[m
[32m+[m[32m          block.blocktype ||[m
[32m+[m[32m          block.blockType ||[m
[32m+[m[32m          componentNameToBlocktype([m
[32m+[m[32m            block.strapiComponent || block.strapi_component || block.__component || block.component[m
[32m+[m[32m          )[m
[32m+[m
[32m+[m[32m        if (!rawType) {[m
[32m+[m[32m          return null[m
[32m+[m[32m        }[m
[32m+[m
[32m+[m[32m        return {[m
[32m+[m[32m          type: rawType,[m
[32m+[m[32m          data: stripMeta(block),[m
[32m+[m[32m        }[m
[32m+[m[32m      })[m
[32m+[m[32m      .filter(Boolean)[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const fallback = [[m
[32m+[m[32m    ["HomepageHero", homepage.hero],[m
[32m+[m[32m    ["HomepageLogoList", homepage.logoList],[m
[32m+[m[32m    ["HomepageProductList", homepage.productList],[m
[32m+[m[32m    ["HomepageFeatureList", homepage.featureList],[m
[32m+[m[32m    ["HomepageBenefitList", homepage.benefitList],[m
[32m+[m[32m    ["HomepageStatList", homepage.statList],[m
[32m+[m[32m    ["HomepageTestimonialList", homepage.testimonialList],[m
[32m+[m[32m    ["HomepageCta", homepage.cta],[m
[32m+[m[32m  ][m
[32m+[m
[32m+[m[32m  return fallback[m
[32m+[m[32m    .filter(([, value]) => Boolean(value))[m
[32m+[m[32m    .map(([type, value]) => ({ type, data: stripMeta(value) }))[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mexports.createSchemaCustomization = ({ actions }) => {[m
[32m+[m[32m  const { createFieldExtension, createTypes } = actions[m
[32m+[m
[32m+[m[32m  createFieldExtension({[m
[32m+[m[32m    name: "remoteImagePassthroughResolver",[m
[32m+[m[32m    extend() {[m
       const { args } = getGatsbyImageResolver()[m
       return {[m
         args,[m
[31m-        async resolve(source, args, context, info) {[m
[32m+[m[32m        async resolve(source, inputArgs, context, info) {[m
           const imageType = info.schema.getType("ImageSharp")[m
[32m+[m[32m          const localFileId = source.localFile?.id || source.localFile[m
[32m+[m
[32m+[m[32m          if (!localFileId) return null[m
[32m+[m
           const file = context.nodeModel.getNodeById({[m
[31m-            id: source.localFile?.id,[m
[32m+[m[32m            id: localFileId,[m
           })[m
[32m+[m
           if (!file) return null[m
[32m+[m
[32m+[m[32m          const childId = Array.isArray(file.children) ? file.children[0] : null[m
[32m+[m[32m          if (!childId) return null[m
[32m+[m
           const image = context.nodeModel.getNodeById({[m
[31m-            id: file.children[0],[m
[32m+[m[32m            id: childId,[m
           })[m
[32m+[m
[32m+[m[32m          if (!image) return null[m
[32m+[m
           const resolver = imageType.getFields().gatsbyImageData.resolve[m
           if (!resolver) return null[m
[31m-          return await resolver(image, args, context, info)[m
[32m+[m
[32m+[m[32m          return await resolver(image, inputArgs, context, info)[m
         },[m
       }[m
     },[m
   })[m
 [m
[31m-  actions.createFieldExtension({[m
[31m-    name: "wpRecursiveImage",[m
[31m-    extend(options) {[m
[32m+[m[32m  createFieldExtension({[m
[32m+[m[32m    name: "recursiveImage",[m
[32m+[m[32m    extend() {[m
       return {[m
[31m-        async resolve(source, args, context, info) {[m
[32m+[m[32m        resolve(source) {[m
           return source[m
         },[m
       }[m
     },[m
   })[m
 [m
[31m-  // interfaces[m
[31m-  actions.createTypes(/* GraphQL */ `[m
[32m+[m[32m  createFieldExtension({[m
[32m+[m[32m    name: "strapiAssetUrl",[m
[32m+[m[32m    extend() {[m
[32m+[m[32m      return {[m
[32m+[m[32m        resolve(source) {[m
[32m+[m[32m          if (!source) return source[m
[32m+[m
[32m+[m[32m          if (typeof source === "string") {[m
[32m+[m[32m            return withStrapiBaseUrl(source)[m
[32m+[m[32m          }[m
[32m+[m
[32m+[m[32m          return withStrapiBaseUrl(source.url || source.src)[m
[32m+[m[32m        },[m
[32m+[m[32m      }[m
[32m+[m[32m    },[m
[32m+[m[32m  })[m
[32m+[m
[32m+[m[32m  createTypes(/* GraphQL */ `[m
     interface HomepageImage implements Node {[m
       id: ID![m
       alt: String[m
[31m-      gatsbyImageData: GatsbyImageData @wpImagePassthroughResolver[m
[32m+[m[32m      gatsbyImageData: GatsbyImageData @remoteImagePassthroughResolver[m
       image: HomepageImage[m
       localFile: File[m
       url: String[m
[36m@@ -50,14 +507,13 @@[m [mexports.createSchemaCustomization = async ({ actions }) => {[m
       id: ID![m
       blocktype: String[m
     }[m
[31m-  `)[m
 [m
[31m-  // blocks[m
[31m-  actions.createTypes(/* GraphQL */ `[m
     type HomepageLink implements Node {[m
       id: ID![m
       href: String[m
       text: String[m
[32m+[m[32m      ariaLabel: String[m
[32m+[m[32m      target: String[m
     }[m
 [m
     type HomepageHero implements Node & HomepageBlock {[m
[36m@@ -223,10 +679,7 @@[m [mexports.createSchemaCustomization = async ({ actions }) => {[m
       links: [HomepageLink] @link[m
       logos: [HomepageImage] @link[m
     }[m
[31m-  `)[m
 [m
[31m-  // pages[m
[31m-  actions.createTypes(/* GraphQL */ `[m
     type Homepage implements Node {[m
       id: ID![m
       title: String[m
[36m@@ -251,288 +704,490 @@[m [mexports.createSchemaCustomization = async ({ actions }) => {[m
       image: HomepageImage @link[m
       html: String[m
     }[m
[31m-  `)[m
 [m
[31m-  // WordPress types[m
[31m-  actions.createTypes(/* GraphQL */ `[m
[31m-    type WpMediaItem implements Node & RemoteFile & HomepageImage {[m
[32m+[m[32m    type STRAPI__MEDIA implements Node & RemoteFile & HomepageImage {[m
       id: ID![m
[31m-      alt: String @proxy(from: "altText")[m
[31m-      altText: String[m
[31m-      gatsbyImageData: GatsbyImageData @wpImagePassthroughResolver[m
[31m-      image: HomepageImage @wpRecursiveImage[m
[31m-      localFile: File[m
[31m-      url: String @proxy(from: "mediaItemUrl")[m
[31m-      mediaItemUrl: String[m
[32m+[m[32m      alt: String @proxy(from: "alternativeText")[m
[32m+[m[32m      alternativeText: String[m
[32m+[m[32m      caption: String[m
[32m+[m[32m      gatsbyImageData: GatsbyImageData @remoteImagePassthroughResolver[m
[32m+[m[32m      image: HomepageImage @recursiveImage[m
[32m+[m[32m      localFile: File @link[m
[32m+[m[32m      url: String @strapiAssetUrl[m
[32m+[m[32m      mime: String[m
[32m+[m[32m      ext: String[m
     }[m
   `)[m
 }[m
 [m
[31m-exports.onCreateNode = ({[m
[31m-  node,[m
[31m-  actions,[m
[31m-  getNode,[m
[31m-  createNodeId,[m
[31m-  createContentDigest,[m
[31m-  reporter,[m
[31m-}) => {[m
[31m-  if (!node.internal.type.includes("Wp")) return[m
[31m-[m
[31m-  const createLinkNode =[m
[31m-    (parent) =>[m
[31m-    ({ url, title, ...rest }, i) => {[m
[31m-      const id = createNodeId(`${parent.id} >>> HomepageLink ${url} ${i}`)[m
[31m-      actions.createNode({[m
[31m-        id,[m
[31m-        internal: {[m
[31m-          type: "HomepageLink",[m
[31m-          contentDigest: createContentDigest({ url, title }),[m
[31m-        },[m
[31m-        href: url,[m
[31m-        text: title,[m
[31m-      })[m
[31m-      return id[m
[32m+[m[32mexports.onCreateNode = (context) => {[m
[32m+[m[32m  const {[m
[32m+[m[32m    node,[m
[32m+[m[32m    actions,[m
[32m+[m[32m    getNode,[m
[32m+[m[32m    createNodeId,[m
[32m+[m[32m    createContentDigest,[m
[32m+[m[32m    reporter,[m
[32m+[m[32m  } = context[m
[32m+[m
[32m+[m[32m  if (!node?.internal?.type) return[m
[32m+[m
[32m+[m[32m  if (node.internal.type === "STRAPI_HOMEPAGE") {[m
[32m+[m[32m    processHomepageStrapi(node, {[m
[32m+[m[32m      actions,[m
[32m+[m[32m      getNode,[m
[32m+[m[32m      createNodeId,[m
[32m+[m[32m      createContentDigest,[m
[32m+[m[32m      reporter,[m
[32m+[m[32m    })[m
[32m+[m[32m    return[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (node.internal.type === "STRAPI_PAGE") {[m
[32m+[m[32m    processGenericPage(node, {[m
[32m+[m[32m      actions,[m
[32m+[m[32m      getNode,[m
[32m+[m[32m      createNodeId,[m
[32m+[m[32m      createContentDigest,[m
[32m+[m[32m      reporter,[m
[32m+[m[32m    })[m
[32m+[m[32m    return[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  if (node.internal.type === "STRAPI_ABOUT") {[m
[32m+[m[32m    processGenericPage(node, {[m
[32m+[m[32m      actions,[m
[32m+[m[32m      getNode,[m
[32m+[m[32m      createNodeId,[m
[32m+[m[32m      createContentDigest,[m
[32m+[m[32m      reporter,[m
[32m+[m[32m    })[m
[32m+[m[32m  }[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction processHomepageStrapi(node, context) {[m
[32m+[m[32m  const { actions, getNode, createNodeId, createContentDigest, reporter } = context[m
[32m+[m[32m  const homepage = normalizeStrapiEntity(node, getNode)[m
[32m+[m
[32m+[m[32m  if (!homepage) {[m
[32m+[m[32m    reporter?.warn?.("Strapi homepage content was not found")[m
[32m+[m[32m    return[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const blockEntries = getHomepageBlockEntries(homepage)[m
[32m+[m
[32m+[m[32m  const itemCounters = new Map()[m
[32m+[m[32m  let linkSequence = 0[m
[32m+[m
[32m+[m[32m  const createLinkNode = (link) => {[m
[32m+[m[32m    if (!link) return null[m
[32m+[m
[32m+[m[32m    let linkData = {}[m
[32m+[m
[32m+[m[32m    if (typeof link === "string") {[m
[32m+[m[32m      linkData = {[m
[32m+[m[32m        href: link,[m
[32m+[m[32m        text: link,[m
[32m+[m[32m      }[m
[32m+[m[32m    } else {[m
[32m+[m[32m      const stripped = stripMeta(link)[m
[32m+[m[32m      linkData = {[m
[32m+[m[32m        href:[m
[32m+[m[32m          stripped.href ||[m
[32m+[m[32m          stripped.url ||[m
[32m+[m[32m          stripped.uri ||[m
[32m+[m[32m          stripped.link ||[m
[32m+[m[32m          null,[m
[32m+[m[32m        text:[m
[32m+[m[32m          stripped.text ||[m
[32m+[m[32m          stripped.label ||[m
[32m+[m[32m          stripped.title ||[m
[32m+[m[32m          stripped.name ||[m
[32m+[m[32m          stripped.cta ||[m
[32m+[m[32m          stripped.href ||[m
[32m+[m[32m          stripped.url ||[m
[32m+[m[32m          null,[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      if (stripped.ariaLabel) {[m
[32m+[m[32m        linkData.ariaLabel = stripped.ariaLabel[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      if (stripped.target) {[m
[32m+[m[32m        linkData.target = stripped.target[m
[32m+[m[32m      }[m
     }[m
 [m
[31m-  const createItemNode = (parent, type) => (data, i) => {[m
[31m-    const id = createNodeId(`${parent.id} >>> ${type} ${i}`)[m
[31m-    if (data.image) {[m
[31m-      data.image = data.image?.id[m
[32m+[m[32m    if (!linkData.href && !linkData.text) return null[m
[32m+[m
[32m+[m[32m    const id = createNodeId([m
[32m+[m[32m      `${node.id} >>> HomepageLink ${linkSequence++}`[m
[32m+[m[32m    )[m
[32m+[m
[32m+[m[32m    actions.createNode({[m
[32m+[m[32m      id,[m
[32m+[m[32m      ...linkData,[m
[32m+[m[32m      internal: {[m
[32m+[m[32m        type: "HomepageLink",[m
[32m+[m[32m        contentDigest: createContentDigest(linkData),[m
[32m+[m[32m      },[m
[32m+[m[32m    })[m
[32m+[m
[32m+[m[32m    return id[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const collectLinkIds = (...values) => {[m
[32m+[m[32m    const results = [][m
[32m+[m[32m    const seen = new Set()[m
[32m+[m
[32m+[m[32m    const visit = (input) => {[m
[32m+[m[32m      if (!input) return[m
[32m+[m
[32m+[m[32m      if (Array.isArray(input)) {[m
[32m+[m[32m        input.forEach(visit)[m
[32m+[m[32m        return[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      if (typeof input === "string") {[m
[32m+[m[32m        const id = createLinkNode(input)[m
[32m+[m[32m        if (id && !seen.has(id)) {[m
[32m+[m[32m          seen.add(id)[m
[32m+[m[32m          results.push(id)[m
[32m+[m[32m        }[m
[32m+[m[32m        return[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      if (typeof input === "object") {[m
[32m+[m[32m        const id = createLinkNode(input)[m
[32m+[m[32m        if (id && !seen.has(id)) {[m
[32m+[m[32m          seen.add(id)[m
[32m+[m[32m          results.push(id)[m
[32m+[m[32m        }[m
[32m+[m[32m      }[m
     }[m
[31m-    if (data.avatar) {[m
[31m-      data.avatar = data.avatar?.id[m
[32m+[m
[32m+[m[32m    values.forEach(visit)[m
[32m+[m[32m    return results[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const createItemNode = (type, defaults = {}) => (rawItem) => {[m
[32m+[m[32m    if (!rawItem) return null[m
[32m+[m
[32m+[m[32m    const itemData = {[m
[32m+[m[32m      ...defaults,[m
[32m+[m[32m      ...stripMeta(rawItem),[m
     }[m
[31m-    if (Array.isArray(data.link)) {[m
[31m-      data.links = data.link.filter(Boolean).map(createLinkNode(parent))[m
[32m+[m
[32m+[m[32m    itemData.image = asFirstImageId(itemData.image)[m
[32m+[m[32m    itemData.avatar = asFirstImageId(itemData.avatar)[m
[32m+[m
[32m+[m[32m    const linkIds = collectLinkIds([m
[32m+[m[32m      itemData.links,[m
[32m+[m[32m      itemData.link,[m
[32m+[m[32m      itemData.cta,[m
[32m+[m[32m      itemData.buttons[m
[32m+[m[32m    )[m
[32m+[m
[32m+[m[32m    if (linkIds.length) {[m
[32m+[m[32m      itemData.links = linkIds[m
[32m+[m[32m    } else {[m
[32m+[m[32m      delete itemData.links[m
     }[m
[31m-    actions.createNode({[m
[31m-      ...data,[m
[32m+[m
[32m+[m[32m    delete itemData.link[m
[32m+[m[32m    delete itemData.cta[m
[32m+[m[32m    delete itemData.buttons[m
[32m+[m
[32m+[m[32m    const count = itemCounters.get(type) || 0[m
[32m+[m[32m    itemCounters.set(type, count + 1)[m
[32m+[m
[32m+[m[32m    const id = createNodeId(`${node.id} >>> ${type} ${count}`)[m
[32m+[m
[32m+[m[32m    const nodeData = {[m
[32m+[m[32m      ...itemData,[m
       id,[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    actions.createNode({[m
[32m+[m[32m      ...nodeData,[m
       internal: {[m
         type,[m
[31m-        contentDigest: createContentDigest(data),[m
[32m+[m[32m        contentDigest: createContentDigest(nodeData),[m
       },[m
     })[m
[32m+[m
     return id[m
   }[m
 [m
[31m-  if (node.internal.type === "WpPage") {[m
[31m-    switch (node.slug) {[m
[31m-      case "homepage":[m
[31m-        // prettier-ignore[m
[31m-        const {[m
[31m-          description,[m
[31m-          hero,[m
[31m-          logoList,[m
[31m-          featureList,[m
[31m-          productList,[m
[31m-          benefitList,[m
[31m-          statList,[m
[31m-          testimonialList,[m
[31m-          cta,[m
[31m-        } = node.homepage[m
[31m-[m
[31m-        const content = {[m
[31m-          features: [featureList.feature1, featureList.feature2][m
[31m-            .filter(Boolean)[m
[31m-            .map((feature) => ({[m
[31m-              ...feature,[m
[31m-              blocktype: "Feature",[m
[31m-            }))[m
[31m-            .map(createItemNode(node, "HomepageFeature")),[m
[31m-          products: [[m
[31m-            productList.product1,[m
[31m-            productList.product2,[m
[31m-            productList.product3,[m
[31m-          ][m
[31m-            .filter(Boolean)[m
[31m-            .map(createItemNode(node, "HomepageProduct")),[m
[31m-          benefits: [[m
[31m-            benefitList.benefit1,[m
[31m-            benefitList.benefit2,[m
[31m-            benefitList.benefit3,[m
[31m-          ][m
[31m-            .filter(Boolean)[m
[31m-            .map(createItemNode(node, "HomepageBenefit")),[m
[31m-          stats: [statList.stat1, statList.stat2, statList.stat3][m
[31m-            .filter(Boolean)[m
[31m-            .map(createItemNode(node, "HomepageStat")),[m
[31m-          testimonials: [[m
[31m-            testimonialList.testimonial1,[m
[31m-            testimonialList.testimonial2,[m
[31m-            testimonialList.testimonial3,[m
[31m-            testimonialList.testimonial4,[m
[31m-          ][m
[31m-            .filter(Boolean)[m
[31m-            .map(createItemNode(node, "HomepageTestimonial")),[m
[32m+[m[32m  const createBlockNode = (type, rawData, index) => {[m
[32m+[m[32m    if (!type || !rawData) return null[m
[32m+[m
[32m+[m[32m    const blockData = {[m
[32m+[m[32m      ...stripMeta(rawData),[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    const blockId = createNodeId(`${node.id} >>> ${type} ${index}`)[m
[32m+[m
[32m+[m[32m    switch (type) {[m
[32m+[m[32m      case "HomepageHero": {[m
[32m+[m[32m        blockData.image = asFirstImageId(blockData.image)[m
[32m+[m[32m        const heroLinks = collectLinkIds([m
[32m+[m[32m          blockData.links,[m
[32m+[m[32m          blockData.link,[m
[32m+[m[32m          blockData.ctas,[m
[32m+[m[32m          blockData.cta,[m
[32m+[m[32m          blockData.cta1,[m
[32m+[m[32m          blockData.cta2,[m
[32m+[m[32m          blockData.primaryLink,[m
[32m+[m[32m          blockData.secondaryLink,[m
[32m+[m[32m          blockData.buttons[m
[32m+[m[32m        )[m
[32m+[m[32m        if (heroLinks.length) {[m
[32m+[m[32m          blockData.links = heroLinks[m
[32m+[m[32m        } else {[m
[32m+[m[32m          delete blockData.links[m
         }[m
[32m+[m[32m        delete blockData.link[m
[32m+[m[32m        delete blockData.cta[m
[32m+[m[32m        delete blockData.ctas[m
[32m+[m[32m        delete blockData.cta1[m
[32m+[m[32m        delete blockData.cta2[m
[32m+[m[32m        delete blockData.primaryLink[m
[32m+[m[32m        delete blockData.secondaryLink[m
[32m+[m[32m        delete blockData.buttons[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      case "HomepageFeatureList": {[m
[32m+[m[32m        const features = getRepeatableItems(blockData, [[m
[32m+[m[32m          "content",[m
[32m+[m[32m          "features",[m
[32m+[m[32m          "items",[m
[32m+[m[32m        ])[m
[32m+[m
[32m+[m[32m        blockData.content = features[m
[32m+[m[32m          .map((item) =>[m
[32m+[m[32m            createItemNode("HomepageFeature", { blocktype: "Feature" })(item)[m
[32m+[m[32m          )[m
[32m+[m[32m          .filter(Boolean)[m
[32m+[m
[32m+[m[32m        delete blockData.features[m
[32m+[m[32m        delete blockData.items[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      case "HomepageProductList": {[m
[32m+[m[32m        const products = getRepeatableItems(blockData, [[m
[32m+[m[32m          "content",[m
[32m+[m[32m          "products",[m
[32m+[m[32m          "items",[m
[32m+[m[32m        ])[m
[32m+[m
[32m+[m[32m        blockData.content = products[m
[32m+[m[32m          .map((item) => createItemNode("HomepageProduct")(item))[m
[32m+[m[32m          .filter(Boolean)[m
[32m+[m
[32m+[m[32m        delete blockData.products[m
[32m+[m[32m        delete blockData.items[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
 [m
[31m-        const blocks = {[m
[31m-          hero: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageHero`),[m
[31m-            ...hero,[m
[31m-            image: hero.image?.id,[m
[31m-            links: [hero.cta1, hero.cta2][m
[31m-              .filter(Boolean)[m
[31m-              .map(createLinkNode(node.id)),[m
[31m-          },[m
[31m-          logoList: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageLogoList`),[m
[31m-            ...logoList,[m
[31m-            logos: logoList.logos?.filter(Boolean).map((logo) => logo.id) || [],[m
[31m-          },[m
[31m-          featureList: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageFeatureList`),[m
[31m-            ...featureList,[m
[31m-            content: content.features,[m
[31m-          },[m
[31m-          productList: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageProductList`),[m
[31m-            ...productList,[m
[31m-            content: content.products,[m
[31m-          },[m
[31m-          benefitList: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageBenefitList`),[m
[31m-            ...benefitList,[m
[31m-            content: content.benefits,[m
[31m-          },[m
[31m-          statList: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageStatList`),[m
[31m-            ...statList,[m
[31m-            image: statList.image?.id,[m
[31m-            icon: statList.icon?.id,[m
[31m-            links: [statList.link].filter(Boolean).map(createLinkNode(node.id)),[m
[31m-            content: content.stats,[m
[31m-          },[m
[31m-          testimonialList: {[m
[31m-            id: createNodeId(`${node.id} >>> HomepageTestimonialList`),[m
[31m-            ...testimonialList,[m
[31m-            content: content.testimonials,[m
[31m-          },[m
[31m-          cta: {[m
[31m-            id: createNodeId(`${node.id} >>> HompageCta`),[m
[31m-            ...cta,[m
[31m-            image: cta.image?.id,[m
[31m-            links: [cta.link1, cta.link2][m
[31m-              .filter(Boolean)[m
[31m-              .map(createLinkNode(node.id)),[m
[31m-          },[m
[32m+[m[32m      case "HomepageBenefitList": {[m
[32m+[m[32m        const benefits = getRepeatableItems(blockData, [[m
[32m+[m[32m          "content",[m
[32m+[m[32m          "benefits",[m
[32m+[m[32m          "items",[m
[32m+[m[32m        ])[m
[32m+[m
[32m+[m[32m        blockData.content = benefits[m
[32m+[m[32m          .map((item) => createItemNode("HomepageBenefit")(item))[m
[32m+[m[32m          .filter(Boolean)[m
[32m+[m
[32m+[m[32m        delete blockData.benefits[m
[32m+[m[32m        delete blockData.items[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      case "HomepageTestimonialList": {[m
[32m+[m[32m        const testimonials = getRepeatableItems(blockData, [[m
[32m+[m[32m          "content",[m
[32m+[m[32m          "testimonials",[m
[32m+[m[32m          "items",[m
[32m+[m[32m        ])[m
[32m+[m
[32m+[m[32m        blockData.content = testimonials[m
[32m+[m[32m          .map((item) => createItemNode("HomepageTestimonial")(item))[m
[32m+[m[32m          .filter(Boolean)[m
[32m+[m
[32m+[m[32m        delete blockData.testimonials[m
[32m+[m[32m        delete blockData.items[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      case "HomepageStatList": {[m
[32m+[m[32m        const stats = getRepeatableItems(blockData, [[m
[32m+[m[32m          "content",[m
[32m+[m[32m          "stats",[m
[32m+[m[32m          "items",[m
[32m+[m[32m        ])[m
[32m+[m
[32m+[m[32m        blockData.content = stats[m
[32m+[m[32m          .map((item) => createItemNode("HomepageStat")(item))[m
[32m+[m[32m          .filter(Boolean)[m
[32m+[m
[32m+[m[32m        blockData.image = asFirstImageId(blockData.image)[m
[32m+[m[32m        blockData.icon = asFirstImageId(blockData.icon)[m
[32m+[m
[32m+[m[32m        const statLinks = collectLinkIds(blockData.links, blockData.link)[m
[32m+[m[32m        if (statLinks.length) {[m
[32m+[m[32m          blockData.links = statLinks[m
[32m+[m[32m        } else {[m
[32m+[m[32m          delete blockData.links[m
         }[m
 [m
[31m-        actions.createNode({[m
[31m-          ...blocks.hero,[m
[31m-          blocktype: "HomepageHero",[m
[31m-          internal: {[m
[31m-            type: "HomepageHero",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.logoList,[m
[31m-          blocktype: "HomepageLogoList",[m
[31m-          internal: {[m
[31m-            type: "HomepageLogoList",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.featureList,[m
[31m-          blocktype: "HomepageFeatureList",[m
[31m-          internal: {[m
[31m-            type: "HomepageFeatureList",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.productList,[m
[31m-          blocktype: "HomepageProductList",[m
[31m-          internal: {[m
[31m-            type: "HomepageProductList",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.benefitList,[m
[31m-          blocktype: "HomepageBenefitList",[m
[31m-          internal: {[m
[31m-            type: "HomepageBenefitList",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.statList,[m
[31m-          blocktype: "HomepageStatList",[m
[31m-          internal: {[m
[31m-            type: "HomepageStatList",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.testimonialList,[m
[31m-          blocktype: "HomepageTestimonialList",[m
[31m-          internal: {[m
[31m-            type: "HomepageTestimonialList",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...blocks.cta,[m
[31m-          blocktype: "HomepageCta",[m
[31m-          internal: {[m
[31m-            type: "HomepageCta",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-        })[m
[31m-[m
[31m-        actions.createNode({[m
[31m-          ...node.homepage,[m
[31m-          id: createNodeId(`${node.id} >>> Homepage`),[m
[31m-          internal: {[m
[31m-            type: "Homepage",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-          parent: node.id,[m
[31m-          title: node.title,[m
[31m-          description,[m
[31m-          image: node.featuredImage?.node?.id,[m
[31m-          content: [[m
[31m-            blocks.hero.id,[m
[31m-            blocks.logoList.id,[m
[31m-            blocks.productList.id,[m
[31m-            blocks.featureList.id,[m
[31m-            blocks.benefitList.id,[m
[31m-            blocks.statList.id,[m
[31m-            blocks.testimonialList.id,[m
[31m-            blocks.cta.id,[m
[31m-          ],[m
[31m-        })[m
[32m+[m[32m        delete blockData.link[m
[32m+[m[32m        delete blockData.stats[m
[32m+[m[32m        delete blockData.items[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
 [m
[32m+[m[32m      case "HomepageLogoList": {[m
[32m+[m[32m        blockData.logos = collectImageIds([m
[32m+[m[32m          blockData.logos,[m
[32m+[m[32m          blockData.logo,[m
[32m+[m[32m          blockData.items[m
[32m+[m[32m        )[m
[32m+[m[32m        delete blockData.logo[m
[32m+[m[32m        delete blockData.items[m
         break[m
[31m-      default:[m
[31m-        actions.createNode({[m
[31m-          ...node.page,[m
[31m-          id: createNodeId(`${node.id} >>> Page ${node.slug}`),[m
[31m-          internal: {[m
[31m-            type: "Page",[m
[31m-            contentDigest: node.internal.contentDigest,[m
[31m-          },[m
[31m-          parent: node.id,[m
[31m-          slug: node.slug,[m
[31m-          title: node.title,[m
[31m-          description: node.page?.description,[m
[31m-          image: node.featuredImage?.node?.id,[m
[31m-          html: node.content,[m
[31m-        })[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      case "HomepageCta": {[m
[32m+[m[32m        blockData.image = asFirstImageId(blockData.image)[m
[32m+[m[32m        const ctaLinks = collectLinkIds([m
[32m+[m[32m          blockData.links,[m
[32m+[m[32m          blockData.link,[m
[32m+[m[32m          blockData.link1,[m
[32m+[m[32m          blockData.link2,[m
[32m+[m[32m          blockData.buttons[m
[32m+[m[32m        )[m
[32m+[m[32m        if (ctaLinks.length) {[m
[32m+[m[32m          blockData.links = ctaLinks[m
[32m+[m[32m        } else {[m
[32m+[m[32m          delete blockData.links[m
[32m+[m[32m        }[m
[32m+[m[32m        delete blockData.link[m
[32m+[m[32m        delete blockData.link1[m
[32m+[m[32m        delete blockData.link2[m
[32m+[m[32m        delete blockData.buttons[m
[32m+[m[32m        break[m
[32m+[m[32m      }[m
[32m+[m
[32m+[m[32m      default: {[m
[32m+[m[32m        blockData.image = asFirstImageId(blockData.image)[m
[32m+[m[32m        const defaultLinks = collectLinkIds(blockData.links, blockData.link)[m
[32m+[m[32m        if (defaultLinks.length) {[m
[32m+[m[32m          blockData.links = defaultLinks[m
[32m+[m[32m        } else {[m
[32m+[m[32m          delete blockData.links[m
[32m+[m[32m        }[m
[32m+[m[32m        delete blockData.link[m
         break[m
[32m+[m[32m      }[m
[32m+[m[32m    }[m
[32m+[m
[32m+[m[32m    const nodeData = {[m
[32m+[m[32m      ...blockData,[m
[32m+[m[32m      id: blockId,[m
[32m+[m[32m      blocktype: type,[m
     }[m
[32m+[m
[32m+[m[32m    actions.createNode({[m
[32m+[m[32m      ...nodeData,[m
[32m+[m[32m      internal: {[m
[32m+[m[32m        type,[m
[32m+[m[32m        contentDigest: createContentDigest(nodeData),[m
[32m+[m[32m      },[m
[32m+[m[32m    })[m
[32m+[m
[32m+[m[32m    return blockId[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const blockIds = blockEntries[m
[32m+[m[32m    .map((entry, index) => {[m
[32m+[m[32m      const id = createBlockNode(entry.type, entry.data, index)[m
[32m+[m[32m      if (!id && reporter && entry.type) {[m
[32m+[m[32m        reporter.warn([m
[32m+[m[32m          `Skipped Strapi homepage block for type "${entry.type}" because it could not be processed.`[m
[32m+[m[32m        )[m
[32m+[m[32m      }[m
[32m+[m[32m      return id[m
[32m+[m[32m    })[m
[32m+[m[32m    .filter(Boolean)[m
[32m+[m
[32m+[m[32m  const homepageNode = {[m
[32m+[m[32m    id: createNodeId(`${node.id} >>> Homepage`),[m
[32m+[m[32m    parent: node.id,[m
[32m+[m[32m    title: homepage.title || node.title || "Homepage",[m
[32m+[m[32m    description: homepage.description || "",[m
[32m+[m[32m    image:[m
[32m+[m[32m      asFirstImageId(homepage.image) ||[m
[32m+[m[32m      asFirstImageId(homepage.hero && homepage.hero.image) ||[m
[32m+[m[32m      null,[m
[32m+[m[32m    content: blockIds,[m
   }[m
[32m+[m
[32m+[m[32m  actions.createNode({[m
[32m+[m[32m    ...homepageNode,[m
[32m+[m[32m    internal: {[m
[32m+[m[32m      type: "Homepage",[m
[32m+[m[32m      contentDigest: createContentDigest(homepageNode),[m
[32m+[m[32m    },[m
[32m+[m[32m  })[m
[32m+[m[32m}[m
[32m+[m
[32m+[m[32mfunction processGenericPage(node, context) {[m
[32m+[m[32m  const { actions, getNode, createNodeId, createContentDigest, reporter } = context[m
[32m+[m[32m  const page = normalizeStrapiEntity(node, getNode)[m
[32m+[m
[32m+[m[32m  if (!page) {[m
[32m+[m[32m    reporter?.warn?.(`Strapi page content missing for node ${node.id}`)[m
[32m+[m[32m    return[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  const slug =[m
[32m+[m[32m    page.slug ||[m
[32m+[m[32m    page.handle ||[m
[32m+[m[32m    page.uid ||[m
[32m+[m[32m    page.identifier ||[m
[32m+[m[32m    node.slug ||[m
[32m+[m[32m    node.id[m
[32m+[m
[32m+[m[32m  const pageNode = {[m
[32m+[m[32m    id: createNodeId(`${node.id} >>> Page ${slug}`),[m
[32m+[m[32m    parent: node.id,[m
[32m+[m[32m    slug,[m
[32m+[m[32m    title: page.title || node.title || slug,[m
[32m+[m[32m    description:[m
[32m+[m[32m      page.description ||[m
[32m+[m[32m      (page.seo && page.seo.description) ||[m
[32m+[m[32m      page.summary ||[m
[32m+[m[32m      "",[m
[32m+[m[32m    image:[m
[32m+[m[32m      asFirstImageId(page.image) ||[m
[32m+[m[32m      asFirstImageId(page.featuredImage) ||[m
[32m+[m[32m      asFirstImageId(page.seo?.image) ||[m
[32m+[m[32m      null,[m
[32m+[m[32m    html: extractPageHtml(page),[m
[32m+[m[32m  }[m
[32m+[m
[32m+[m[32m  actions.createNode({[m
[32m+[m[32m    ...pageNode,[m
[32m+[m[32m    internal: {[m
[32m+[m[32m      type: "Page",[m
[32m+[m[32m      contentDigest: createContentDigest(pageNode),[m
[32m+[m[32m    },[m
[32m+[m[32m  })[m
 }[m
 [m
 exports.createPages = ({ actions }) => {[m
[36m@@ -546,4 +1201,3 @@[m [mexports.createPages = ({ actions }) => {[m
     component: require.resolve("./src/components/footer.js"),[m
   })[m
 }[m
[31m-      [m
\ No newline at end of file[m
[1mdiff --git a/package.json b/package.json[m
[1mindex 509f8a7..c2aef8b 100644[m
[1m--- a/package.json[m
[1m+++ b/package.json[m
[36m@@ -6,8 +6,6 @@[m
     "node": ">=18.0.0"[m
   },[m
   "dependencies": {[m
[31m-    "gatsby-plugin-manifest": "^5.0.0",[m
[31m-    "gatsby-source-wordpress": "^7.4.0",[m
     "@fontsource/dm-mono": "^4.5.9",[m
     "@fontsource/dm-sans": "^4.5.8",[m
     "@vanilla-extract/babel-plugin": "^1.2.0",[m
[36m@@ -16,9 +14,11 @@[m
     "@vanilla-extract/webpack-plugin": "^2.1.12",[m
     "gatsby": "^5.0.0",[m
     "gatsby-plugin-image": "^3.0.0",[m
[32m+[m[32m    "gatsby-plugin-manifest": "^5.0.0",[m
     "gatsby-plugin-sharp": "^5.0.0",[m
     "gatsby-plugin-vanilla-extract": "^4.0.1",[m
     "gatsby-source-filesystem": "^5.0.0",[m
[32m+[m[32m    "gatsby-source-strapi": "^5.0.4",[m
     "gatsby-transformer-sharp": "^5.0.0",[m
     "is-absolute-url": "^4.0.1",[m
     "react": "^18.0.0",[m
[36m@@ -27,9 +27,9 @@[m
     "sharp": "^0.30.5"[m
   },[m
   "devDependencies": {[m
[31m-    "prettier": "2.5.1",[m
     "husky": "^7.0.4",[m
[31m-    "lint-staged": "^12.3.5"[m
[32m+[m[32m    "lint-staged": "^12.3.5",[m
[32m+[m[32m    "prettier": "2.5.1"[m
   },[m
   "scripts": {[m
     "start": "gatsby develop",[m
[36m@@ -38,4 +38,4 @@[m
     "serve": "gatsby serve",[m
     "clean": "gatsby clean"[m
   }[m
[31m-}[m
\ No newline at end of file[m
[32m+[m[32m}[m
[1mdiff --git a/yarn.lock b/yarn.lock[m
[1mindex 285d861..5647fab 100644[m
[1m--- a/yarn.lock[m
[1m+++ b/yarn.lock[m
[36m@@ -1017,6 +1017,11 @@[m
   dependencies:[m
     regenerator-runtime "^0.13.10"[m
 [m
[32m+[m[32m"@babel/runtime@^7.20.13":[m
[32m+[m[32m  version "7.28.4"[m
[32m+[m[32m  resolved "https://registry.yarnpkg.com/@babel/runtime/-/runtime-7.28.4.tgz#a70226016fabe25c5783b2f22d3e1c9bc5ca3326"[m
[32m+[m[32m  integrity sha512-Q/N6JNWvIvPnLDvjlE1OUBLPQHH6l3CltCEsHIujp45zQUSSh8K+gHnaEX45yAT1nyngnINhvWtzN+Nb9D8RAQ==[m
[32m+[m
 "@babel/template@^7.12.13", "@babel/template@^7.16.7", "@babel/template@^7.18.10":[m
   version "7.18.10"[m
   resolved "https://registry.yarnpkg.com/@babel/template/-/template-7.18.10.tgz#6f9134835970d1dbf0835c0d100c9f38de0c5e71"[m
[36m@@ -1056,36 +1061,6 @@[m
   resolved "https://registry.yarnpkg.com/@builder.io/partytown/-/partytown-0.5.4.tgz#1a89069978734e132fa4a59414ddb64e4b94fde7"[m
   integrity sha512-qnikpQgi30AS01aFlNQV6l8/qdZIcP76mp90ti+u4rucXHsn4afSKivQXApqxvrQG9+Ibv45STyvHizvxef/7A==[m
 [m
[31m-"@colors/colors@1.5.0":[m
[31m-  version "1.5.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@colors/colors/-/colors-1.5.0.tgz#bb504579c1cae923e6576a4f5da43d25f97bdbd9"[m
[31m-  integrity sha512-ooWCrlZP11i8GImSjTHYHLkvFDP48nS4+204nGb1RiX/WXYHmJA2III9/e2DWVabCESdW7hBAEzHRqUn9OUVvQ==[m
[31m-[m
[31m-"@contentful/rich-text-html-renderer@^15.11.1":[m
[31m-  version "15.13.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@contentful/rich-text-html-renderer/-/rich-text-html-renderer-15.13.1.tgz#f51d55765066f751157c74f71f826f34f84d5745"[m
[31m-  integrity sha512-FcQSMvWy8RQ4CggbpaXQ4Hrfx/APemJufcmzIF0kDmBBq5VACVo5jX2E35s+/GShz++JlTBFCAKoyMhbNKZuSw==[m
[31m-  dependencies:[m
[31m-    "@contentful/rich-text-types" "^15.12.1"[m
[31m-    escape-html "^1.0.3"[m
[31m-[m
[31m-"@contentful/rich-text-react-renderer@^15.12.1":[m
[31m-  version "15.12.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@contentful/rich-text-react-renderer/-/rich-text-react-renderer-15.12.1.tgz#978c335e7ad5284dc6790a6a8c0ec16878b957b0"[m
[31m-  integrity sha512-bQ69cN51iGBTF3/nYi5MGUaDJ/lnrEXtCUBCxulIZ0fLS/AAEledZTJcEKs+PKeYYgDqiUVDsmx2xZP2QsJJ+Q==[m
[31m-  dependencies:[m
[31m-    "@contentful/rich-text-types" "^15.12.1"[m
[31m-[m
[31m-"@contentful/rich-text-types@^14.1.2":[m
[31m-  version "14.1.2"[m
[31m-  resolved "https://registry.yarnpkg.com/@contentful/rich-text-types/-/rich-text-types-14.1.2.tgz#33162fdbf427891122a96030f806ca9a9cf0e844"[m
[31m-  integrity sha512-XbgZ7op5uyYYszipgQg/bYobF4b+llXyTwS8hISRniQY9xKESz544eP2OGmRc4J3MHx29M7Vmx7TVA/IK65giQ==[m
[31m-[m
[31m-"@contentful/rich-text-types@^15.12.1":[m
[31m-  version "15.13.2"[m
[31m-  resolved "https://registry.yarnpkg.com/@contentful/rich-text-types/-/rich-text-types-15.13.2.tgz#626956c31b4cc95aa618735d992e851d2ed61346"[m
[31m-  integrity sha512-cnVvJjRQ414rprnoMLR/S+18a7Hjp3dR4WhiQ/A6W/LSS5FDx1AbiDZACjIEaQEk5L6FX0oBHanIIbAUTA5YJw==[m
[31m-[m
 "@emotion/hash@^0.8.0":[m
   version "0.8.0"[m
   resolved "https://registry.yarnpkg.com/@emotion/hash/-/hash-0.8.0.tgz#bbbff68978fefdbe68ccb533bc8cbe1d1afb5413"[m
[36m@@ -1314,48 +1289,11 @@[m
   dependencies:[m
     tslib "^2.4.0"[m
 [m
[31m-"@hapi/address@2.x.x":[m
[31m-  version "2.1.4"[m
[31m-  resolved "https://registry.yarnpkg.com/@hapi/address/-/address-2.1.4.tgz#5d67ed43f3fd41a69d4b9ff7b56e7c0d1d0a81e5"[m
[31m-  integrity sha512-QD1PhQk+s31P1ixsX0H0Suoupp3VMXzIVMSwobR3F3MSUO2YCV0B7xqLcUw/Bh8yuvd3LhpyqLQWTNcRmp6IdQ==[m
[31m-[m
[31m-"@hapi/bourne@1.x.x":[m
[31m-  version "1.3.2"[m
[31m-  resolved "https://registry.yarnpkg.com/@hapi/bourne/-/bourne-1.3.2.tgz#0a7095adea067243ce3283e1b56b8a8f453b242a"[m
[31m-  integrity sha512-1dVNHT76Uu5N3eJNTYcvxee+jzX4Z9lfciqRRHCU27ihbUcYi+iSc2iml5Ke1LXe1SyJCLA0+14Jh4tXJgOppA==[m
[31m-[m
[31m-"@hapi/hoek@8.x.x", "@hapi/hoek@^8.3.0":[m
[31m-  version "8.5.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@hapi/hoek/-/hoek-8.5.1.tgz#fde96064ca446dec8c55a8c2f130957b070c6e06"[m
[31m-  integrity sha512-yN7kbciD87WzLGc5539Tn0sApjyiGHAJgKvG9W8C7O+6c7qmoQMfVs0W4bX17eqz6C78QJqqFrtgdK5EWf6Qow==[m
[31m-[m
[31m-"@hapi/hoek@^10.0.1":[m
[31m-  version "10.0.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@hapi/hoek/-/hoek-10.0.1.tgz#ee9da297fabc557e1c040a0f44ee89c266ccc306"[m
[31m-  integrity sha512-CvlW7jmOhWzuqOqiJQ3rQVLMcREh0eel4IBnxDx2FAcK8g7qoJRQK4L1CPBASoCY6y8e6zuCy3f2g+HWdkzcMw==[m
[31m-[m
 "@hapi/hoek@^9.0.0":[m
   version "9.3.0"[m
   resolved "https://registry.yarnpkg.com/@hapi/hoek/-/hoek-9.3.0.tgz#8368869dcb735be2e7f5cb7647de78e167a251fb"[m
   integrity sha512-/c6rf4UJlmHlC9b5BaNvzAcFv7HZ2QHaV0D4/HNlBdvFnvQq8RI4kYdhyPCl7Xj+oWvTWQ8ujhqS53LIgAe6KQ==[m
 [m
[31m-"@hapi/joi@^15.1.1":[m
[31m-  version "15.1.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@hapi/joi/-/joi-15.1.1.tgz#c675b8a71296f02833f8d6d243b34c57b8ce19d7"[m
[31m-  integrity sha512-entf8ZMOK8sc+8YfeOlM8pCfg3b5+WZIKBfUaaJT8UsjAAPjartzxIYm3TIbjvA4u+u++KbcXD38k682nVHDAQ==[m
[31m-  dependencies:[m
[31m-    "@hapi/address" "2.x.x"[m
[31m-    "@hapi/bourne" "1.x.x"[m
[31m-    "@hapi/hoek" "8.x.x"[m
[31m-    "@hapi/topo" "3.x.x"[m
[31m-[m
[31m-"@hapi/topo@3.x.x":[m
[31m-  version "3.1.6"[m
[31m-  resolved "https://registry.yarnpkg.com/@hapi/topo/-/topo-3.1.6.tgz#68d935fa3eae7fdd5ab0d7f953f3205d8b2bfc29"[m
[31m-  integrity sha512-tAag0jEcjwH+P2quUfipd7liWCNX2F8NvYjQp2wtInsZxnMlypdw0FtAOLxtvvkO+GSRRbmNi8m/5y42PQJYCQ==[m
[31m-  dependencies:[m
[31m-    "@hapi/hoek" "^8.3.0"[m
[31m-[m
 "@hapi/topo@^5.0.0":[m
   version "5.1.0"[m
   resolved "https://registry.yarnpkg.com/@hapi/topo/-/topo-5.1.0.tgz#dc448e332c6c6e37a4dc02fd84ba8d44b9afb012"[m
[36m@@ -1377,11 +1315,6 @@[m
   resolved "https://registry.yarnpkg.com/@humanwhocodes/object-schema/-/object-schema-1.2.1.tgz#b520529ec21d8e5945a1851dfd1c32e94e39ff45"[m
   integrity sha512-ZnQMnLV4e7hDlUvw8H+U8ASL02SS2Gn6+9Ac3wGGLIe7+je2AeAOxPY+izIPJDfFDb7eDjev0Us8MO1iFRN8hA==[m
 [m
[31m-"@iarna/toml@^2.2.3":[m
[31m-  version "2.2.5"[m
[31m-  resolved "https://registry.yarnpkg.com/@iarna/toml/-/toml-2.2.5.tgz#b32366c89b43c6f8cefbdefac778b9c828e3ba8c"[m
[31m-  integrity sha512-trnsAYxU3xnS1gPHPyU961coFyLkh4gAD/0zQ5mymY4yOZ+CYvsPqUbOFSw0aDM4y0tV7tiFxL/1XfXPNC6IPg==[m
[31m-[m
 "@jridgewell/gen-mapping@^0.1.0":[m
   version "0.1.1"[m
   resolved "https://registry.yarnpkg.com/@jridgewell/gen-mapping/-/gen-mapping-0.1.1.tgz#e5d2e450306a9491e3bd77e323e38d7aff315996"[m
[36m@@ -1430,71 +1363,6 @@[m
     "@jridgewell/resolve-uri" "3.1.0"[m
     "@jridgewell/sourcemap-codec" "1.4.14"[m
 [m
[31m-"@kontent-ai/backup-manager@4.0.1":[m
[31m-  version "4.0.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@kontent-ai/backup-manager/-/backup-manager-4.0.1.tgz#f5eddb62bd139c41002d26815c4be0fb9c0f0a3c"[m
[31m-  integrity sha512-xnpqx4O5n4QZi3R5GKbi+0as/BJLKxTUpCTc9mN0qsIjThvz54I9cVj8Nxj3uS+4C4Zt/5NiJBf08KaHMXLdFQ==[m
[31m-  dependencies:[m
[31m-    "@kontent-ai/management-sdk" "3.0.0"[m
[31m-    jszip "3.10.0"[m
[31m-    yargs "17.5.1"[m
[31m-[m
[31m-"@kontent-ai/core-sdk@10.0.0":[m
[31m-  version "10.0.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@kontent-ai/core-sdk/-/core-sdk-10.0.0.tgz#8351be2a384bfcf9fcb426bf75b82a43d34c5a9c"[m
[31m-  integrity sha512-Qm3QbNmnsXPweHvB3roa5WuX0Z0Uesg0ehfJGM6Gr/5eI4/dCXs+M3CA2fB+KQ/mQoxJ9hbLyIXbhPiFVS+eZw==[m
[31m-  dependencies:[m
[31m-    axios "0.27.2"[m
[31m-[m
[31m-"@kontent-ai/gatsby-components@9.0.1":[m
[31m-  version "9.0.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@kontent-ai/gatsby-components/-/gatsby-components-9.0.1.tgz#42ca29c516263cc7dfd2c50252ce1a19d142b9d1"[m
[31m-  integrity sha512-fAfrLDAcbfoQgH6qwG1EYm7a1TSwAO4nfm6AMgU2a4xb1Qnmhg5qlSL3clxD74pZEab4o9t+n0bI5kBWBumKWQ==[m
[31m-  dependencies:[m
[31m-    html-react-parser "^0.14.0"[m
[31m-[m
[31m-"@kontent-ai/gatsby-source@9.0.1":[m
[31m-  version "9.0.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@kontent-ai/gatsby-source/-/gatsby-source-9.0.1.tgz#dbf0c1531366aece919ad53bdc4eaf7334c074b3"[m
[31m-  integrity sha512-WRjKBu2bu3Jz3z77ri5VY/6CJOWEX2S2/ptIrXMkMKHGUvOevE9mTLsLlkDUERWpI0fMPwxngcxSVOTYLsLaXA==[m
[31m-  dependencies:[m
[31m-    "@kontent-ai/webhook-helper" "^2.0.1"[m
[31m-    "@types/fs-extra" "^8.0.1"[m
[31m-    axios "^0.21.1"[m
[31m-    fs-extra "^8.1.0"[m
[31m-    lodash "^4.17.15"[m
[31m-    retry-axios "^2.4.0"[m
[31m-[m
[31m-"@kontent-ai/management-sdk@3.0.0":[m
[31m-  version "3.0.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@kontent-ai/management-sdk/-/management-sdk-3.0.0.tgz#7e92b80dc61cc1d9f0b82e2203a7f52852fd26ae"[m
[31m-  integrity sha512-58tWqexNliYRp7076e/BMdLUCdXtEbF3ZHgChYez5OS1LDJbCmo0DreSlfVVjGxYd4A+OhEuX5Jwlrvb4el1mg==[m
[31m-  dependencies:[m
[31m-    "@kontent-ai/core-sdk" "10.0.0"[m
[31m-    mime "3.0.0"[m
[31m-[m
[31m-"@kontent-ai/webhook-helper@^2.0.1":[m
[31m-  version "2.0.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@kontent-ai/webhook-helper/-/webhook-helper-2.0.1.tgz#e0422ae91f83f93d724c1f12836f11da77f4e61c"[m
[31m-  integrity sha512-HsLqWN78CMbqE7Fi1n/pazAEEYmD4rqfTY1VP1F9o6UG+v/ytqM2yIaCzgsasOg0xOrKcwmu5Md+TNWfzqnp7Q==[m
[31m-[m
[31m-"@kwsites/file-exists@^1.1.1":[m
[31m-  version "1.1.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@kwsites/file-exists/-/file-exists-1.1.1.tgz#ad1efcac13e1987d8dbaf235ef3be5b0d96faa99"[m
[31m-  integrity sha512-m9/5YGR18lIwxSFDwfE3oA7bWuq9kdau6ugN4H2rJeyhFQZcG9AgSHkQtSD15a8WvTgfz9aikZMrKPHvbpqFiw==[m
[31m-  dependencies:[m
[31m-    debug "^4.1.1"[m
[31m-[m
[31m-"@kwsites/promise-deferred@^1.1.1":[m
[31m-  version "1.1.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@kwsites/promise-deferred/-/promise-deferred-1.1.1.tgz#8ace5259254426ccef57f3175bc64ed7095ed919"[m
[31m-  integrity sha512-GaHYm+c0O9MjZRu0ongGBRbinu8gVAMd2UZjji6jVmqKtZluZnptXGWhz1E8j8D2HJ3f/yMxKAUC0b+57wncIw==[m
[31m-[m
[31m-"@leichtgewicht/ip-codec@^2.0.1":[m
[31m-  version "2.0.4"[m
[31m-  resolved "https://registry.yarnpkg.com/@leichtgewicht/ip-codec/-/ip-codec-2.0.4.tgz#b2ac626d6cb9c8718ab459166d4bb405b8ffa78b"[m
[31m-  integrity sha512-Hcv+nVC0kZnQ3tD9GVu5xSMR4VVYOteQIr/hwFPVEvPdlXqgGEuRjiheChHgdM+JyqdgNcmzZOX/tnl0JOiI7A==[m
[31m-[m
 "@lezer/common@^0.15.0", "@lezer/common@^0.15.7":[m
   version "0.15.12"[m
   resolved "https://registry.yarnpkg.com/@lezer/common/-/common-0.15.12.tgz#2f21aec551dd5fd7d24eb069f90f54d5bc6ee5e9"[m
[36m@@ -1634,11 +1502,6 @@[m
     "@nodelib/fs.scandir" "2.1.5"[m
     fastq "^1.6.0"[m
 [m
[31m-"@opentelemetry/semantic-conventions@0.26.0":[m
[31m-  version "0.26.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@opentelemetry/semantic-conventions/-/semantic-conventions-0.26.0.tgz#df94120f3a91001a55ed939d2d2a3f8c9148f27b"[m
[31m-  integrity sha512-iO26zEr7GCAG9/yernhSj/LcB4EudVcN8fiI/8B4lVnoqLZQ/qHaOVdyemdeXZ8IkIvoCifoJYPqIARJpqg42w==[m
[31m-[m
 "@parcel/bundler-default@2.6.2":[m
   version "2.6.2"[m
   resolved "https://registry.yarnpkg.com/@parcel/bundler-default/-/bundler-default-2.6.2.tgz#bfa1be22af985ba2d6dbf1890a36ad4553f819d4"[m
[36m@@ -1970,113 +1833,6 @@[m
     "@pnpm/network.ca-file" "^1.0.1"[m
     config-chain "^1.1.11"[m
 [m
[31m-"@rematch/core@^1.4.0":[m
[31m-  version "1.4.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@rematch/core/-/core-1.4.0.tgz#686ce814e1cf125029c5e9fba23ef3ab7c3eb2a7"[m
[31m-  integrity sha512-1zy9cTYxbvDHP0PwIL1QqkwagCEnqA0uWMmPf8v2BYvLi2OsxIfX1xiV+vCP3sdJAjjZ0b9+IbSmj0DL2MEgLQ==[m
[31m-  dependencies:[m
[31m-    redux "^4.0.5"[m
[31m-[m
[31m-"@rematch/immer@^1.2.0":[m
[31m-  version "1.2.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@rematch/immer/-/immer-1.2.0.tgz#cf069e20ead97be8dfb26e71b61f025e024e936d"[m
[31m-  integrity sha512-nFfNwvlAcWqE8A6e+RImlTLFZcyUkCx593uVZ8nSGfbRkxDgDYM0/rSBxx432yLBExmMupeRrsYUgRVc+jmw4A==[m
[31m-  dependencies:[m
[31m-    immer "^4.0.0"[m
[31m-[m
[31m-"@rexxars/eventsource-polyfill@^1.0.0":[m
[31m-  version "1.0.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@rexxars/eventsource-polyfill/-/eventsource-polyfill-1.0.0.tgz#ab46f2f44da23aedd6f51f13d92a194a5367525b"[m
[31m-  integrity sha512-YnrybIoM9WFqmeK1D8p/gutqjJnmXCVFWAU3ucka9M7Dzpen3f2Dy4KsC6k1wDHrCtHQuUHHwZovh3i5UPDaZw==[m
[31m-[m
[31m-"@samverschueren/stream-to-observable@^0.3.0":[m
[31m-  version "0.3.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@samverschueren/stream-to-observable/-/stream-to-observable-0.3.1.tgz#a21117b19ee9be70c379ec1877537ef2e1c63301"[m
[31m-  integrity sha512-c/qwwcHyafOQuVQJj0IlBjf5yYgBI7YPJ77k4fOJYesb41jio65eaJODRUmfYKhTOFBrIZ66kgvGPlNbjuoRdQ==[m
[31m-  dependencies:[m
[31m-    any-observable "^0.3.0"[m
[31m-[m
[31m-"@sanity/block-content-to-html@^2.0.0":[m
[31m-  version "2.0.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/block-content-to-html/-/block-content-to-html-2.0.0.tgz#ddb774bcdcd8735a047c3ffffd80eff3649586e4"[m
[31m-  integrity sha512-QvwB/P7hd6emwvHBNDzR5vgTAEN+gflxlc/FTMmEBI73ns5IyebkaZzzqOGwcvem58HA9bxSKrt6w+kBVJ0E0w==[m
[31m-  dependencies:[m
[31m-    "@sanity/block-content-to-hyperscript" "^3.0.0"[m
[31m-[m
[31m-"@sanity/block-content-to-hyperscript@^3.0.0":[m
[31m-  version "3.0.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/block-content-to-hyperscript/-/block-content-to-hyperscript-3.0.0.tgz#a8437b608daac9b7cc4124c490d345fa84d4a267"[m
[31m-  integrity sha512-uoXWLdFY5LqO8A9sFJqnZWWDCBC+0r3Egeh0bwKQ2EK2Vil5L40iJGNXMZhDB8BnvH+6B4155SU8Q3vY59T6pA==[m
[31m-  dependencies:[m
[31m-    "@sanity/generate-help-url" "^0.140.0"[m
[31m-    "@sanity/image-url" "^0.140.15"[m
[31m-    hyperscript "^2.0.2"[m
[31m-    object-assign "^4.1.1"[m
[31m-[m
[31m-"@sanity/client@^2.23.2":[m
[31m-  version "2.23.2"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/client/-/client-2.23.2.tgz#4d5490c8c401ae81941103ba79938f4cde83d4df"[m
[31m-  integrity sha512-t0IbBYTLAWs5U3bi0pCcIcaQay6IakS+EVSoX6/zcGoEEgxj1KdLWx7ozXMPj9O/IGztRRifyNEWLkclazmqyQ==[m
[31m-  dependencies:[m
[31m-    "@sanity/eventsource" "2.23.0"[m
[31m-    "@sanity/generate-help-url" "2.18.0"[m
[31m-    "@sanity/observable" "2.0.9"[m
[31m-    deep-assign "^2.0.0"[m
[31m-    get-it "^5.2.1"[m
[31m-    make-error "^1.3.0"[m
[31m-    object-assign "^4.1.1"[m
[31m-[m
[31m-"@sanity/eventsource@2.23.0":[m
[31m-  version "2.23.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/eventsource/-/eventsource-2.23.0.tgz#5c8b5dcc7aa440588c96f3e86ac97b5fe76360da"[m
[31m-  integrity sha512-MpQoV8FqnwnfBPQ29qcI1WA6MPZI1Z8rACFky5yU/8hol/Vv9g38PJbvHsGXsDkDartRXN5Wx5OjFk2imG4QPQ==[m
[31m-  dependencies:[m
[31m-    "@rexxars/eventsource-polyfill" "^1.0.0"[m
[31m-    eventsource "^1.0.6"[m
[31m-[m
[31m-"@sanity/generate-help-url@2.18.0":[m
[31m-  version "2.18.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/generate-help-url/-/generate-help-url-2.18.0.tgz#9130301579ff38b6bcc2ea0ce6105a7979272a66"[m
[31m-  integrity sha512-If8Qkw32LWPes16UzqwUsTLgfxF5d4ACdUvCLMl6grJc/5G8LKPAGCQUuA/d1F4W16yCJVV7Zv31HDRDXJSJkg==[m
[31m-[m
[31m-"@sanity/generate-help-url@^0.140.0":[m
[31m-  version "0.140.0"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/generate-help-url/-/generate-help-url-0.140.0.tgz#f60ab75be5fdc346b9f0d1c2a0858aa3c2870109"[m
[31m-  integrity sha512-H/G/WA9S22TXcXST52CIiTsHx3S2hH0gvK7LnI5w76vfKS0obnDPh8jrPg4xeNRYGPuV9MHYRlyERGpRGoo4Qw==[m
[31m-[m
[31m-"@sanity/image-url@^0.140.15":[m
[31m-  version "0.140.22"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/image-url/-/image-url-0.140.22.tgz#7a65f56bb751f7b1c5dfacfadd34ee10fc4f0fde"[m
[31m-  integrity sha512-CAmQZnj+KM7FSEYiWlIGDit072syicYuAw0w7R2ctMzHiZ4p9mE/g6dBnYqrqFUrw2J+GpJgPt+RVspKP8vdqA==[m
[31m-[m
[31m-"@sanity/image-url@^1.0.1":[m
[31m-  version "1.0.1"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/image-url/-/image-url-1.0.1.tgz#960d649b2f4396da0adb31cf94503c929495cea0"[m
[31m-  integrity sha512-AdKQ3zMk7WdoNwoJPrAvQhW+kUtBldBX0nHtnGy+rwmgsCQ0rAXasrgH43Fhmsp/yB6piiq+F2d5qEuBFsdQVg==[m
[31m-[m
[31m-"@sanity/mutator@^2.33.2":[m
[31m-  version "2.33.2"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/mutator/-/mutator-2.33.2.tgz#29174d73f91ca84d3a2320856eac3e7304fb755b"[m
[31m-  integrity sha512-gyNndXHVa/ByLz3D1iSqYzrG/GjejXDG8/m83qoo7RzAibjWvFl0ezO1Jw7W1esq+WqFlXg4brIZrt/tUBxm2A==[m
[31m-  dependencies:[m
[31m-    "@types/diff-match-patch" "^1.0.32"[m
[31m-    debug "^3.2.7"[m
[31m-    diff-match-patch "^1.0.4"[m
[31m-    lodash "^4.17.15"[m
[31m-[m
[31m-"@sanity/observable@2.0.9":[m
[31m-  version "2.0.9"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/observable/-/observable-2.0.9.tgz#587d6847b8814a32be1d6c1f2d135df521d09329"[m
[31m-  integrity sha512-IUpzsEbhOhofTBUu2tiQ4Ymbkmhr6oe4UC4Ds1khZ9Td4t4mzzPGmGQIr5SBEDawz0UD7ZgZAb4LeEzV3hUrtA==[m
[31m-  dependencies:[m
[31m-    object-assign "^4.1.1"[m
[31m-    rxjs "^6.5.3"[m
[31m-[m
[31m-"@sanity/timed-out@^4.0.2":[m
[31m-  version "4.0.2"[m
[31m-  resolved "https://registry.yarnpkg.com/@sanity/timed-out/-/timed-out-4.0.2.tgz#c9f61f9a1609baa1