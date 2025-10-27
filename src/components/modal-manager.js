import * as React from "react"
import { createPortal } from "react-dom"
import PopupForm from "./popup-form"
import * as styles from "./modal-manager.css"
import * as formStyles from "./popup-form.css"

const ModalContext = React.createContext()

export function ModalProvider({ children, forms = [] }) {
  const [currentForm, setCurrentForm] = React.useState(null)
  const [showSuccess, setShowSuccess] = React.useState(false)
  const modalRef = React.useRef(null)
  const previousFocus = React.useRef(null)

  const openModal = React.useCallback(
    (formSlug) => {
      const form = forms.find((f) => f.slug === formSlug)
      if (form && form.enabled) {
        previousFocus.current = document.activeElement
        setCurrentForm(form)
        setShowSuccess(false)
      }
    },
    [forms]
  )

  const closeModal = React.useCallback(() => {
    setCurrentForm(null)
    setShowSuccess(false)
    // Restore focus to the element that opened the modal
    if (previousFocus.current) {
      previousFocus.current.focus()
    }
  }, [])

  const handleSuccess = React.useCallback(() => {
    setShowSuccess(true)
  }, [])

  const handleError = React.useCallback((error) => {
    console.error("Form submission error:", error)
  }, [])

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && currentForm) {
        closeModal()
      }
    }

    if (currentForm) {
      document.addEventListener("keydown", handleEscape)
      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden"
    }

    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = ""
    }
  }, [currentForm, closeModal])

  // Focus trap
  React.useEffect(() => {
    if (!currentForm || !modalRef.current) return

    const modal = modalRef.current
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleTab = (e) => {
      if (e.key !== "Tab") return

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus()
          e.preventDefault()
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus()
          e.preventDefault()
        }
      }
    }

    modal.addEventListener("keydown", handleTab)
    firstElement?.focus()

    return () => {
      modal.removeEventListener("keydown", handleTab)
    }
  }, [currentForm])

  const value = React.useMemo(
    () => ({
      openModal,
      closeModal,
      currentForm,
    }),
    [openModal, closeModal, currentForm]
  )

  return (
    <ModalContext.Provider value={value}>
      {children}
      {currentForm && typeof document !== "undefined" && createPortal(
        <div
          className={styles.overlay}
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            ref={modalRef}
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className={styles.closeButton}
              aria-label="Close modal"
            >
              ×
            </button>

            <h2 id="modal-title" className={styles.title}>
              {currentForm.title}
            </h2>

            {showSuccess ? (
              <div className={styles.successMessage}>
                <div
                  dangerouslySetInnerHTML={{
                    __html: currentForm.successMessage || "Thank you for your submission!",
                  }}
                />
                <button
                  onClick={closeModal}
                  className={formStyles.submitButton}
                  style={{ marginTop: "1rem" }}
                >
                  Close
                </button>
              </div>
            ) : (
              <PopupForm
                form={currentForm}
                onSuccess={handleSuccess}
                onError={handleError}
              />
            )}
          </div>
        </div>,
        document.body
      )}
    </ModalContext.Provider>
  )
}

export function useModal() {
  const context = React.useContext(ModalContext)
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider")
  }
  return context
}
