const { body, param, query } = require('express-validator');

// Hub Contract rule 5: a join code is six digits and does not start with 0.
const codeParam = param('code')
  .matches(/^[1-9][0-9]{5}$/).withMessage('the join code must be six digits');

const createRules = [
  body('set_id')
    .exists().withMessage('set_id is required')
    .bail()
    .isInt({ min: 1 }).withMessage('set_id must be a positive whole number')
    .toInt(),
];

const statusRules = [
  codeParam,
  body('status')
    .optional()
    .isIn(['playing', 'ended'])
    .withMessage('status must be playing or ended'),
  body('current_position')
    .optional()
    .isInt({ min: 1 })
    .withMessage('current_position must be a positive whole number')
    .toInt(),
  body().custom((value) => {
    if (value.status === undefined && value.current_position === undefined) {
      throw new Error('status or current_position is required');
    }
    return true;
  }),
];

const joinRules = [                                  // nickname VARCHAR(24) NOT NULL
  codeParam,
  body('nickname')
    .exists().withMessage('nickname is required')
    .bail()
    .isString().withMessage('nickname must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 24 }).withMessage('nickname must be 2 to 24 characters long'),
];

const answerRules = [
  codeParam,
  body('question_id')
    .exists().withMessage('question_id is required')
    .bail()
    .isInt({ min: 1 }).withMessage('question_id must be a positive whole number')
    .toInt(),
  body('choice_index')
    .exists().withMessage('choice_index is required')
    .bail()
    .isInt({ min: 0 }).withMessage('choice_index must be zero or higher')
    .toInt(),
];

const leaderboardRules = [
  codeParam,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100')
    .toInt(),
];

module.exports = { codeParam, createRules, statusRules, joinRules, answerRules, leaderboardRules,
};