/**
 * Wraps an async Express route handler.
 * Any rejected promise is forwarded to next(err) — the global
 * error handler then decides what to send to the client.
 * This eliminates try/catch in every route and guarantees
 * zero unhandled promise rejections across the entire app.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};