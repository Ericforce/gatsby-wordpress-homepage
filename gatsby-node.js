const { getGatsbyImageResolver } = require("gatsby-plugin-image/graphql-utils")

exports.createSchemaCustomization = async ({ actions }) => {
  actions.createFieldExtension({
    name: "strapiImagePassthroughResolver",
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
    name: "strapiRecursiveImage",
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
      gatsbyImageData: GatsbyImageData @strapiImagePassthroughResolver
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

    type Article implements Node {
      id: ID!
      slug: String!
      title: String
      excerpt: String
      content: String
      date: String
      category: String
      author: ArticleAuthor
      image: HomepageImage @link
    }

    type ArticleAuthor {
      name: String
      avatar: HomepageImage @link
    }
  `)

  // Strapi types
  actions.createTypes(/* GraphQL */ `
    type StrapiUploadFile implements Node & RemoteFile & HomepageImage {
      id: ID!
      alt: String @proxy(from: "alternativeText")
      alternativeText: String
      gatsbyImageData: GatsbyImageData @strapiImagePassthroughResolver
      image: HomepageImage @strapiRecursiveImage
      localFile: File
      url: String @proxy(from: "url")
      name: String
      caption: String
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
  const { createNode } = actions

  const createLinkNode =
    (parent) =>
    ({ url, text, ...rest }, i) => {
      const id = createNodeId(`${parent.id} >>> HomepageLink ${url} ${i}`)
      createNode({
        id,
        internal: {
          type: "HomepageLink",
          contentDigest: createContentDigest({ url, text }),
        },
        href: url,
        text: text || "",
      })
      return id
    }

  const createItemNode = (parent, type) => (data, i) => {
    const id = createNodeId(`${parent.id} >>> ${type} ${i}`)
    if (data.image) {
      data.image = data.image?.id || data.image
    }
    if (data.avatar) {
      data.avatar = data.avatar?.id || data.avatar
    }
    if (data.icon) {
      data.icon = data.icon?.id || data.icon
    }
    if (Array.isArray(data.links)) {
      data.links = data.links.filter(Boolean).map(createLinkNode(parent))
    }
    if (Array.isArray(data.link)) {
      data.links = data.link.filter(Boolean).map(createLinkNode(parent))
    }
    createNode({
      ...data,
      id,
      internal: {
        type,
        contentDigest: createContentDigest(data),
      },
    })
    return id
  }

  const processDynamicZone = (parent, dynamicZone, blockTypes) => {
    if (!Array.isArray(dynamicZone)) return []
    
    return dynamicZone.map((item, index) => {
      const blockType = Object.keys(item)[0]
      const blockData = item[blockType]
      const nodeType = blockTypes[blockType]
      
      if (!nodeType) {
        reporter.warn(`Unknown block type: ${blockType}`)
        return null
      }

      const id = createNodeId(`${parent.id} >>> ${nodeType} ${index}`)
      const processedData = { ...blockData, blocktype: nodeType.replace('Homepage', '') }
      
      // Handle nested images and links
      if (processedData.image) {
        processedData.image = processedData.image?.id || processedData.image
      }
      if (processedData.avatar) {
        processedData.avatar = processedData.avatar?.id || processedData.avatar
      }
      if (processedData.icon) {
        processedData.icon = processedData.icon?.id || processedData.icon
      }
      if (Array.isArray(processedData.links)) {
        processedData.links = processedData.links.filter(Boolean).map(createLinkNode(parent))
      }
      if (Array.isArray(processedData.logos)) {
        processedData.logos = processedData.logos.filter(Boolean).map(logo => logo?.id || logo)
      }
      if (Array.isArray(processedData.content)) {
        processedData.content = processedData.content.map(createItemNode(parent, nodeType.replace('List', '')))
      }

      createNode({
        ...processedData,
        id,
        internal: {
          type: nodeType,
          contentDigest: createContentDigest(processedData),
        },
      })
      
      return id
    }).filter(Boolean)
  }

  // Process Strapi Homepage
  if (node.internal.type === "StrapiHomepage") {
    const blockTypes = {
      hero: "HomepageHero",
      logoList: "HomepageLogoList", 
      featureList: "HomepageFeatureList",
      productList: "HomepageProductList",
      benefitList: "HomepageBenefitList",
      statList: "HomepageStatList",
      testimonialList: "HomepageTestimonialList",
      cta: "HomepageCta",
    }

    const blocks = processDynamicZone(node, node.blocks, blockTypes)
    
    createNode({
      id: createNodeId(`${node.id} >>> Homepage`),
      title: node.title,
      description: node.description,
      image: node.image?.id || node.image,
      content: blocks,
      internal: {
        type: "Homepage",
        contentDigest: createContentDigest(node),
      },
    })
  }

  // Process Strapi About
  if (node.internal.type === "StrapiAbout") {
    const blockTypes = {
      hero: "AboutHero",
      statList: "AboutStatList",
      leadership: "AboutLeadership", 
      logoList: "AboutLogoList",
    }

    const blocks = processDynamicZone(node, node.blocks, blockTypes)
    
    createNode({
      id: createNodeId(`${node.id} >>> AboutPage`),
      title: node.title,
      description: node.description,
      image: node.image?.id || node.image,
      content: blocks,
      internal: {
        type: "AboutPage",
        contentDigest: createContentDigest(node),
      },
    })
  }

  // Process Strapi Pages
  if (node.internal.type === "StrapiPage") {
    createNode({
      id: createNodeId(`${node.id} >>> Page ${node.slug}`),
      slug: node.slug,
      title: node.title,
      description: node.description,
      image: node.image?.id || node.image,
      html: node.content,
      internal: {
        type: "Page",
        contentDigest: createContentDigest(node),
      },
    })
  }

  // Process Strapi Articles
  if (node.internal.type === "StrapiArticle") {
    createNode({
      id: node.id,
      slug: node.slug,
      title: node.title,
      excerpt: node.excerpt,
      content: node.content,
      date: node.date,
      category: node.category,
      author: node.author ? {
        name: node.author.name,
        avatar: node.author.avatar?.id || node.author.avatar,
      } : null,
      image: node.image?.id || node.image,
      internal: {
        type: "Article",
        contentDigest: createContentDigest(node),
      },
    })
  }
}

exports.createPages = async ({ actions, graphql }) => {
  const { createPage, createSlice } = actions

  // Create slices
  createSlice({
    id: "header",
    component: require.resolve("./src/components/header.js"),
  })
  createSlice({
    id: "footer",
    component: require.resolve("./src/components/footer.js"),
  })

  // Create pages for Strapi pages
  const pageResult = await graphql(`
    query {
      allStrapiPage {
        nodes {
          id
          slug
        }
      }
    }
  `)

  if (pageResult.errors) {
    throw pageResult.errors
  }

  const pageTemplate = require.resolve("./src/pages/{Page.slug}.js")
  
  pageResult.data.allStrapiPage.nodes.forEach((node) => {
    createPage({
      path: `/${node.slug}`,
      component: pageTemplate,
      context: {
        id: createNodeId(`${node.id} >>> Page ${node.slug}`),
      },
    })
  })

  // Create pages for blog posts if they exist
  const articleResult = await graphql(`
    query {
      allStrapiArticle {
        nodes {
          id
          slug
        }
      }
    }
  `)

  if (articleResult.errors) {
    console.warn("No articles found or error querying articles")
    return
  }

  if (articleResult.data.allStrapiArticle.nodes.length > 0) {
    const blogPostTemplate = require.resolve("./src/templates/blog-post.js")
    
    articleResult.data.allStrapiArticle.nodes.forEach((node) => {
      createPage({
        path: `/blog/${node.slug}`,
        component: blogPostTemplate,
        context: {
          id: node.id,
        },
      })
    })

    // Create blog index page
    createPage({
      path: "/blog",
      component: require.resolve("./src/templates/blog-index.js"),
    })
  }
}