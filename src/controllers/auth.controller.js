const { matchedData } = require('express-validator');
const authService = require('../services/auth.service');
const token = require('../security/token');
const env = require('../config/env');
const { conflict } = require('../errors/app-error');

function toJson(user) {
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    username: user.username,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  };
}

function isUniqueConstraintError(error) {
  return error.name === 'SequelizeUniqueConstraintError';
}

async function register(req, res) {
  const data = matchedData(req, { locations: ['body'] });

  try {
    const user = await authService.register(data);
    return res.status(201).json({ user: toJson(user) });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const fields = Object.keys(error.fields || {});

      if (fields.includes('school_id')) {
        throw conflict(
          'SCHOOL_ID_TAKEN',
          'That school ID is already registered.'
        );
      }

      if (fields.includes('email')) {
        throw conflict(
          'EMAIL_TAKEN',
          'That email is already registered.'
        );
      }
    }

    throw error;
  }
}

async function login(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const user = await authService.login(data);
  const accessToken = token.issue(user);

  return res.status(200).json({
    token: accessToken,
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user: toJson(user),
  });
}

function me(req, res) {
  return res.status(200).json({ user: toJson(req.user) });
}

module.exports = { toJson, register, login, me };