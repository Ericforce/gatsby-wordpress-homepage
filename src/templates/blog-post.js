import * as React from "react"
import { GatsbyImage } from "gatsby-plugin-image"
import Layout from "../components/layout"
import {
  Container,
  Flex,
  Box,
  Space,
  Heading,
  Text,
  Avatar,
} from "../components/ui"
import { avatar as avatarStyle } from "../components/ui.css"
import * as styles from "./blog-post.css"
import SEOHead from "../components/head"

export default function BlogPost(props) {
  const { article } = props.data

  return (
    <Layout>
      <Container>
        <Box paddingY={5}>
          <Heading as="h1" center>
            {article.title}
          </Heading>
          <Space size={4} />
          {article.author && (
            <Box center>
              <Flex>
                {article.author.avatar &&
                  (!!article.author.avatar.gatsbyImageData ? (
                    <Avatar
                      {...article.author.avatar}
                      image={article.author.avatar.gatsbyImageData}
                    />
                  ) : (
                    <img
                      src={article.author.avatar.url}
                      alt={article.author.name}
                      className={avatarStyle}
                    />
                  ))}
                <Text variant="bold">{article.author.name}</Text>
              </Flex>
            </Box>
          )}
          <Space size={4} />
          <Text center>{article.date}</Text>
          <Space size={4} />
          {article.image && (
            <GatsbyImage
              alt={article.image.alt}
              image={article.image.gatsbyImageData}
            />
          )}
          <Space size={5} />
          <div
            className={styles.blogPost}
            dangerouslySetInnerHTML={{
              __html: article.content,
            }}
          />
        </Box>
      </Container>
    </Layout>
  )
}
export const Head = (props) => {
  const { article } = props.data
  return <SEOHead {...article} description={article.excerpt} />
}

export const query = graphql`
  query ArticleQuery($id: String!) {
    article(id: { eq: $id }) {
      id
      title
      excerpt
      content
      date
      author {
        name
        avatar {
          gatsbyImageData
          url
          alt
        }
      }
      image {
        gatsbyImageData
        alt
        url
      }
    }
  }
`
