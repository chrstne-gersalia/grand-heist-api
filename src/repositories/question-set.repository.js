const { Op } = require('sequelize');
const { toOffset } = require('../utils/paginate');
const { QuestionSet, Question, QuestionChoice } = require('../models');

function findAll() {
  return QuestionSet.findAll({ order: [['set_id', 'ASC']] });
}

function findAllByHost(hostId, {
  page = 1,
  limit = 10,
  sort = 'set_id',
  order = 'asc',
  q,
} = {}) {
  const where = { host_id: hostId };

  if (q) {
    where.title = { [Op.iLike]: `%${q}%` };
  }

  return QuestionSet.findAndCountAll({
    where,
    order: [[sort, order.toUpperCase()]],
    ...toOffset({ page, limit }),
  });
}

function findById(id, { includeQuestions = false } = {}) {
  const options = {};

  if (includeQuestions) {
    options.include = [
      {
        model: Question,
        include: [QuestionChoice],
      },
    ];
  }

  return QuestionSet.findByPk(id, options);
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { findAll, findAllByHost, findById, create, update, remove };