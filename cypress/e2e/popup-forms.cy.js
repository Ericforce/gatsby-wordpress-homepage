/// <reference types="cypress" />

describe('Popup Forms', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('opens modal when CTA with formSlug is clicked', () => {
    // Find and click a button that opens a form
    cy.get('[data-form-slug]').first().click()
    
    // Modal should be visible
    cy.get('[role="dialog"]').should('be.visible')
    cy.get('#modal-title').should('exist')
  })

  it('displays form fields correctly', () => {
    cy.get('[data-form-slug]').first().click()
    
    // Check for form elements
    cy.get('form').should('exist')
    cy.get('input, textarea, select').should('have.length.at.least', 1)
    cy.get('button[type="submit"]').should('exist')
  })

  it('validates required fields', () => {
    cy.get('[data-form-slug]').first().click()
    
    // Try to submit empty form
    cy.get('button[type="submit"]').click()
    
    // Should show validation errors
    cy.get('[role="alert"]').should('be.visible')
    cy.contains(/required/i).should('be.visible')
  })

  it('validates email format', () => {
    cy.get('[data-form-slug]').first().click()
    
    // Fill in invalid email
    cy.get('input[type="email"]').first().type('invalid-email')
    cy.get('button[type="submit"]').click()
    
    // Should show email validation error
    cy.contains(/valid email/i).should('be.visible')
  })

  it('submits form successfully', () => {
    cy.intercept('POST', '**/api/popup-forms/submit', {
      statusCode: 200,
      body: {
        success: true,
        message: 'Form submitted successfully',
        submissionId: 1,
      },
    }).as('submitForm')

    cy.get('[data-form-slug]').first().click()
    
    // Fill in form with valid data
    cy.get('input[type="text"]').first().type('John Doe')
    cy.get('input[type="email"]').first().type('john@example.com')
    cy.get('textarea').first().type('This is a test message')
    
    // Submit form
    cy.get('button[type="submit"]').click()
    
    // Wait for submission
    cy.wait('@submitForm')
    
    // Should show success message
    cy.contains(/thank you/i).should('be.visible')
  })

  it('closes modal with close button', () => {
    cy.get('[data-form-slug]').first().click()
    cy.get('[role="dialog"]').should('be.visible')
    
    // Click close button
    cy.get('[aria-label="Close modal"]').click()
    
    // Modal should be closed
    cy.get('[role="dialog"]').should('not.exist')
  })

  it('closes modal with ESC key', () => {
    cy.get('[data-form-slug]').first().click()
    cy.get('[role="dialog"]').should('be.visible')
    
    // Press ESC key
    cy.get('body').type('{esc}')
    
    // Modal should be closed
    cy.get('[role="dialog"]').should('not.exist')
  })

  it('closes modal when clicking overlay', () => {
    cy.get('[data-form-slug]').first().click()
    cy.get('[role="dialog"]').should('be.visible')
    
    // Click overlay (the parent div)
    cy.get('[role="dialog"]').parent().click({ force: true })
    
    // Modal should be closed
    cy.get('[role="dialog"]').should('not.exist')
  })

  it('traps focus within modal', () => {
    cy.get('[data-form-slug]').first().click()
    cy.get('[role="dialog"]').should('be.visible')
    
    // Get all focusable elements
    cy.get('[role="dialog"]').within(() => {
      // Tab through form elements
      cy.focused().should('exist')
      cy.focused().tab()
      cy.focused().should('exist')
      
      // Focus should stay within modal
      cy.focused().parents('[role="dialog"]').should('exist')
    })
  })

  it('restores focus to trigger button after closing', () => {
    // Click button to open modal
    cy.get('[data-form-slug]').first().click()
    cy.get('[role="dialog"]').should('be.visible')
    
    // Close modal
    cy.get('[aria-label="Close modal"]').click()
    
    // Focus should return to the button
    cy.get('[data-form-slug]').first().should('have.focus')
  })

  it('shows loading state while submitting', () => {
    cy.intercept('POST', '**/api/popup-forms/submit', (req) => {
      req.reply((res) => {
        res.delay = 1000
        res.send({
          success: true,
          message: 'Form submitted successfully',
        })
      })
    }).as('submitForm')

    cy.get('[data-form-slug]').first().click()
    
    // Fill and submit form
    cy.get('input[type="text"]').first().type('John Doe')
    cy.get('input[type="email"]').first().type('john@example.com')
    cy.get('button[type="submit"]').click()
    
    // Button should be disabled and show loading state
    cy.get('button[type="submit"]').should('be.disabled')
    cy.contains(/submitting/i).should('be.visible')
  })

  it('handles submission errors gracefully', () => {
    cy.intercept('POST', '**/api/popup-forms/submit', {
      statusCode: 500,
      body: {
        error: {
          message: 'Server error',
        },
      },
    }).as('submitForm')

    cy.get('[data-form-slug]').first().click()
    
    // Fill and submit form
    cy.get('input[type="text"]').first().type('John Doe')
    cy.get('input[type="email"]').first().type('john@example.com')
    cy.get('button[type="submit"]').click()
    
    cy.wait('@submitForm')
    
    // Should show error message
    cy.get('[role="alert"]').should('be.visible')
  })

  it('clears field errors when user starts typing', () => {
    cy.get('[data-form-slug]').first().click()
    
    // Try to submit without filling required field
    cy.get('button[type="submit"]').click()
    
    // Should show error
    cy.get('[role="alert"]').should('be.visible')
    
    // Start typing in the field
    cy.get('input[type="text"]').first().type('J')
    
    // Error should be cleared for that field
    cy.get('input[type="text"]').first().siblings('[role="alert"]').should('not.exist')
  })

  it('prevents body scroll when modal is open', () => {
    cy.get('[data-form-slug]').first().click()
    cy.get('[role="dialog"]').should('be.visible')
    
    // Body should have overflow hidden
    cy.get('body').should('have.css', 'overflow', 'hidden')
    
    // Close modal
    cy.get('[aria-label="Close modal"]').click()
    
    // Body scroll should be restored
    cy.get('body').should('not.have.css', 'overflow', 'hidden')
  })
})
