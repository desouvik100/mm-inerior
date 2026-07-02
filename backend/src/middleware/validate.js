const { validationResult } = require('express-validator');

/**
 * Validation middleware — reads express-validator results from the request
 * and returns HTTP 422 with field-level error messages if any rules failed.
 *
 * Usage in routes:
 *   router.post('/', [...validationRules], validate, controller)
 *
 * 422 response shape:
 *   { message: "Validation failed", errors: { field: "first error message" } }
 */
const validate = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  // Map validation errors to { field: "first error message" }
  const errors = {};
  for (const error of result.array()) {
    const field = error.path ?? error.param;
    if (field && !(field in errors)) {
      errors[field] = error.msg;
    }
  }

  return res.status(422).json({ message: 'Validation failed', errors });
};

module.exports = validate;
