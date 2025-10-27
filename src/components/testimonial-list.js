import * as React from "react"
import { graphql } from "gatsby"
import {
  Container,
  Section,
  Heading,
  Kicker,
  Flex,
  Box,
  FlexList,
  Blockquote,
  Text,
  Avatar,
} from "./ui"

function Testimonial(props) {
  return (
    <Flex variant="start">
      {props.avatar && props.avatar.gatsbyImageData && (
        <Avatar alt={props.avatar.alt || ""} image={props.avatar.gatsbyImageData} />
      )}
      <Blockquote>
        {props.quote && (
          <Text as="p" variant="lead">
            {props.quote}
          </Text>
        )}
        {props.source && (
          <figcaption>
            <Text as="cite" bold variant="caps">
              {props.source}
            </Text>
          </figcaption>
        )}
      </Blockquote>
    </Flex>
  )
}

export default function TestimonialList(props) {
  const testimonials = props.content || []

  return (
    <Section>
      <Container>
        {(props.heading || props.kicker) && (
          <Box center>
            <Heading>
              {props.kicker && <Kicker>{props.kicker}</Kicker>}
              {props.heading}
            </Heading>
          </Box>
        )}
        <FlexList gutter={3} variant="start" responsive wrap>
          {testimonials.map((testimonial, index) => (
            testimonial && (
              <Box
                as="li"
                key={(testimonial.id || index) + index}
                width="half"
                padding={3}
              >
                <Testimonial {...testimonial} />
              </Box>
            )
          ))}
        </FlexList>
      </Container>
    </Section>
  )
}

export const query = graphql`
  fragment HomepageTestimonialListContent on HomepageTestimonialList {
    id
    kicker
    heading
    content {
      id
      quote
      source
      avatar {
        id
        gatsbyImageData
        alt
      }
    }
  }
`
