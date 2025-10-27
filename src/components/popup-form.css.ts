import { style, styleVariants } from "@vanilla-extract/css"
import { theme } from "../theme.css"

export const form = style({
  display: "flex",
  flexDirection: "column",
  gap: theme.space[4],
})

export const fieldGroup = style({
  display: "flex",
  flexDirection: "column",
  gap: theme.space[2],
})

export const label = style({
  fontSize: theme.fontSizes[2],
  fontWeight: theme.fontWeights.semibold,
  color: theme.colors.text,
  display: "flex",
  alignItems: "center",
  gap: theme.space[1],
})

export const required = style({
  color: theme.colors.primary,
})

const inputBase = style({
  fontSize: theme.fontSizes[2],
  padding: theme.space[3],
  borderRadius: theme.radii.default,
  border: `1px solid ${theme.colors.muted}`,
  fontFamily: theme.fonts.text,
  transition: "border-color 0.2s",
  ":focus": {
    outline: "none",
    borderColor: theme.colors.primary,
    boxShadow: `0 0 0 3px ${theme.colors.muted}`,
  },
})

export const input = style([
  inputBase,
  {
    width: "100%",
  },
])

export const textarea = style([
  inputBase,
  {
    width: "100%",
    minHeight: "120px",
    resize: "vertical",
    fontFamily: theme.fonts.text,
  },
])

export const select = style([
  inputBase,
  {
    width: "100%",
    appearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23333' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 12px center",
    paddingRight: theme.space[5],
  },
])

export const checkboxGroup = style({
  display: "flex",
  alignItems: "center",
  gap: theme.space[2],
})

export const checkbox = style({
  width: "20px",
  height: "20px",
  cursor: "pointer",
  accentColor: theme.colors.primary,
})

export const radioGroup = style({
  display: "flex",
  flexDirection: "column",
  gap: theme.space[2],
})

export const radioOption = style({
  display: "flex",
  alignItems: "center",
  gap: theme.space[2],
})

export const radio = style({
  width: "20px",
  height: "20px",
  cursor: "pointer",
  accentColor: theme.colors.primary,
})

export const errorMessage = style({
  fontSize: theme.fontSizes[1],
  color: "#dc2626",
  marginTop: theme.space[1],
})

export const fieldError = style({
  borderColor: "#dc2626",
  ":focus": {
    borderColor: "#dc2626",
    boxShadow: "0 0 0 3px rgba(220, 38, 38, 0.1)",
  },
})

export const submitButton = style({
  fontSize: theme.fontSizes[2],
  fontWeight: theme.fontWeights.bold,
  padding: `${theme.space[3]} ${theme.space[4]}`,
  borderRadius: theme.radii.button,
  border: "none",
  backgroundColor: theme.colors.primary,
  color: theme.colors.background,
  cursor: "pointer",
  transition: "background-color 0.2s",
  ":hover": {
    backgroundColor: theme.colors.active,
  },
  ":focus": {
    outline: `2px solid ${theme.colors.primary}`,
    outlineOffset: "2px",
  },
  ":disabled": {
    opacity: 0.5,
    cursor: "not-allowed",
  },
})

export const buttonGroup = style({
  display: "flex",
  gap: theme.space[3],
  marginTop: theme.space[2],
})

export const spinner = style({
  display: "inline-block",
  width: "16px",
  height: "16px",
  border: "2px solid rgba(255, 255, 255, 0.3)",
  borderTopColor: "white",
  borderRadius: "50%",
  animation: "spin 0.6s linear infinite",
  marginRight: theme.space[2],
  "@keyframes": {
    spin: {
      from: { transform: "rotate(0deg)" },
      to: { transform: "rotate(360deg)" },
    },
  },
})
