import * as React from "react"
import { graphql } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import {
  Container,
  Section,
  FlexList,
  Text,
  Kicker,
  Heading,
  Flex,
  Box,
  Icon,
  ButtonList,
  Nudge,
} from "./ui"

function Stat(props) {
  return (
    <Box>
      {props.value && <Text variant="stat">{props.value}</Text>}
      {props.label && <Text variant="statLabel">{props.label}</Text>}
    </Box>
  )
}

export default function StatList(props) {
  const stats = props.content || []
  const links = props.links || []

  return (
    <Container width="fullbleed">
      <Section padding={5} radius="large" background="primary">
        <Flex responsive variant="end">
          <Box width="half">
            {props.icon && props.icon.gatsbyImageData && (
              <Icon alt={props.icon.alt || ""} image={props.icon.gatsbyImageData} />
            )}
            {(props.heading || props.kicker) && (
              <Heading>
                {props.kicker && <Kicker>{props.kicker}</Kicker>}
                {props.heading}
              </Heading>
            )}
            {props.text && <Text variant="lead">{props.text}</Text>}
            <FlexList wrap gap={4}>
              {stats.map((stat, index) => (
                stat && (
                  <li key={stat.id || index}>
                    <Stat {...stat} />
                  </li>
                )
              ))}
            </FlexList>
            {links.length > 0 && <ButtonList links={links} reversed />}
          </Box>
          <Box width="half">
            {props.image && props.image.gatsbyImageData && (
              <Nudge right={5} bottom={5}>
                <GatsbyImage
                  alt={props.image.alt || ""}
                  image={getImage(props.image.gatsbyImageData)}
                />
              </Nudge>
            )}
          </Box>
        </Flex>
      </Section>
    </Container>
  )
}

export const query = graphql`
  fragment HomepageStatListContent on HomepageStatList {
    id
    kicker
    heading
    text
    image {
      id
      alt
      gatsbyImageData
    }
    icon {
      id
      alt
      gatsbyImageData
    }
    content {
      id
      value
      label
      heading
    }
    links {
      id
      href
      text
    }
  }
`
