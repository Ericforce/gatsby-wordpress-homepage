import * as React from "react"
import { graphql } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import {
  Nudge,
  Container,
  Section,
  Heading,
  Text,
  ButtonList,
  Kicker,
} from "./ui"

export default function HomepageCta(props) {
  const links = props.links || []

  return (
    <Container width="fullbleed">
      <Section padding={5} radius="large" background="primary">
        {(props.heading || props.kicker) && (
          <Heading center>
            {props.kicker && <Kicker center>{props.kicker}</Kicker>}
            {props.heading}
          </Heading>
        )}
        {props.text && (
          <Text as="p" center variant="lead">
            {props.text}
          </Text>
        )}
        {links.length > 0 && <ButtonList links={links} variant="center" reversed />}
        {props.image && props.image.gatsbyImageData && (
          <Nudge left={5} right={5} bottom={5}>
            <GatsbyImage
              alt={props.image.alt || ""}
              image={getImage(props.image.gatsbyImageData)}
            />
          </Nudge>
        )}
      </Section>
    </Container>
  )
}

export const query = graphql`
  fragment HomepageCtaContent on HomepageCta {
    id
    kicker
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
`
