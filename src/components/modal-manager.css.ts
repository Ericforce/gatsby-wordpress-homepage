import { style, keyframes } from "@vanilla-extract/css"
import { theme } from "../theme.css"

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
})

const slideUp = keyframes({
  from: {
    opacity: 0,
    transform: "translateY(20px)",
  },
  to: {
    opacity: 1,
    transform: "translateY(0)",
  },
})

export const overlay = style({
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
  padding: theme.space[4],
  animation: `${fadeIn} 0.2s ease-out`,
})

export const modal = style({
  backgroundColor: theme.colors.background,
  borderRadius: theme.radii.large,
  maxWidth: "560px",
  width: "100%",
  maxHeight: "90vh",
  overflow: "auto",
  position: "relative",
  padding: theme.space[5],
  animation: `${slideUp} 0.3s ease-out`,
  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
})

export const closeButton = style({
  position: "absolute",
  top: theme.space[3],
  right: theme.space[3],
  background: "none",
  border: "none",
  fontSize: theme.fontSizes[4],
  lineHeight: 1,
  cursor: "pointer",
  color: theme.colors.text,
  padding: theme.space[2],
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: theme.radii.small,
  transition: "background-color 0.2s",
  ":hover": {
    backgroundColor: theme.colors.muted,
  },
  ":focus": {
    outline: `2px solid ${theme.colors.primary}`,
    outlineOffset: "2px",
  },
})

export const title = style({
  fontFamily: theme.fonts.heading,
  fontSize: theme.fontSizes[5],
  fontWeight: theme.fontWeights.extrabold,
  marginTop: 0,
  marginBottom: theme.space[4],
  paddingRight: theme.space[5],
  color: theme.colors.text,
})

export const successMessage = style({
  padding: theme.space[4],
  backgroundColor: theme.colors.muted,
  borderRadius: theme.radii.default,
  marginBottom: theme.space[4],
})
