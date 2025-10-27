'use strict';

/**
 * popup-form controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::popup-form.popup-form', ({ strapi }) => ({
  /**
   * Custom action to handle form submissions
   */
  async submit(ctx) {
    const { slug, data } = ctx.request.body;

    if (!slug || !data) {
      return ctx.badRequest('Missing required fields: slug and data');
    }

    try {
      // Find the form by slug
      const forms = await strapi.entityService.findMany('api::popup-form.popup-form', {
        filters: { slug, enabled: true },
        publicationState: 'live',
      });

      if (!forms || forms.length === 0) {
        return ctx.notFound('Form not found or not enabled');
      }

      const form = forms[0];

      // Validate submitted data against form schema
      const validationErrors = validateFormData(data, form.fields);
      if (validationErrors.length > 0) {
        return ctx.badRequest('Validation failed', { errors: validationErrors });
      }

      // Create form submission entry
      const submission = await strapi.entityService.create(
        'api::form-submission.form-submission',
        {
          data: {
            formSlug: slug,
            data: data,
            userAgent: ctx.request.headers['user-agent'],
            ipAddress: ctx.request.ip,
          },
        }
      );

      // Send notification if integration target is configured
      if (form.integrationTarget) {
        await sendNotification(form, data, strapi);
      }

      return ctx.send({
        success: true,
        message: 'Form submitted successfully',
        submissionId: submission.id,
      });
    } catch (error) {
      strapi.log.error('Form submission error:', error);
      return ctx.internalServerError('An error occurred while processing your submission');
    }
  },
}));

/**
 * Validate form data against field schema
 */
function validateFormData(data, fieldsSchema) {
  const errors = [];
  
  if (!Array.isArray(fieldsSchema)) {
    return errors;
  }

  fieldsSchema.forEach(field => {
    const value = data[field.name];

    // Check required fields
    if (field.required && (!value || value.toString().trim() === '')) {
      errors.push({
        field: field.name,
        message: `${field.label} is required`,
      });
    }

    // Validate email format
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors.push({
          field: field.name,
          message: `${field.label} must be a valid email address`,
        });
      }
    }

    // Validate min/max length
    if (value && field.minLength && value.length < field.minLength) {
      errors.push({
        field: field.name,
        message: `${field.label} must be at least ${field.minLength} characters`,
      });
    }

    if (value && field.maxLength && value.length > field.maxLength) {
      errors.push({
        field: field.name,
        message: `${field.label} must not exceed ${field.maxLength} characters`,
      });
    }

    // Validate pattern if provided
    if (value && field.pattern) {
      const regex = new RegExp(field.pattern);
      if (!regex.test(value)) {
        errors.push({
          field: field.name,
          message: field.validationMessage || `${field.label} format is invalid`,
        });
      }
    }
  });

  return errors;
}

/**
 * Send notification (email or webhook)
 */
async function sendNotification(form, data, strapi) {
  const target = form.integrationTarget;

  // Check if it's an email
  if (target.includes('@')) {
    try {
      await strapi.plugins['email'].services.email.send({
        to: target,
        subject: `New form submission: ${form.title}`,
        text: `A new submission has been received for ${form.title}:\n\n${JSON.stringify(data, null, 2)}`,
        html: `<h2>New submission for ${form.title}</h2><pre>${JSON.stringify(data, null, 2)}</pre>`,
      });
    } catch (error) {
      strapi.log.error('Failed to send email notification:', error);
    }
  } else if (target.startsWith('http')) {
    // It's a webhook URL
    try {
      const fetch = require('node-fetch');
      await fetch(target, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formSlug: form.slug,
          formTitle: form.title,
          data: data,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (error) {
      strapi.log.error('Failed to send webhook notification:', error);
    }
  }
}
