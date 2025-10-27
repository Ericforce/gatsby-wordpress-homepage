const { getGatsbyImageResolver } = require("gatsby-plugin-image/graphql-utils")

const META_NODE_FIELDS = new Set([
  "parent",
  "children",
  "internal",
  "documentId",
  "documentID",
  "strapi_id",
  "strapiId",
  "strapi_document_id_or_regular_id",
  "createdAt",
  "updatedAt",
  "publishedAt",
  "created_at",
  "updated_at",
  "published_at",
  "locale",
  "localizations",
])

const REPEATABLE_EXCLUDE_KEYS = new Set([
  "id",
  "blocktype",
  "blockType",
  "strapiComponent",
  "strapi_component",
  "__component",
  "__typename",
  "heading",
  "kicker",
  "subhead",
  "text",
  "description",
  "title",
  "image",
  "icon",
  "links",
  "link",
  "cta",
  "cta1",
  "cta2",
  "ctaPrimary",
  "ctaSecondary",
  "primaryLink",
  "secondaryLink",
  "buttons",
  "logo",
  "logos",
  "items",
  "content",
  "summary",
  "slug",
])

const BLOCK_TYPE_ALIASES = new Map([
  ["hero", "HomepageHero"],
  ["homepagehero", "HomepageHero"],
  ["homepage-hero", "HomepageHero"],
  ["home-hero", "HomepageHero"],
  ["feature-list", "HomepageFeatureList"],
  ["featurelist", "HomepageFeatureList"],
  ["features", "HomepageFeatureList"],
  ["product-list", "HomepageProductList"],
  ["productlist", "HomepageProductList"],
  ["products", "HomepageProductList"],
  ["benefit-list", "HomepageBenefitList"],
  ["benefitlist", "HomepageBenefitList"],
  ["benefits", "HomepageBenefitList"],
  ["logo-list", "HomepageLogoList"],
  ["logolist", "HomepageLogoList"],
  ["logos", "HomepageLogoList"],
  ["testimonial-list", "HomepageTestimonialList"],
  ["testimoniallist", "HomepageTestimonialList"],
  ["testimonials", "HomepageTestimonialList"],
  ["stat-list", "HomepageStatList"],
  ["statlist", "HomepageStatList"],
  ["stats", "HomepageStatList"],
  ["cta", "HomepageCta"],
  ["calltoaction", "HomepageCta"],
  ["call-to-action", "HomepageCta"],
  ["call_to_action", "HomepageCta"],
  ["about-hero", "AboutHero"],
  ["abouthero", "AboutHero"],
  ["about-hero-section", "AboutHero"],
  ["about-stat-list", "AboutStatList"],
  ["aboutstatlist", "AboutStatList"],
  ["about-stats", "AboutStatList"],
  ["about-leadership", "AboutLeadership"],
  ["aboutleadership", "AboutLeadership"],
  ["about-logo-list", "AboutLogoList"],
  ["aboutlogolist", "AboutLogoList"],
])

const STRAPI_BASE_URL = getStrapiBaseUrl()

function getStrapiBaseUrl() {
  if (process.env.STRAPI_API_URL) {
    return process.env.STRAPI_API_URL
  }

  if (process.env.NODE_ENV !== "development") {
    return ""
  }

  return "http://127.0.0.1:1337"
}

function withStrapiBaseUrl(url) {
  if (!url || typeof url !== "string") {
    return url
  }

  if (/^https?:\/\//i.test(url)) {
    return url
  }

  if (!STRAPI_BASE_URL) {
    return url
  }

  return `${STRAPI_BASE_URL.replace(/\/$/, "")}/${url.replace(/^\//, "")}`
}

function toCamelCase(value) {
  if (typeof value !== "string") {
    return value
  }

  return value
    .replace(/[_-]+(\w)/g, (_, char) => (char ? char.toUpperCase() : ""))
    .replace(/^[A-Z]/, (match) => match.toLowerCase())
}

function normalizeKeysDeep(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => normalizeKeysDeep(item))
      .filter((item) => item !== undefined)
  }

  if (value && typeof value === "object") {
    const result = {}

    for (const [key, val] of Object.entries(value)) {
      if (val === undefined) continue
      const normalizedKey =
        key === "id" || key.startsWith("__") ? key : toCamelCase(key)
      result[normalizedKey] = normalizeKeysDeep(val)
    }

    return result
  }

  return value
}

