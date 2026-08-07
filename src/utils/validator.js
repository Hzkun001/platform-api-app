const { BadRequestError } = require('./errors');

/**
 * Express middleware to validate req.query, req.body, or req.params against a Joi schema
 */
function validate(schema, source = 'query') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details.map((d) => d.message).join(', ');
      return next(new BadRequestError(`Validation error: ${message}`));
    }

    req[source] = value;
    next();
  };
}

module.exports = { validate };
