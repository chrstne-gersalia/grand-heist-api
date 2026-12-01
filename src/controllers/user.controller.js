const { matchedData } = require('express-validator');
const userRepository = require('../repositories/user.repository');
const { conflict, notFound } = require('../errors/app-error');
const { toJson } = require('./auth.controller');

async function list(req, res) {
  const users = await userRepository.findAll();

  return res.status(200).json({
    users: users.map(toJson),
  });
}

async function updateRole(req, res) {
  const { role } = matchedData(req, { locations: ['body'] });
  const target = await userRepository.findById(req.params.id);

  if (!target) {
    throw notFound('USER_NOT_FOUND', 'User not found.');
  }

  if (String(target.user_id) === String(req.user.user_id)) {
    throw conflict(
      'CANNOT_CHANGE_OWN_ROLE',
      'An admin cannot change their own role.'
    );
  }

  await userRepository.update(target, { role });

  return res.status(200).json({ user: toJson(target) });
}

module.exports = { list, updateRole };