const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    chromeWebSecurity: false,
  },
  env: {
    apiUrl: 'http://localhost:8000/api',
  },
})

// Environment configurations
const def = (cypressConfigEnv = process.env.CYPRESS_ENV || 'development') switch (cypressConfigEnv) {
  case "staging":
    return {
      ...config,
      baseUrl: 'https://staging.yourapp.com',
      env: {
        apiUrl: 'https://staging-api.yourapp.com/api',
      },
    };
  case "production":
    return {
      ...config,
      baseUrl: 'https://yourapp.com',
      env: {
        apiUrl: 'https://api.yourapp.com/api',
      },
    };
  default:
    return {
      ...config,
      baseUrl: 'http://localhost:3000',
      env: {
        apiUrl: 'http://localhost:8000/api',
      },
    };
  }
};