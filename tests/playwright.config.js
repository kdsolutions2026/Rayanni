const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  use: { channel: process.env.BROWSER_CHANNEL || undefined },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1366, height: 768 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  workers: 2,
  reporter: 'list',
});
