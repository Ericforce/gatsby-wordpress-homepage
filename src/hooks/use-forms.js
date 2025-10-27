import { useState, useEffect } from "react"

export function useForms() {
  const [forms, setForms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const strapiUrl = process.env.GATSBY_STRAPI_URL || "http://localhost:1337"
        const response = await fetch(`${strapiUrl}/api/popup-forms?filters[enabled][$eq]=true`)
        
        if (!response.ok) {
          throw new Error("Failed to fetch forms")
        }

        const result = await response.json()
        const formData = result.data?.map((item) => ({
          id: item.id,
          slug: item.attributes.slug,
          title: item.attributes.title,
          fields: item.attributes.fields,
          successMessage: item.attributes.successMessage,
          submitButtonText: item.attributes.submitButtonText,
          enabled: item.attributes.enabled,
        })) || []

        setForms(formData)
        setLoading(false)
      } catch (err) {
        console.error("Error fetching forms:", err)
        setError(err.message)
        setLoading(false)
      }
    }

    fetchForms()
  }, [])

  return { forms, loading, error }
}
