import * as React from "react"
import { graphql } from "gatsby"
import {
  Container,
  Section,
  FlexList,
  Text,
  Kicker,
  Heading,
  Subhead,
  Box,
  Icon,
  LinkList,
} from "./ui"

function Product(props) {
  const links = props.links || []

  return (
    <Box center>
      {props.image && props.image.gatsbyImageData && (
        <Icon
          alt={props.image.alt || ""}
          image={props.image.gatsbyImageData}
          size="large"
        />
      )}
      {props.heading && <Subhead>{props.heading}</Subhead>}
      {props.text && <Text>{props.text}</Text>}
      {links.length > 0 && <LinkList links={links} />}
    </Box>
  )
}

export default function ProductList(props) {
  const products = props.content || []

  return (
    <Section>
      <Container>
        <Box center paddingY={4}>
          {(props.heading || props.kicker) && (
            <Heading>
              {props.kicker && <Kicker>{props.kicker}</Kicker>}
              {props.heading}
            </Heading>
          )}
          {props.text && <Text>{props.text}</Text>}
        </Box>
        <FlexList gap={4} variant="responsive">
          {products.map((product, index) => (
            product && (
              <li key={product.id || index}>
                <Product {...product} />
              </li>
            )
          ))}
        </FlexList>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepageProductListContent on HomepageProductList {
    id
    kicker
    heading
    text
    content {
      id
      heading
      text
      image {
        alt
        id
        gatsbyImageData
      }
      links {
        id
        href
        text
      }
    }
  }
`