function stripMeta(value) {
  if (!value || typeof value !== "object") {
    return value
  }

  const result = { ...value }

  delete result.__typename
  delete result.__component
  delete result.strapiComponent
  delete result.strapi_component
  delete result.documentId
  delete result.documentID
  delete result.locale
  delete result.localizations
  delete result.createdAt
  delete result.updatedAt
  delete result.publishedAt
  delete result.created_at
  delete result.updated_at
  delete result.published_at

  return result
}

function normalizeStrapiEntity(node, getNode, visited = new Set()) {
  if (!node) return null

  if (visited.has(node.id)) {
    return { id: node.id }
  }

  visited.add(node.id)

  const base = {}

  for (const [key, value] of Object.entries(node)) {
    if (META_NODE_FIELDS.has(key)) continue
    if (key.endsWith("___NODE")) continue
    base[key] = value
  }

  for (const [key, value] of Object.entries(node)) {
    if (!key.endsWith("___NODE")) continue
    const fieldName = key.slice(0, -7)

    if (Array.isArray(value)) {
      base[fieldName] = value
        .map((id) => normalizeStrapiEntity(getNode(id), getNode, visited))
        .filter(Boolean)
    } else {
      base[fieldName] = normalizeStrapiEntity(getNode(value), getNode, visited)
    }
  }

  if (node.internal?.type === "STRAPI__MEDIA") {
    base.alt = node.alternativeText || node.caption || node.name || null
    base.mime = node.mime
    base.ext = node.ext
    base.size = node.size
    base.url = node.url
    base.previewUrl = node.previewUrl
    base.provider = node.provider
    base.width = node.width
    base.height = node.height

    if (node.formats) {
      base.formats = node.formats
    }

    if (node.localFile___NODE) {
      base.localFile = { id: node.localFile___NODE }
    }
  }

  base.id = node.id

  return normalizeKeysDeep(base)
}

function getImageId(value) {
  if (!value) return undefined

  if (typeof value === "string") {
    return value
  }

  if (Array.isArray(value)) {
    const results = value.map((item) => getImageId(item)).filter(Boolean)
    return results.length ? results : undefined
  }

  if (typeof value === "object") {
    if (value.id) return value.id
    if (value.image) return getImageId(value.image)
    if (value.data) return getImageId(value.data)
  }

  return undefined
}

function asFirstImageId(value) {
  const id = getImageId(value)

  if (Array.isArray(id)) {
    return id.length ? id[0] : undefined
  }

  return id
}

function collectImageIds(...values) {
  const results = []

  const visit = (input) => {
    if (!input) return

    if (Array.isArray(input)) {
      input.forEach(visit)
      return
    }

    const id = getImageId(input)

    if (Array.isArray(id)) {
      id.forEach(visit)
      return
    }

    if (id) {
      results.push(id)
    }
  }

  values.forEach(visit)

  return Array.from(new Set(results))
}

function getRepeatableItems(source, preferredKeys = []) {
  if (!source) return []

  for (const key of preferredKeys) {
    const value = source[key]
    if (Array.isArray(value) && value.length) {
      return value.filter(Boolean)
    }
  }

  if (Array.isArray(source)) {
    return source.filter(Boolean)
  }

  return Object.entries(source)
    .filter(
      ([key, value]) =>
        !REPEATABLE_EXCLUDE_KEYS.has(key) &&
        value &&
        typeof value === "object"
    )
    .map(([, value]) => value)
    .filter(Boolean)
}

function componentNameToBlocktype(componentName) {
  if (!componentName || typeof componentName !== "string") return null

  const normalized = componentName.toLowerCase()
  const parts = normalized.split(".")
  const candidates = new Set([normalized, parts[parts.length - 1]])

  for (const candidate of [...candidates]) {
    if (!candidate) continue

    const hyphenated = candidate.replace(/_/g, "-")
    const collapsed = hyphenated.replace(/-/g, "")

    candidates.add(hyphenated)
    candidates.add(collapsed)
  }

  for (const candidate of candidates) {
    if (!candidate) continue

    if (BLOCK_TYPE_ALIASES.has(candidate)) {
      return BLOCK_TYPE_ALIASES.get(candidate)
    }
  }

  return null
}

