const { validateStandingData } = require('../utils/standingValidator');

const validateStanding = (req, res, next) => {
  const validation = validateStandingData(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors,
    });
  }

  next();
};

module.exports = { validateStanding };
