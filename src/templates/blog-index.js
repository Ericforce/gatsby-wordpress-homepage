import * as React from "react"
import { GatsbyImage } from "gatsby-plugin-image"
import Layout from "../components/layout"
import {
  Container,
  FlexList,
  Flex,
  Box,
  Space,
  BlockLink,
  Heading,
  Subhead,
  Kicker,
  Text,
  Avatar,
} from "../components/ui"
import { avatar as avatarStyle } from "../components/ui.css"
import SEOHead from "../components/head"

const fallbackImageStyle = { width: "100%", height: "auto", display: "block" }

function PostCard({
  slug,
  image,
  title,
  excerpt,
  author,
  categories = [],
  featured,
  ...props
}) {
  const primaryCategory = categories[0]?.name || (featured ? "Featured" : null)

  return (
    <BlockLink {...props} to={`/blog/${slug}`}>
      {image?.gatsbyImageData ? (
        <>
          <GatsbyImage alt={image.alt} image={image.gatsbyImageData} />
          <Space size={3} />
        </>
      ) : image?.url ? (
        <>
          <img
            alt={image.alt || title}
            src={image.url}
            style={fallbackImageStyle}
          />
          <Space size={3} />
        </>
      ) : null}
      <Subhead>
        {primaryCategory && <Kicker>{primaryCategory}</Kicker>}
        {title}
      </Subhead>
      {excerpt && <Text as="p">{excerpt}</Text>}
      {author?.name && (
        <Flex gap={2} alignItems="center" marginY={2}>
          {author.avatar?.gatsbyImageData ? (
            <Avatar
              alt={author.avatar.alt || author.name}
              image={author.avatar.gatsbyImageData}
            />
          ) : author.avatar?.url ? (
            <img
              src={author.avatar.url}
              alt={author.name}
              className={avatarStyle}
            />
          ) : null}
          <Text variant="bold">By {author.name}</Text>
        </Flex>
      )}
    </BlockLink>
  )
}

function PostCardSmall({
  slug,
  image,
  title,
  categories = [],
  featured,
  ...props
}) {
  const primaryCategory = categories[0]?.name || (featured ? "Featured" : null)

  return (
    <BlockLink {...props} to={`/blog/${slug}`}>
      {image?.gatsbyImageData ? (
        <>
          <GatsbyImage alt={image.alt} image={image.gatsbyImageData} />
          <Space size={3} />
        </>
      ) : image?.url ? (
        <>
          <img
            alt={image.alt || title}
            src={image.url}
            style={fallbackImageStyle}
          />
          <Space size={3} />
        </>
      ) : null}
      <Subhead>
        {primaryCategory && <Kicker>{primaryCategory}</Kicker>}
        {title}
      </Subhead>
    </BlockLink>
  )
}

export default function BlogIndex({ pageContext }) {
  const posts = pageContext?.posts || []

  if (posts.length === 0) {
    return (
      <Layout>
        <Container>
          <Box paddingY={4}>
            <Heading as="h1">Blog</Heading>
            <Space size={3} />
            <Text as="p">No posts yet. Check back soon.</Text>
          </Box>
        </Container>
      </Layout>
    )
  }

  const featuredPosts = posts.filter((post) => post.featured)
  const regularPosts = posts.filter((post) => !post.featured)

  return (
    <Layout>
      <Container>
        <Box paddingY={4}>
          <Heading as="h1">Blog</Heading>
          <Space size={3} />
          {featuredPosts.length > 0 && (
            <FlexList variant="start" gap={0} gutter={3} responsive>
              {featuredPosts.map((post) => (
                <Box as="li" key={post.id} padding={3} width="half">
                  <PostCard {...post} />
                </Box>
              ))}
            </FlexList>
          )}
        </Box>
        {regularPosts.length > 0 && (
          <Box paddingY={4}>
            <Subhead>Latest Posts</Subhead>
            <Space size={3} />
            <FlexList responsive wrap gap={0} gutter={3} variant="start">
              {regularPosts.map((post) => (
                <Box as="li" key={post.id} padding={3} width="third">
                  <PostCardSmall {...post} />
                </Box>
              ))}
            </FlexList>
          </Box>
        )}
      </Container>
    </Layout>
  )
}
export const Head = () => {
  return <SEOHead title="Blog" />
}
