import * as React from "react"
import { GatsbyImage } from "gatsby-plugin-image"
import Layout from "../components/layout"
import {
  Container,
  Flex,
  Box,
  Space,
  Heading,
  Kicker,
  Text,
  Avatar,
} from "../components/ui"
import { avatar as avatarStyle } from "../components/ui.css"
import * as styles from "./blog-post.css"
import SEOHead from "../components/head"

const fallbackImageStyle = { width: "100%", height: "auto", display: "block" }

export default function BlogPost({ pageContext }) {
  const post = pageContext?.post

  if (!post) {
    return (
      <Layout>
        <Container>
          <Box paddingY={5}>
            <Heading as="h1" center>
              Blog post not found
            </Heading>
          </Box>
        </Container>
      </Layout>
    )
  }

  const {
    title,
    author,
    date,
    image,
    html,
    categories = [],
  } = post

  const categoryNames = categories
    .map((category) => category?.name)
    .filter(Boolean)

  return (
    <Layout>
      <Container>
        <Box paddingY={5}>
          {categoryNames.length > 0 && (
            <>
              <Kicker center as="p">{categoryNames.join(" · ")}</Kicker>
              <Space size={3} />
            </>
          )}
          <Heading as="h1" center>
            {title}
          </Heading>
          <Space size={3} />
          {author?.name && (
            <>
              <Box center>
                <Flex gap={2} alignItems="center">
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
              </Box>
              <Space size={3} />
            </>
          )}
          {date && (
            <>
              <Text center>{date}</Text>
              <Space size={4} />
            </>
          )}
          {image?.gatsbyImageData ? (
            <GatsbyImage alt={image.alt || title} image={image.gatsbyImageData} />
          ) : image?.url ? (
            <img
              alt={image.alt || title}
              src={image.url}
              style={fallbackImageStyle}
            />
          ) : null}
          <Space size={5} />
          <div
            className={styles.blogPost}
            dangerouslySetInnerHTML={{
              __html: html || "",
            }}
          />
        </Box>
      </Container>
    </Layout>
  )
}
export const Head = ({ pageContext }) => {
  const post = pageContext?.post
  if (!post) {
    return <SEOHead title="Blog" />
  }

  return <SEOHead {...post} description={post.excerpt} />
}
