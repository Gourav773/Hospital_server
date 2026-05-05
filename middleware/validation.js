const { body, validationResult } = require('express-validator');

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

// Common validation rules
const validateEmail = () => body('email').isEmail().normalizeEmail();
const validatePassword = () => body('password').isLength({ min: 8 });
const validatePhoneNumber = () => body('phone').matches(/^[0-9\+\-\s()]{10,}$/);

// Auth validation
const validateRegister = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  validateEmail().withMessage('Valid email is required'),
  validatePassword().withMessage('Password must be at least 8 characters'),
  body('phone').optional().matches(/^[0-9\+\-\s()]{10,}$/).withMessage('Valid phone number required'),
  handleValidationErrors
];

const validateLogin = [
  validateEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

// User validation
const validateUserUpdate = [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('phone').optional().matches(/^[0-9\+\-\s()]{10,}$/),
  handleValidationErrors
];

// Doctor validation
const validateDoctorCreate = [
  body('userId').isInt().withMessage('Valid user ID required'),
  body('specialization').trim().notEmpty().withMessage('Specialization is required'),
  body('licenseNumber').trim().notEmpty().withMessage('License number is required'),
  body('yearsOfExperience').optional().isInt(),
  body('consultationFee').optional().isDecimal(),
  handleValidationErrors
];

// Patient validation
const validatePatientCreate = [
  body('userId').isInt().withMessage('Valid user ID required'),
  body('dateOfBirth').isISO8601().withMessage('Valid date of birth required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Valid gender required'),
  body('bloodGroup').optional().isIn(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']),
  handleValidationErrors
];

// Lab test validation
const validateLabTestCreate = [
  body('testName').trim().notEmpty().withMessage('Test name is required'),
  body('testCode').trim().notEmpty().withMessage('Test code is required'),
  body('cost').isDecimal().withMessage('Valid cost required'),
  handleValidationErrors
];

// Treatment validation
const validateTreatmentCreate = [
  body('patientId').isInt().withMessage('Valid patient ID required'),
  body('doctorId').isInt().withMessage('Valid doctor ID required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateUserUpdate,
  validateDoctorCreate,
  validatePatientCreate,
  validateLabTestCreate,
  validateTreatmentCreate
};
