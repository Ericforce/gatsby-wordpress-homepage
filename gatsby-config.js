// support for .env, .env.development, and .env.production
require("dotenv").config()
require("dotenv").config({
  path: `.env.${process.env.NODE_ENV}`,
})

module.exports = {
  siteMetadata: {
    siteUrl: "https://gatsbystrapihomepage.gatsbyjs.io/",
    title: "Gatsby Strapi Homepage Starter",
    author: `Gatsby`,
    description: "A Gatsby Starter for building homepages with Strapi",
  },
  plugins: [
    {
      resolve: "gatsby-source-strapi",
      options: {
        apiURL: process.env.STRAPI_URL || "http://localhost:1337",
        accessToken: process.env.STRAPI_TOKEN,
        collectionTypes: [
          {
            singularName: "homepage",
            pluralName: "homepages",
          },
          {
            singularName: "about",
            pluralName: "abouts",
          },
          {
            singularName: "page",
            pluralName: "pages",
          },
          {
            singularName: "article",
            pluralName: "articles",
          },
        ],
        singleTypes: [],
        queryLimit: 1000,
      },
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
