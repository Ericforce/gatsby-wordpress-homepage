import { graphql } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import * as React from "react"
import {
  Box,
  ButtonList,
  Container,
  Flex,
  Heading,
  Kicker,
  Section,
  Subhead,
  Text,
} from "./ui"

export default function Hero(props) {
  return (
    <Section>
      <Container>
        <Flex gap={4} variant="responsive">
          <Box width="half">
            {props.image && props.image.gatsbyImageData && (
              <GatsbyImage
                alt={props.image.alt || ""}
                image={getImage(props.image.gatsbyImageData)}
              />
            )}
          </Box>
          <Box width="half">
            {(props.heading || props.h1) && (
              <Heading as="h1">
                {props.kicker && <Kicker>{props.kicker}</Kicker>}
                {props.heading || props.h1}
              </Heading>
            )}
            {props.subhead && <Subhead as="h2">{props.subhead}</Subhead>}
            {props.text && <Text as="p">{props.text}</Text>}
            {props.links && props.links.length > 0 && <ButtonList links={props.links} />}
          </Box>
        </Flex>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepageHeroContent on HomepageHero {
    id
    kicker
    heading
    subhead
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
