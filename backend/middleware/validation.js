const { validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

const userValidationRules = () => {
  return [
    // Add your validation rules here using express-validator
  ];
};

const courseValidationRules = () => {
  return [
    // Add your validation rules here
  ];
};

module.exports = {
  handleValidationErrors,
  userValidationRules,
  courseValidationRules
};