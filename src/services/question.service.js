const questionRepository = require('../repositories/question.repository');
const questionSetService = require('./question-set.service');
const sessionRepository = require('../repositories/session.repository');
const { badRequest, conflict, notFound } = require('../errors/app-error');

async function checkSet(setId, user) {
  const questionSet = await questionSetService.get(setId, user);

  const used = await sessionRepository.existsBySetId(setId);

  if (used) {
    throw conflict(
      'QUESTION_SET_FROZEN',
      'This question set can no longer be modified because it has been used by a game.'
    );
  }

  return questionSet;
}

function validateChoices(choices) {
  if (!Array.isArray(choices) || choices.length < 2 || choices.length > 4) {
    throw badRequest(
      'INVALID_CHOICES',
      'A question must have between 2 and 4 choices.'
    );
  }

  const correctChoices = choices.filter((choice) => choice.is_correct === true);

  if (correctChoices.length !== 1) {
    throw badRequest(
      'INVALID_CORRECT_CHOICE',
      'A question must have exactly one correct choice.'
    );
  }

  return choices.findIndex((choice) => choice.is_correct === true);
}

async function list(setId, user) {
  await questionSetService.get(setId, user);
  return questionRepository.findAllBySetId(setId);
}

async function create(setId, data, user) {
  await checkSet(setId, user);

  const correctIndex = validateChoices(data.choices);

  const { choices, ...questionData } = data;

  return questionRepository.create(
    {
      ...questionData,
      set_id: setId,
      correct_index: correctIndex,
    },
    choices
  );
}

async function update(setId, questionId, data, user) {
  await checkSet(setId, user);

  const question = await questionRepository.findById(questionId, setId);

  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId}.`);
  }

  const { choices, ...questionChanges } = data;

  if (choices) {
    questionChanges.correct_index = validateChoices(choices);
  }

  return questionRepository.update(question, questionChanges, choices);
}

async function remove(setId, questionId, user) {
  await checkSet(setId, user);

  const question = await questionRepository.findById(questionId, setId);

  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId}.`);
  }

  await questionRepository.remove(question);
}

module.exports = {
  list,
  create,
  update,
  remove,
};