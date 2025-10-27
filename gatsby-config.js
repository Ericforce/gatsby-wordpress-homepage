// support for .env, .env.development, and .env.production
require("dotenv").config()
require("dotenv").config({
  path: `.env.${process.env.NODE_ENV}`,
})

const DEFAULT_STRAPI_URL = "http://127.0.0.1:1337"
const isPreview = process.env.GATSBY_IS_PREVIEW === "true"
const isNonProduction = process.env.NODE_ENV !== "production"

const strapiApiUrl =
  process.env.STRAPI_API_URL || (isNonProduction ? DEFAULT_STRAPI_URL : null)

if (!strapiApiUrl) {
  throw new Error(
    "STRAPI_API_URL must be defined when building the site. Set it in your environment variables."
  )
}

const strapiAccessToken = isPreview
  ? process.env.STRAPI_PREVIEW_TOKEN || process.env.STRAPI_TOKEN
  : process.env.STRAPI_TOKEN

const createQueryParams = () => ({
  populate: {
    deep: {
      count: 5,
    },
  },
  publicationState: isPreview ? "preview" : "live",
})

const strapiOptions = {
  apiURL: strapiApiUrl,
  version: 5,
  collectionTypes: [
    {
      singularName: "page",
      queryLimit: 100,
      queryParams: createQueryParams(),
    },
  ],
  singleTypes: [
    {
      singularName: "homepage",
      queryParams: createQueryParams(),
    },
  ],
}

if (strapiAccessToken) {
  strapiOptions.accessToken = strapiAccessToken
}

module.exports = {
  siteMetadata: {
    siteUrl: "https://gatsbywordpresshomepage.gatsbyjs.io/",
    title: "Gatsby Strapi Homepage Starter",
    author: `Gatsby`,
    description: "A Gatsby Starter for building homepages with Strapi",
  },
  plugins: [
    {
      resolve: "gatsby-source-strapi",
      options: strapiOptions,
    },
    "gatsby-plugin-sharp",
    "gatsby-plugin-image",
    "gatsby-transformer-sharp",
    "gatsby-plugin-vanilla-extract",
    {
      resolve: "gatsby-plugin-manifest",
      options: {
        name: "Gatsby Starter Strapi Homepage",
        short_name: "Gatsby",
        start_url: "/",
        // These can be imported once ESM support lands
        background_color: "#ffffff",
        theme_color: "#004ca3",
        icon: "src/favicon.png",
      },
    },
  ],
}
