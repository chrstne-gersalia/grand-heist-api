const { param, body } = require('express-validator');

const idParam = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt(),
];

const questionIdParam = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt(),
  param('questionId')
    .isInt({ min: 1 })
    .withMessage('questionId must be a positive integer')
    .toInt(),
];

const choiceRules = [
  body('choices')
    .isArray({ min: 2, max: 4 })
    .withMessage('choices must contain between 2 and 4 items'),

  body('choices.*.choice_text')
    .trim()
    .notEmpty()
    .withMessage('choice_text is required')
    .isLength({ max: 120 })
    .withMessage('choice_text must not exceed 120 characters'),

  body('choices.*.is_correct')
    .isBoolean()
    .withMessage('is_correct must be true or false')
    .toBoolean(),
];

const createRules = [
  ...idParam,
  body('question_text')
    .trim()
    .notEmpty()
    .withMessage('question_text is required')
    .isLength({ max: 500 })
    .withMessage('question_text must not exceed 500 characters'),

  body('question_type')
    .isIn(['MULTIPLE_CHOICE', 'TRUE_FALSE'])
    .withMessage('question_type must be MULTIPLE_CHOICE or TRUE_FALSE'),

  body('time_limit_sec')
    .optional()
    .isInt({ min: 1, max: 32767 })
    .withMessage('time_limit_sec must be a positive integer')
    .toInt(),

  ...choiceRules,
];

const updateRules = [
  ...questionIdParam,

  body('question_text')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('question_text cannot be empty')
    .isLength({ max: 500 })
    .withMessage('question_text must not exceed 500 characters'),

  body('question_type')
    .optional()
    .isIn(['MULTIPLE_CHOICE', 'TRUE_FALSE'])
    .withMessage('question_type must be MULTIPLE_CHOICE or TRUE_FALSE'),

  body('time_limit_sec')
    .optional()
    .isInt({ min: 1, max: 32767 })
    .withMessage('time_limit_sec must be a positive integer')
    .toInt(),

  body('choices')
    .optional()
    .isArray({ min: 2, max: 4 })
    .withMessage('choices must contain between 2 and 4 items'),

  body('choices.*.choice_text')
    .if(body('choices').exists())
    .trim()
    .notEmpty()
    .withMessage('choice_text is required')
    .isLength({ max: 120 })
    .withMessage('choice_text must not exceed 120 characters'),

  body('choices.*.is_correct')
    .if(body('choices').exists())
    .isBoolean()
    .withMessage('is_correct must be true or false')
    .toBoolean(),
];
module.exports = {
  idParam,
  questionIdParam,
  createRules,
  updateRules,
};