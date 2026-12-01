const { body } = require('express-validator');

const registerRules = [
  body('school_id')
    .exists().withMessage('School ID is required.')
    .bail()
    .isString().withMessage('School ID must be text.')
    .bail()
    .matches(/^\d{4}-\d{4}$/).withMessage('School ID must use the format YYYY-####.'),

  body('full_name')
    .exists().withMessage('Full name is required.')
    .bail()
    .isString().withMessage('Full name must be text.')
    .bail()
    .trim()
    .notEmpty().withMessage('Full name is required.'),

  body('email')
    .exists().withMessage('Email is required.')
    .bail()
    .isString().withMessage('Email must be text.')
    .bail()
    .trim()
    .isEmail().withMessage('Email must be valid.'),

  body('password')
    .exists().withMessage('Password is required.')
    .bail()
    .isString().withMessage('Password must be text.')
    .bail()
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters.')
    .bail()
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage('Password must contain a letter and a number.'),
];

const loginRules = [
  body('school_id')
    .exists().withMessage('School ID is required.')
    .bail()
    .isString().withMessage('School ID must be text.'),

  body('password')
    .exists().withMessage('Password is required.')
    .bail()
    .isString().withMessage('Password must be text.'),
];

const roleRules = [
  body('role')
    .exists().withMessage('Role is required.')
    .bail()
    .isString().withMessage('Role must be text.')
    .bail()
    .isIn(['PLAYER', 'HOST', 'ADMIN'])
    .withMessage('Role must be PLAYER, HOST, or ADMIN.'),
];

module.exports = {
  registerRules,
  loginRules,
  roleRules,
};