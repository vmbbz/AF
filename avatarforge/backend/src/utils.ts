// Utility functions, e.g., error handlers, logging
export function logError(error: Error) {
  console.error(`[ERROR] ${error.stack}`);
  // Send to monitoring (e.g., Sentry in prod)
}
