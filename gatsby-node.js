const { getGatsbyImageResolver } = require("gatsby-plugin-image/graphql-utils")

exports.createSchemaCustomization = async ({ actions }) => {
  actions.createFieldExtension({
    name: "wpImagePassthroughResolver",
    extend(options) {
      const { args } = getGatsbyImageResolver()
      return {
        args,
        async resolve(source, args, context, info) {
          const imageType = info.schema.getType("ImageSharp")
          const file = context.nodeModel.getNodeById({
            id: source.localFile?.id,
          })
          if (!file) return null
          const image = context.nodeModel.getNodeById({
            id: file.children[0],
          })
          const resolver = imageType.getFields().gatsbyImageData.resolve
          if (!resolver) return null
          return await resolver(image, args, context, info)
        },
      }
    },
  })

  actions.createFieldExtension({
    name: "wpRecursiveImage",
    extend(options) {
      return {
        async resolve(source, args, context, info) {
          return source
        },
      }
    },
  })

  // interfaces
  actions.createTypes(/* GraphQL */ `
    interface HomepageImage implements Node {
      id: ID!
      alt: String
      gatsbyImageData: GatsbyImageData @wpImagePassthroughResolver
      image: HomepageImage
      localFile: File
      url: String
    }

    interface HomepageBlock implements Node {
      id: ID!
      blocktype: String
    }
  `)

  // blocks
  actions.createTypes(/* GraphQL */ `
    type HomepageLink implements Node {
      id: ID!
      href: String
      text: String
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
  `)

  // pages
  actions.createTypes(/* GraphQL */ `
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
  `)

  // WordPress types
  actions.createTypes(/* GraphQL */ `
    type WpMediaItem implements Node & RemoteFile & HomepageImage {
      id: ID!
      alt: String @proxy(from: "altText")
      altText: String
      gatsbyImageData: GatsbyImageData @wpImagePassthroughResolver
      image: HomepageImage @wpRecursiveImage
      localFile: File
      url: String @proxy(from: "mediaItemUrl")
      mediaItemUrl: String
    }
  `)
}

