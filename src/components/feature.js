import * as React from "react"
import { graphql } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import {
  Container,
  Section,
  Flex,
  Box,
  Subhead,
  Kicker,
  Text,
  ButtonList,
} from "./ui"

export default function Feature(props) {
  return (
    <Section padding={4} background="muted">
      <Container>
        <Flex gap={4} variant="responsive">
          <Box width="half" order={props.flip ? 1 : null}>
            {props.image && props.image.gatsbyImageData && (
              <GatsbyImage
                alt={props.image.alt || ""}
                image={getImage(props.image.gatsbyImageData)}
              />
            )}
          </Box>
          <Box width="half">
            {props.heading && (
              <Subhead>
                {props.kicker && <Kicker>{props.kicker}</Kicker>}
                {props.heading}
              </Subhead>
            )}
            {props.text && <Text variant="lead">{props.text}</Text>}
            {props.links && props.links.length > 0 && <ButtonList links={props.links} />}
          </Box>
        </Flex>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepageFeatureContent on HomepageFeature {
    id
    kicker
    heading
    text
    links {
      id
      href
      text
    }
    image {
      id
      gatsbyImageData
      alt
    }
  }
`
