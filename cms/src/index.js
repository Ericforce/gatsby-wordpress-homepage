'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // Set up public permissions for read operations
    const publicRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({
        where: { type: 'public' },
      });

    if (publicRole) {
      const publicPermissions = [
        // Homepage
        { action: 'api::homepage.homepage.find', enabled: true },
        // About
        { action: 'api::about.about.find', enabled: true },
        // Global Settings
        { action: 'api::global-setting.global-setting.find', enabled: true },
        // Pages
        { action: 'api::page.page.find', enabled: true },
        { action: 'api::page.page.findOne', enabled: true },
        // Blog Posts
        { action: 'api::blog-post.blog-post.find', enabled: true },
        { action: 'api::blog-post.blog-post.findOne', enabled: true },
        // Categories
        { action: 'api::category.category.find', enabled: true },
        { action: 'api::category.category.findOne', enabled: true },
        // Authors
        { action: 'api::author.author.find', enabled: true },
        { action: 'api::author.author.findOne', enabled: true },
      ];

      for (const permission of publicPermissions) {
        const existingPermission = await strapi
          .query('plugin::users-permissions.permission')
          .findOne({
            where: {
              action: permission.action,
              role: publicRole.id,
            },
          });

        if (existingPermission) {
          await strapi
            .query('plugin::users-permissions.permission')
            .update({
              where: { id: existingPermission.id },
              data: { enabled: permission.enabled },
            });
        }
      }
    }
  },
};