exports.onCreateNode = ({
  node,
  actions,
  getNode,
  createNodeId,
  createContentDigest,
  reporter,
}) => {
  if (!node.internal.type.includes("Wp")) return

  const createLinkNode =
    (parent) =>
    ({ url, title, ...rest }, i) => {
      const id = createNodeId(`${parent.id} >>> HomepageLink ${url} ${i}`)
      actions.createNode({
        id,
        internal: {
          type: "HomepageLink",
          contentDigest: createContentDigest({ url, title }),
        },
        href: url,
        text: title,
      })
      return id
    }

  const createItemNode = (parent, type) => (data, i) => {
    const id = createNodeId(`${parent.id} >>> ${type} ${i}`)
    if (data.image) {
      data.image = data.image?.id
    }
    if (data.avatar) {
      data.avatar = data.avatar?.id
    }
    if (Array.isArray(data.link)) {
      data.links = data.link.filter(Boolean).map(createLinkNode(parent))
    }
    actions.createNode({
      ...data,
      id,
      internal: {
        type,
        contentDigest: createContentDigest(data),
      },
    })
    return id
  }

  if (node.internal.type === "WpPage") {
    switch (node.slug) {
      case "homepage":
        // prettier-ignore
        const {
          description,
          hero,
          logoList,
          featureList,
          productList,
          benefitList,
          statList,
          testimonialList,
          cta,
        } = node.homepage

        const content = {
          features: [featureList.feature1, featureList.feature2]
            .filter(Boolean)
            .map((feature) => ({
              ...feature,
              blocktype: "Feature",
            }))
            .map(createItemNode(node, "HomepageFeature")),
          products: [
            productList.product1,
            productList.product2,
            productList.product3,
          ]
            .filter(Boolean)
            .map(createItemNode(node, "HomepageProduct")),
          benefits: [
            benefitList.benefit1,
            benefitList.benefit2,
            benefitList.benefit3,
          ]
            .filter(Boolean)
            .map(createItemNode(node, "HomepageBenefit")),
          stats: [statList.stat1, statList.stat2, statList.stat3]
            .filter(Boolean)
            .map(createItemNode(node, "HomepageStat")),
          testimonials: [
            testimonialList.testimonial1,
            testimonialList.testimonial2,
            testimonialList.testimonial3,
            testimonialList.testimonial4,
          ]
            .filter(Boolean)
            .map(createItemNode(node, "HomepageTestimonial")),
        }

        const blocks = {
          hero: {
            id: createNodeId(`${node.id} >>> HomepageHero`),
            ...hero,
            image: hero.image?.id,
            links: [hero.cta1, hero.cta2]
              .filter(Boolean)
              .map(createLinkNode(node.id)),
          },
          logoList: {
            id: createNodeId(`${node.id} >>> HomepageLogoList`),
            ...logoList,
            logos: logoList.logos?.filter(Boolean).map((logo) => logo.id) || [],
          },
          featureList: {
            id: createNodeId(`${node.id} >>> HomepageFeatureList`),
            ...featureList,
            content: content.features,
          },
          productList: {
            id: createNodeId(`${node.id} >>> HomepageProductList`),
            ...productList,
            content: content.products,
          },
          benefitList: {
            id: createNodeId(`${node.id} >>> HomepageBenefitList`),
            ...benefitList,
            content: content.benefits,
          },
          statList: {
            id: createNodeId(`${node.id} >>> HomepageStatList`),
            ...statList,
            image: statList.image?.id,
            icon: statList.icon?.id,
            links: [statList.link].filter(Boolean).map(createLinkNode(node.id)),
            content: content.stats,
          },
          testimonialList: {
            id: createNodeId(`${node.id} >>> HomepageTestimonialList`),
            ...testimonialList,
            content: content.testimonials,
          },
          cta: {
            id: createNodeId(`${node.id} >>> HompageCta`),
            ...cta,
            image: cta.image?.id,
            links: [cta.link1, cta.link2]
              .filter(Boolean)
              .map(createLinkNode(node.id)),
          },
        }

        actions.createNode({
          ...blocks.hero,
          blocktype: "HomepageHero",
          internal: {
            type: "HomepageHero",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.logoList,
          blocktype: "HomepageLogoList",
          internal: {
            type: "HomepageLogoList",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.featureList,
          blocktype: "HomepageFeatureList",
          internal: {
            type: "HomepageFeatureList",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.productList,
          blocktype: "HomepageProductList",
          internal: {
            type: "HomepageProductList",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.benefitList,
          blocktype: "HomepageBenefitList",
          internal: {
            type: "HomepageBenefitList",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.statList,
          blocktype: "HomepageStatList",
          internal: {
            type: "HomepageStatList",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.testimonialList,
          blocktype: "HomepageTestimonialList",
          internal: {
            type: "HomepageTestimonialList",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...blocks.cta,
          blocktype: "HomepageCta",
          internal: {
            type: "HomepageCta",
            contentDigest: node.internal.contentDigest,
          },
        })

        actions.createNode({
          ...node.homepage,
          id: createNodeId(`${node.id} >>> Homepage`),
          internal: {
            type: "Homepage",
            contentDigest: node.internal.contentDigest,
          },
          parent: node.id,
          title: node.title,
          description,
          image: node.featuredImage?.node?.id,
          content: [
            blocks.hero.id,
            blocks.logoList.id,
            blocks.productList.id,
            blocks.featureList.id,
            blocks.benefitList.id,
            blocks.statList.id,
            blocks.testimonialList.id,
            blocks.cta.id,
          ],
        })

        break
      default:
        actions.createNode({
          ...node.page,
          id: createNodeId(`${node.id} >>> Page ${node.slug}`),
          internal: {
            type: "Page",
            contentDigest: node.internal.contentDigest,
          },
          parent: node.id,
          slug: node.slug,
          title: node.title,
          description: node.page?.description,
          image: node.featuredImage?.node?.id,
          html: node.content,
        })
        break
    }
  }
}

const normalizeStrapiMedia = (media) => {
  if (!media) return null
  if (Array.isArray(media)) {
    return normalizeStrapiMedia(media[0])
  }
  if (media && media.data) {
    return normalizeStrapiMedia(media.data)
  }
  return media || null
}

const normalizeStrapiImage = (image) => {
  const media = normalizeStrapiMedia(image)
  if (!media) return null

  const gatsbyImageData =
    media.localFile?.childImageSharp?.gatsbyImageData ||
    media.childImageSharp?.gatsbyImageData ||
    null

  return {
    alt: media.alternativeText || media.caption || media.name || "",
    url: media.url || null,
    gatsbyImageData,
  }
}

const normalizeStrapiAuthor = (author) => {
  if (!author || !author.name) return null

  return {
    name: author.name,
    avatar: normalizeStrapiImage(author.avatar),
  }
}

const normalizeStrapiCategories = (categories) => {
  if (!Array.isArray(categories)) return []

  return categories
    .filter(Boolean)
    .map((category) => {
      const entity = category?.data || category
      const data = entity?.attributes || entity
      return {
        id: entity?.id || data?.slug || data?.name,
        name: data?.name,
        slug: data?.slug,
      }
    })
    .filter((category) => category.name)
}

const strapiRichTextToHtml = (content) => {
  if (!content) return ""
  if (typeof content === "string") return content
  if (Array.isArray(content)) {
    return content.map(strapiRichTextToHtml).join("")
  }
  if (typeof content === "object") {
    if (content.data !== undefined) {
      return strapiRichTextToHtml(content.data)
    }
    if (content.document) {
      return strapiRichTextToHtml(content.document)
    }
    if (content.type === "paragraph" && Array.isArray(content.children)) {
      const childrenHtml = content.children
        .map(strapiRichTextToHtml)
        .join("")
      return `<p>${childrenHtml}</p>`
    }
    if (content.type === "heading" && Array.isArray(content.children)) {
      const level =
        typeof content.level === "number" && content.level >= 1 && content.level <= 6
          ? content.level
          : 2
      const childrenHtml = content.children
        .map(strapiRichTextToHtml)
        .join("")
      return `<h${level}>${childrenHtml}</h${level}>`
    }
    if (content.type === "quote" && Array.isArray(content.children)) {
      const quoteHtml = content.children
        .map(strapiRichTextToHtml)
        .join("")
      return `<blockquote>${quoteHtml}</blockquote>`
    }
    if (content.type === "list" && Array.isArray(content.children)) {
      const listTag = content.format === "ordered" ? "ol" : "ul"
      const items = content.children
        .map((child) => `<li>${strapiRichTextToHtml(child)}</li>`)
        .join("")
      return `<${listTag}>${items}</${listTag}>`
    }
    if (content.type === "list-item" && Array.isArray(content.children)) {
      return content.children.map(strapiRichTextToHtml).join("")
    }
    if (content.type === "link") {
      const url = content.url || "#"
      const childrenHtml = Array.isArray(content.children)
        ? content.children.map(strapiRichTextToHtml).join("")
        : content.children || ""
      return `<a href="${url}">${childrenHtml}</a>`
    }
    if (content.type === "text") {
      let text = content.text || ""
      if (!text) {
        return ""
      }
      if (content.code) {
        text = `<code>${text}</code>`
      }
      if (content.bold) {
        text = `<strong>${text}</strong>`
      }
      if (content.italic) {
        text = `<em>${text}</em>`
      }
      if (content.underline) {
        text = `<u>${text}</u>`
      }
      if (content.strikethrough) {
        text = `<s>${text}</s>`
      }
      return text
    }
    if (Array.isArray(content.children)) {
      return content.children.map(strapiRichTextToHtml).join("")
    }
  }
  return ""
}

const stripHtml = (html) => {
  if (!html) return ""
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

const createExcerpt = (explicitExcerpt, html, length = 160) => {
  const source = explicitExcerpt || stripHtml(html)
  if (!source) return ""
  if (source.length <= length) return source
  return `${source.slice(0, length).trimEnd()}…`
}

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createSlice, createPage } = actions

  createSlice({
    id: "header",
    component: require.resolve("./src/components/header.js"),
  })
  createSlice({
    id: "footer",
    component: require.resolve("./src/components/footer.js"),
  })

  const blogIndexTemplate = require.resolve("./src/templates/blog-index.js")
  const blogPostTemplate = require.resolve("./src/templates/blog-post.js")

  const result = await graphql(`
    fragment StrapiBlogPostFields on StrapiPost {
      id
      slug
      title
      excerpt
      featured
      publishedAt(formatString: "MMMM D, YYYY")
      createdAt(formatString: "MMMM D, YYYY")
      body
    }

    query StrapiBlogPosts {
      allStrapiPost(sort: { fields: [publishedAt], order: DESC }) {
        nodes {
          ...StrapiBlogPostFields
          heroImage {
            alternativeText
            caption
            url
            localFile {
              childImageSharp {
                gatsbyImageData(
                  layout: CONSTRAINED
                  placeholder: BLURRED
                  width: 1440
                )
              }
            }
          }
          categories {
            id
            name
            slug
          }
          author {
            name
            avatar {
              alternativeText
              url
              localFile {
                childImageSharp {
                  gatsbyImageData(
                    layout: FIXED
                    width: 72
                    height: 72
                    placeholder: BLURRED
                  )
                }
              }
            }
          }
        }
      }
    }
  `)

  if (result.errors && result.errors.length > 0) {
    const missingStrapiSource = result.errors.every((error) =>
      error.message.includes('Cannot query field "allStrapiPost"')
    )

    if (missingStrapiSource) {
      reporter.warn(
        "Strapi blog posts were not found in the Gatsby schema. Skipping blog page creation."
      )
      return
    }

    reporter.panicOnBuild(
      "There was an error fetching Strapi blog posts.",
      result.errors
    )
  }

  const strapiPosts = result.data?.allStrapiPost?.nodes || []

  const posts = strapiPosts
    .filter((node) => node && node.slug)
    .map((node) => {
      const html = strapiRichTextToHtml(node.body)
      const image = normalizeStrapiImage(node.heroImage)
      const author = normalizeStrapiAuthor(node.author)
      const categories = normalizeStrapiCategories(node.categories)
      const excerpt = createExcerpt(node.excerpt, html)

      return {
        id: node.id,
        slug: node.slug,
        title: node.title,
        excerpt,
        html,
        date: node.publishedAt || node.createdAt,
        image,
        author,
        categories,
        featured: Boolean(node.featured),
      }
    })

  createPage({
    path: "/blog",
    component: blogIndexTemplate,
    context: {
      posts: posts.map(({ html, ...rest }) => rest),
    },
  })

  posts.forEach((post) => {
    createPage({
      path: `/blog/${post.slug}`,
      component: blogPostTemplate,
      context: {
        post,
      },
    })
  })
}
      