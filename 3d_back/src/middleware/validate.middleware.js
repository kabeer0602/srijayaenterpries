const { AppError } = require('./error.middleware');

/**
 * Flexible payload validation middleware
 * @param {object} schema - Object describing field constraints
 * Example schema:
 * {
 *   body: {
 *     email: { required: true, type: 'email' },
 *     password: { required: true, minLength: 6 }
 *   }
 * }
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = {};

    ['body', 'query', 'params'].forEach((target) => {
      if (!schema[target]) return;

      const rules = schema[target];
      const data = req[target] || {};

      for (const [field, rule] of Object.entries(rules)) {
        const val = data[field];

        // Check required
        if (rule.required && (val === undefined || val === null || val === '')) {
          errors[field] = `${field} is required.`;
          continue;
        }

        if (val !== undefined && val !== null && val !== '') {
          // Email validation
          if (rule.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(String(val).toLowerCase())) {
              errors[field] = `${field} must be a valid email address.`;
            }
          }

          // Min length
          if (rule.minLength && String(val).length < rule.minLength) {
            errors[field] = `${field} must be at least ${rule.minLength} characters long.`;
          }

          // Enum check
          if (rule.enum && !rule.enum.includes(val)) {
            errors[field] = `${field} must be one of: ${rule.enum.join(', ')}.`;
          }

          // Number check
          if (rule.type === 'number' && isNaN(Number(val))) {
            errors[field] = `${field} must be a valid number.`;
          }

          if (rule.min !== undefined && Number(val) < rule.min) {
            errors[field] = `${field} must be at least ${rule.min}.`;
          }
        }
      }
    });

    if (Object.keys(errors).length > 0) {
      return next(new AppError('Validation failed. Please check your request parameters.', 422, errors));
    }

    next();
  };
}

module.exports = {
  validate,
};
