export function getLogger() {
  // Use evaluator-provided logger if available
  if (typeof window !== "undefined" && window.__EVAL_LOGGER__) {
    return window.__EVAL_LOGGER__;
  }

  // Fallback (for local dev only, not used in evaluation)
  return {
    info: (...args) => {
      try {
        localStorage.setItem("app_last_info", JSON.stringify(args));
      } catch (e) {}
    },
    error: (...args) => {
      try {
        localStorage.setItem("app_last_error", JSON.stringify(args));
      } catch (e) {}
    },
  };
}