function extractPageHtml(page) {
  if (!page) return ""

  if (typeof page.html === "string") return page.html
  if (typeof page.body === "string") return page.body
  if (page.body?.html) return page.body.html
  if (page.body?.data?.childMarkdownRemark?.html)
    return page.body.data.childMarkdownRemark.html
  if (page.body?.data?.childRichText?.html)
    return page.body.data.childRichText.html
  if (page.body?.data && typeof page.body.data === "string") {
    return page.body.data
  }

  if (typeof page.content === "string") return page.content
  if (page.content?.html) return page.content.html
  if (page.content?.data?.childMarkdownRemark?.html)
    return page.content.data.childMarkdownRemark.html

  if (Array.isArray(page.content)) {
    return page.content
      .map((section) => {
        if (typeof section === "string") return section
        if (typeof section?.body === "string") return section.body
        if (section?.body?.html) return section.body.html
        return ""
      })
      .filter(Boolean)
      .join("\n")
  }

  return ""
}

function getHomepageBlockEntries(homepage) {
  if (!homepage) return []

  const dynamicSource = [homepage.content, homepage.blocks, homepage.sections].find(
    (value) => Array.isArray(value) && value.length
  )

  if (Array.isArray(dynamicSource)) {
    return dynamicSource
      .map((block) => {
        const rawType =
          block.blocktype ||
          block.blockType ||
          componentNameToBlocktype(
            block.strapiComponent || block.strapi_component || block.__component || block.component
          )

        if (!rawType) {
          return null
        }

        return {
          type: rawType,
          data: stripMeta(block),
        }
      })
      .filter(Boolean)
  }

  const fallback = [
    ["HomepageHero", homepage.hero],
    ["HomepageLogoList", homepage.logoList],
    ["HomepageProductList", homepage.productList],
    ["HomepageFeatureList", homepage.featureList],
    ["HomepageBenefitList", homepage.benefitList],
    ["HomepageStatList", homepage.statList],
    ["HomepageTestimonialList", homepage.testimonialList],
    ["HomepageCta", homepage.cta],
  ]

  return fallback
    .filter(([, value]) => Boolean(value))
    .map(([type, value]) => ({ type, data: stripMeta(value) }))
}

