import * as React from "react"
import * as styles from "./popup-form.css"

export default function PopupForm({ form, onSuccess, onError }) {
  const [formData, setFormData] = React.useState({})
  const [errors, setErrors] = React.useState({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const validateForm = () => {
    const newErrors = {}

    form.fields.forEach((field) => {
      const value = formData[field.name]

      // Required validation
      if (field.required && (!value || value.toString().trim() === "")) {
        newErrors[field.name] = `${field.label} is required`
      }

      // Email validation
      if (field.type === "email" && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value)) {
          newErrors[field.name] = `${field.label} must be a valid email address`
        }
      }

      // Min length validation
      if (value && field.minLength && value.length < field.minLength) {
        newErrors[field.name] =
          `${field.label} must be at least ${field.minLength} characters`
      }

      // Max length validation
      if (value && field.maxLength && value.length > field.maxLength) {
        newErrors[field.name] =
          `${field.label} must not exceed ${field.maxLength} characters`
      }

      // Pattern validation
      if (value && field.pattern) {
        const regex = new RegExp(field.pattern)
        if (!regex.test(value)) {
          newErrors[field.name] =
            field.validationMessage || `${field.label} format is invalid`
        }
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      const strapiUrl = process.env.GATSBY_STRAPI_URL || "http://localhost:1337"
      const response = await fetch(`${strapiUrl}/api/popup-forms/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug: form.slug,
          data: formData,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        onSuccess?.(result)
      } else {
        const errorMessage =
          result.error?.message || "An error occurred while submitting the form"
        onError?.(errorMessage)
        setErrors({ _form: errorMessage })
      }
    } catch (error) {
      const errorMessage = "Network error. Please try again."
      onError?.(errorMessage)
      setErrors({ _form: errorMessage })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderField = (field) => {
    const fieldError = errors[field.name]
    const fieldValue = formData[field.name] || ""

    switch (field.type) {
      case "textarea":
        return (
          <div key={field.name} className={styles.fieldGroup}>
            <label htmlFor={field.name} className={styles.label}>
              {field.label}
              {field.required && <span className={styles.required}>*</span>}
            </label>
            <textarea
              id={field.name}
              name={field.name}
              value={fieldValue}
              onChange={handleChange}
              placeholder={field.placeholder}
              required={field.required}
              maxLength={field.maxLength}
              className={`${styles.textarea} ${fieldError ? styles.fieldError : ""}`}
              aria-invalid={!!fieldError}
              aria-describedby={fieldError ? `${field.name}-error` : undefined}
            />
            {fieldError && (
              <span id={`${field.name}-error`} className={styles.errorMessage} role="alert">
                {fieldError}
              </span>
            )}
          </div>
        )

      case "select":
        return (
          <div key={field.name} className={styles.fieldGroup}>
            <label htmlFor={field.name} className={styles.label}>
              {field.label}
              {field.required && <span className={styles.required}>*</span>}
            </label>
            <select
              id={field.name}
              name={field.name}
              value={fieldValue}
              onChange={handleChange}
              required={field.required}
              className={`${styles.select} ${fieldError ? styles.fieldError : ""}`}
              aria-invalid={!!fieldError}
              aria-describedby={fieldError ? `${field.name}-error` : undefined}
            >
              <option value="">Select an option</option>
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {fieldError && (
              <span id={`${field.name}-error`} className={styles.errorMessage} role="alert">
                {fieldError}
              </span>
            )}
          </div>
        )

      case "checkbox":
        return (
          <div key={field.name} className={styles.fieldGroup}>
            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                id={field.name}
                name={field.name}
                checked={!!fieldValue}
                onChange={handleChange}
                required={field.required}
                className={styles.checkbox}
                aria-invalid={!!fieldError}
                aria-describedby={fieldError ? `${field.name}-error` : undefined}
              />
              <label htmlFor={field.name} className={styles.label}>
                {field.label}
                {field.required && <span className={styles.required}>*</span>}
              </label>
            </div>
            {fieldError && (
              <span id={`${field.name}-error`} className={styles.errorMessage} role="alert">
                {fieldError}
              </span>
            )}
          </div>
        )

      case "radio":
        return (
          <div key={field.name} className={styles.fieldGroup}>
            <span className={styles.label}>
              {field.label}
              {field.required && <span className={styles.required}>*</span>}
            </span>
            <div className={styles.radioGroup} role="radiogroup" aria-label={field.label}>
              {field.options?.map((option) => (
                <div key={option.value} className={styles.radioOption}>
                  <input
                    type="radio"
                    id={`${field.name}-${option.value}`}
                    name={field.name}
                    value={option.value}
                    checked={fieldValue === option.value}
                    onChange={handleChange}
                    required={field.required}
                    className={styles.radio}
                  />
                  <label htmlFor={`${field.name}-${option.value}`}>
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
            {fieldError && (
              <span id={`${field.name}-error`} className={styles.errorMessage} role="alert">
                {fieldError}
              </span>
            )}
          </div>
        )

      default:
        return (
          <div key={field.name} className={styles.fieldGroup}>
            <label htmlFor={field.name} className={styles.label}>
              {field.label}
              {field.required && <span className={styles.required}>*</span>}
            </label>
            <input
              type={field.type || "text"}
              id={field.name}
              name={field.name}
              value={fieldValue}
              onChange={handleChange}
              placeholder={field.placeholder}
              required={field.required}
              minLength={field.minLength}
              maxLength={field.maxLength}
              pattern={field.pattern}
              className={`${styles.input} ${fieldError ? styles.fieldError : ""}`}
              aria-invalid={!!fieldError}
              aria-describedby={fieldError ? `${field.name}-error` : undefined}
            />
            {fieldError && (
              <span id={`${field.name}-error`} className={styles.errorMessage} role="alert">
                {fieldError}
              </span>
            )}
          </div>
        )
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      {form.fields.map(renderField)}

      {errors._form && (
        <div className={styles.errorMessage} role="alert">
          {errors._form}
        </div>
      )}

      <div className={styles.buttonGroup}>
        <button
          type="submit"
          disabled={isSubmitting}
          className={styles.submitButton}
        >
          {isSubmitting && <span className={styles.spinner} aria-hidden="true" />}
          {isSubmitting ? "Submitting..." : form.submitButtonText || "Submit"}
        </button>
      </div>
    </form>
  )
}
