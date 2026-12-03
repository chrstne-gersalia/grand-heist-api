const { Question, QuestionChoice } = require('../models');

function findAllBySetId(setId) {
  return Question.findAll({
    where: { set_id: setId },
    include: [QuestionChoice],
    order: [['question_id', 'ASC']],
  });
}

function countBySetId(setId) {
    return Question.count({
      where: { set_id: setId },
    });
  }

function findByPosition(setId, position) {
  return Question.findOne({
    where: { set_id: setId },
    attributes: [
      'question_id',
      'set_id',
      'question_text',
      'question_type',
      'time_limit_sec',
    ],
    include: [
      {
        model: QuestionChoice,
        attributes: ['choice_index', 'choice_text'],
      },
    ],
    order: [['question_id', 'ASC']],
    offset: position - 1,
  });
}

function findByPositionForAnswer(setId, position, options = {}) {
    return Question.findOne({
      where: { set_id: setId },
      include: [QuestionChoice],
      order: [['question_id', 'ASC']],
      offset: position - 1,
      ...options,
    });
  }

function findById(questionId, setId) {
  return Question.findOne({
    where: { question_id: questionId, set_id: setId },
    include: [QuestionChoice],
  });
}

async function create(data, choices) {
  const { sequelize } = require('../models');

  return sequelize.transaction(async (t) => {
    const question = await Question.create(data, {
      transaction: t,
    });

    const choiceRows = choices.map((choice, index) => ({
      question_id: question.question_id,
      choice_index: index,
      choice_text: choice.choice_text,
    }));

    await QuestionChoice.bulkCreate(choiceRows, {
      transaction: t,
    });

    return question;
  });
}

async function update(question, changes, choices) {
  const { sequelize } = require('../models');

  return sequelize.transaction(async (t) => {
    await question.update(changes, {
      transaction: t,
    });

    if (choices) {
      await QuestionChoice.destroy({
        where: { question_id: question.question_id },
        transaction: t,
      });

      const choiceRows = choices.map((choice, index) => ({
        question_id: question.question_id,
        choice_index: index,
        choice_text: choice.choice_text,
      }));

      await QuestionChoice.bulkCreate(choiceRows, {
        transaction: t,
      });
    }

    return question;
  });
}

async function remove(question) {
  const { sequelize } = require('../models');

  return sequelize.transaction(async (t) => {
    await QuestionChoice.destroy({
      where: { question_id: question.question_id },
      transaction: t,
    });

    await question.destroy({
      transaction: t,
    });
  });
}

module.exports = {
  findAllBySetId,
  countBySetId,
  findById,
  findByPosition,
  findByPositionForAnswer,
  create,
  update,
  remove,
};