exports.createSchemaCustomization = ({ actions }) => {
  const { createFieldExtension, createTypes } = actions

  createFieldExtension({
    name: "remoteImagePassthroughResolver",
    extend() {
      const { args } = getGatsbyImageResolver()
      return {
        args,
        async resolve(source, inputArgs, context, info) {
          const imageType = info.schema.getType("ImageSharp")
          const localFileId = source.localFile?.id || source.localFile

          if (!localFileId) return null

          const file = context.nodeModel.getNodeById({
            id: localFileId,
          })

          if (!file) return null

          const childId = Array.isArray(file.children) ? file.children[0] : null
          if (!childId) return null

          const image = context.nodeModel.getNodeById({
            id: childId,
          })

          if (!image) return null

          const resolver = imageType.getFields().gatsbyImageData.resolve
          if (!resolver) return null

          return await resolver(image, inputArgs, context, info)
        },
      }
    },
  })

  createFieldExtension({
    name: "recursiveImage",
    extend() {
      return {
        resolve(source) {
          return source
        },
      }
    },
  })

  createFieldExtension({
    name: "strapiAssetUrl",
    extend() {
      return {
        resolve(source) {
          if (!source) return source

          if (typeof source === "string") {
            return withStrapiBaseUrl(source)
          }

          return withStrapiBaseUrl(source.url || source.src)
        },
      }
    },
  })

  createTypes(/* GraphQL */ `
    interface HomepageImage implements Node {
      id: ID!
      alt: String
      gatsbyImageData: GatsbyImageData @remoteImagePassthroughResolver
      image: HomepageImage
      localFile: File
      url: String
    }

    interface HomepageBlock implements Node {
      id: ID!
      blocktype: String
    }

    type HomepageLink implements Node {
      id: ID!
      href: String
      text: String
      ariaLabel: String
      target: String
    }

    type HomepageHero implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      heading: String!
      kicker: String
      subhead: String
      image: HomepageImage @link
      text: String
      links: [HomepageLink] @link
    }

    type HomepageCta implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      kicker: String
      heading: String
      text: String
      links: [HomepageLink] @link
      image: HomepageImage @link
    }

    type HomepageFeature implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      heading: String
      kicker: String
      text: String
      image: HomepageImage @link
      links: [HomepageLink] @link
    }

    type HomepageTestimonial implements Node {
      id: ID!
      quote: String
      source: String
      avatar: HomepageImage @link
    }

    type HomepageBenefit implements Node {
      id: ID!
      heading: String
      text: String
      image: HomepageImage @link
    }

    type HomepageLogo implements Node {
      id: ID!
      image: HomepageImage @link
      alt: String @proxy(from: "image.title")
    }

    type HomepageProduct implements Node {
      id: ID!
      heading: String
      text: String
      image: HomepageImage @link
      links: [HomepageLink] @link
    }

    type HomepageFeatureList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      kicker: String
      heading: String
      text: String
      content: [HomepageFeature] @link
    }

    type HomepageLogoList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      text: String
      logos: [HomepageImage] @link
    }

    type HomepageTestimonialList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      kicker: String
      heading: String
      content: [HomepageTestimonial] @link
    }

    type HomepageBenefitList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      heading: String
      text: String
      content: [HomepageBenefit] @link
    }

    type HomepageStat implements Node {
      id: ID!
      value: String
      label: String
      heading: String
    }

    type HomepageStatList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      kicker: String
      heading: String
      text: String
      image: HomepageImage @link
      icon: HomepageImage @link
      content: [HomepageStat] @link
      links: [HomepageLink] @link
    }

    type HomepageProductList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      kicker: String
      heading: String
      text: String
      content: [HomepageProduct] @link
    }

    type AboutHero implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      heading: String
      text: String
      image: HomepageImage @link
    }

    type AboutStat implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      value: String
      label: String
    }

    type AboutStatList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      content: [AboutStat] @link
    }

    type AboutProfile implements Node {
      id: ID!
      image: HomepageImage @link
      name: String
      jobTitle: String
    }

    type AboutLeadership implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      kicker: String
      heading: String
      subhead: String
      content: [AboutProfile] @link
    }

    type AboutLogoList implements Node & HomepageBlock {
      id: ID!
      blocktype: String
      heading: String
      links: [HomepageLink] @link
      logos: [HomepageImage] @link
    }

    type Homepage implements Node {
      id: ID!
      title: String
      description: String
      image: HomepageImage @link
      content: [HomepageBlock] @link
    }

    type AboutPage implements Node {
      id: ID!
      title: String
      description: String
      image: HomepageImage @link
      content: [HomepageBlock] @link
    }

    type Page implements Node {
      id: ID!
      slug: String!
      title: String
      description: String
      image: HomepageImage @link
      html: String
    }

    type STRAPI__MEDIA implements Node & RemoteFile & HomepageImage {
      id: ID!
      alt: String @proxy(from: "alternativeText")
      alternativeText: String
      caption: String
      gatsbyImageData: GatsbyImageData @remoteImagePassthroughResolver
      image: HomepageImage @recursiveImage
      localFile: File @link
      url: String @strapiAssetUrl
      mime: String
      ext: String
    }
  `)
}

exports.onCreateNode = (context) => {
  const {
    node,
    actions,
    getNode,
    createNodeId,
    createContentDigest,
    reporter,
  } = context

  if (!node?.internal?.type) return

  if (node.internal.type === "STRAPI_HOMEPAGE") {
    processHomepageStrapi(node, {
      actions,
      getNode,
      createNodeId,
      createContentDigest,
      reporter,
    })
    return
  }

  if (node.internal.type === "STRAPI_PAGE") {
    processGenericPage(node, {
      actions,
      getNode,
      createNodeId,
      createContentDigest,
      reporter,
    })
    return
  }

  if (node.internal.type === "STRAPI_ABOUT") {
    processGenericPage(node, {
      actions,
      getNode,
      createNodeId,
      createContentDigest,
      reporter,
    })
  }
}

