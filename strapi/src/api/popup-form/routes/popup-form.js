'use strict';

/**
 * popup-form router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

const defaultRouter = createCoreRouter('api::popup-form.popup-form');

const customRoutes = [
  {
    method: 'POST',
    path: '/popup-forms/submit',
    handler: 'popup-form.submit',
    config: {
      auth: false,
      policies: [],
      middlewares: [],
    },
  },
];

module.exports = {
  routes: [
    ...customRoutes,
    ...defaultRouter.routes,
  ],
};
