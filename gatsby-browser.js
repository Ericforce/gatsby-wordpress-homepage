import "@fontsource/dm-sans"
import "@fontsource/dm-sans/500.css"
import "@fontsource/dm-sans/700.css"
import "@fontsource/dm-mono"
import "@fontsource/dm-mono/500.css"
import * as React from "react"
import { ModalProvider } from "./src/components/modal-manager"
import { useForms } from "./src/hooks/use-forms"

function ModalWrapper({ element }) {
  const { forms } = useForms()
  return <ModalProvider forms={forms}>{element}</ModalProvider>
}

export const wrapRootElement = ({ element }) => {
  return <ModalWrapper element={element} />
}