function processHomepageStrapi(node, context) {
  const { actions, getNode, createNodeId, createContentDigest, reporter } = context
  const homepage = normalizeStrapiEntity(node, getNode)

  if (!homepage) {
    reporter?.warn?.("Strapi homepage content was not found")
    return
  }

  const blockEntries = getHomepageBlockEntries(homepage)

  const itemCounters = new Map()
  let linkSequence = 0

  const createLinkNode = (link) => {
    if (!link) return null

    let linkData = {}

    if (typeof link === "string") {
      linkData = {
        href: link,
        text: link,
      }
    } else {
      const stripped = stripMeta(link)
      linkData = {
        href:
          stripped.href ||
          stripped.url ||
          stripped.uri ||
          stripped.link ||
          null,
        text:
          stripped.text ||
          stripped.label ||
          stripped.title ||
          stripped.name ||
          stripped.cta ||
          stripped.href ||
          stripped.url ||
          null,
      }

      if (stripped.ariaLabel) {
        linkData.ariaLabel = stripped.ariaLabel
      }

      if (stripped.target) {
        linkData.target = stripped.target
      }
    }

    if (!linkData.href && !linkData.text) return null

    const id = createNodeId(
      `${node.id} >>> HomepageLink ${linkSequence++}`
    )

    actions.createNode({
      id,
      ...linkData,
      internal: {
        type: "HomepageLink",
        contentDigest: createContentDigest(linkData),
      },
    })

    return id
  }

  const collectLinkIds = (...values) => {
    const results = []
    const seen = new Set()

    const visit = (input) => {
      if (!input) return

      if (Array.isArray(input)) {
        input.forEach(visit)
        return
      }

      if (typeof input === "string") {
        const id = createLinkNode(input)
        if (id && !seen.has(id)) {
          seen.add(id)
          results.push(id)
        }
        return
      }

      if (typeof input === "object") {
        const id = createLinkNode(input)
        if (id && !seen.has(id)) {
          seen.add(id)
          results.push(id)
        }
      }
    }

    values.forEach(visit)
    return results
  }

  const createItemNode = (type, defaults = {}) => (rawItem) => {
    if (!rawItem) return null

    const itemData = {
      ...defaults,
      ...stripMeta(rawItem),
    }

    itemData.image = asFirstImageId(itemData.image)
    itemData.avatar = asFirstImageId(itemData.avatar)

    const linkIds = collectLinkIds(
      itemData.links,
      itemData.link,
      itemData.cta,
      itemData.buttons
    )

    if (linkIds.length) {
      itemData.links = linkIds
    } else {
      delete itemData.links
    }

    delete itemData.link
    delete itemData.cta
    delete itemData.buttons

    const count = itemCounters.get(type) || 0
    itemCounters.set(type, count + 1)

    const id = createNodeId(`${node.id} >>> ${type} ${count}`)

    const nodeData = {
      ...itemData,
      id,
    }

    actions.createNode({
      ...nodeData,
      internal: {
        type,
        contentDigest: createContentDigest(nodeData),
      },
    })

    return id
  }

  const createBlockNode = (type, rawData, index) => {
    if (!type || !rawData) return null

    const blockData = {
      ...stripMeta(rawData),
    }

    const blockId = createNodeId(`${node.id} >>> ${type} ${index}`)

    switch (type) {
      case "HomepageHero": {
        blockData.image = asFirstImageId(blockData.image)
        const heroLinks = collectLinkIds(
          blockData.links,
          blockData.link,
          blockData.ctas,
          blockData.cta,
          blockData.cta1,
          blockData.cta2,
          blockData.primaryLink,
          blockData.secondaryLink,
          blockData.buttons
        )
        if (heroLinks.length) {
          blockData.links = heroLinks
        } else {
          delete blockData.links
        }
        delete blockData.link
        delete blockData.cta
        delete blockData.ctas
        delete blockData.cta1
        delete blockData.cta2
        delete blockData.primaryLink
        delete blockData.secondaryLink
        delete blockData.buttons
        break
      }

      case "HomepageFeatureList": {
        const features = getRepeatableItems(blockData, [
          "content",
          "features",
          "items",
        ])

        blockData.content = features
          .map((item) =>
            createItemNode("HomepageFeature", { blocktype: "Feature" })(item)
          )
          .filter(Boolean)

        delete blockData.features
        delete blockData.items
        break
      }

      case "HomepageProductList": {
        const products = getRepeatableItems(blockData, [
          "content",
          "products",
          "items",
        ])

        blockData.content = products
          .map((item) => createItemNode("HomepageProduct")(item))
          .filter(Boolean)

        delete blockData.products
        delete blockData.items
        break
      }

      case "HomepageBenefitList": {
        const benefits = getRepeatableItems(blockData, [
          "content",
          "benefits",
          "items",
        ])

        blockData.content = benefits
          .map((item) => createItemNode("HomepageBenefit")(item))
          .filter(Boolean)

        delete blockData.benefits
        delete blockData.items
        break
      }

      case "HomepageTestimonialList": {
        const testimonials = getRepeatableItems(blockData, [
          "content",
          "testimonials",
          "items",
        ])

        blockData.content = testimonials
          .map((item) => createItemNode("HomepageTestimonial")(item))
          .filter(Boolean)

        delete blockData.testimonials
        delete blockData.items
        break
      }

      case "HomepageStatList": {
        const stats = getRepeatableItems(blockData, [
          "content",
          "stats",
          "items",
        ])

        blockData.content = stats
          .map((item) => createItemNode("HomepageStat")(item))
          .filter(Boolean)

        blockData.image = asFirstImageId(blockData.image)
        blockData.icon = asFirstImageId(blockData.icon)

        const statLinks = collectLinkIds(blockData.links, blockData.link)
        if (statLinks.length) {
          blockData.links = statLinks
        } else {
          delete blockData.links
        }

        delete blockData.link
        delete blockData.stats
        delete blockData.items
        break
      }

      case "HomepageLogoList": {
        blockData.logos = collectImageIds(
          blockData.logos,
          blockData.logo,
          blockData.items
        )
        delete blockData.logo
        delete blockData.items
        break
      }

      case "HomepageCta": {
        blockData.image = asFirstImageId(blockData.image)
        const ctaLinks = collectLinkIds(
          blockData.links,
          blockData.link,
          blockData.link1,
          blockData.link2,
          blockData.buttons
        )
        if (ctaLinks.length) {
          blockData.links = ctaLinks
        } else {
          delete blockData.links
        }
        delete blockData.link
        delete blockData.link1
        delete blockData.link2
        delete blockData.buttons
        break
      }

      default: {
        blockData.image = asFirstImageId(blockData.image)
        const defaultLinks = collectLinkIds(blockData.links, blockData.link)
        if (defaultLinks.length) {
          blockData.links = defaultLinks
        } else {
          delete blockData.links
        }
        delete blockData.link
        break
      }
    }

    const nodeData = {
      ...blockData,
      id: blockId,
      blocktype: type,
    }

    actions.createNode({
      ...nodeData,
      internal: {
        type,
        contentDigest: createContentDigest(nodeData),
      },
    })

    return blockId
  }

  const blockIds = blockEntries
    .map((entry, index) => {
      const id = createBlockNode(entry.type, entry.data, index)
      if (!id && reporter && entry.type) {
        reporter.warn(
          `Skipped Strapi homepage block for type "${entry.type}" because it could not be processed.`
        )
      }
      return id
    })
    .filter(Boolean)

  const homepageNode = {
    id: createNodeId(`${node.id} >>> Homepage`),
    parent: node.id,
    title: homepage.title || node.title || "Homepage",
    description: homepage.description || "",
    image:
      asFirstImageId(homepage.image) ||
      asFirstImageId(homepage.hero && homepage.hero.image) ||
      null,
    content: blockIds,
  }

  actions.createNode({
    ...homepageNode,
    internal: {
      type: "Homepage",
      contentDigest: createContentDigest(homepageNode),
    },
  })
}

