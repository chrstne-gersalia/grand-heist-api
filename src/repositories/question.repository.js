const { Question, QuestionChoice } = require('../models');

function findAllBySetId(setId) {
  return Question.findAll({
    where: { set_id: setId },
    include: [QuestionChoice],
    order: [['question_id', 'ASC']],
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
  findById,
  create,
  update,
  remove,
};