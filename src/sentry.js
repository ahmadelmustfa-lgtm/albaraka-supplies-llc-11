'use strict';

const Sentry = require('@sentry/node');

function init(app) {
  if (!process.env.SENTRY_DSN) return;

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? 'development',
    tracesSampleRate: 1.0,
    integrations: [
      Sentry.httpIntegration(),
      Sentry.expressIntegration({ app }),
    ],
  });
}

// Must be registered AFTER all routes.
function errorHandler() {
  return Sentry.expressErrorHandler();
}

module.exports = { init, errorHandler };