function processGenericPage(node, context) {
  const { actions, getNode, createNodeId, createContentDigest, reporter } = context
  const page = normalizeStrapiEntity(node, getNode)

  if (!page) {
    reporter?.warn?.(`Strapi page content missing for node ${node.id}`)
    return
  }

  const slug =
    page.slug ||
    page.handle ||
    page.uid ||
    page.identifier ||
    node.slug ||
    node.id

  const pageNode = {
    id: createNodeId(`${node.id} >>> Page ${slug}`),
    parent: node.id,
    slug,
    title: page.title || node.title || slug,
    description:
      page.description ||
      (page.seo && page.seo.description) ||
      page.summary ||
      "",
    image:
      asFirstImageId(page.image) ||
      asFirstImageId(page.featuredImage) ||
      asFirstImageId(page.seo?.image) ||
      null,
    html: extractPageHtml(page),
  }

  actions.createNode({
    ...pageNode,
    internal: {
      type: "Page",
      contentDigest: createContentDigest(pageNode),
    },
  })
}

exports.createPages = ({ actions }) => {
  const { createSlice } = actions
  createSlice({
    id: "header",
    component: require.resolve("./src/components/header.js"),
  })
  createSlice({
    id: "footer",
    component: require.resolve("./src/components/footer.js"),
  })
}
