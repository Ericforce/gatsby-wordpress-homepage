import * as React from "react"
import { useModal } from "./modal-manager"
import { ButtonList } from "./ui"

export default function ModalButtonList({ links = [], ...props }) {
  const { openModal } = useModal()

  const enhancedLinks = links.map((link) => {
    if (link.formSlug) {
      return {
        ...link,
        as: "button",
        onClick: (e) => {
          e.preventDefault()
          openModal(link.formSlug)
        },
      }
    }
    return link
  })

  return <ButtonList links={enhancedLinks} {...props} />
}
