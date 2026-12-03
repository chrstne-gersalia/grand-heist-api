const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');

function toJson(question) {
  return {
    id: question.question_id,
    set_id: question.set_id,
    question_text: question.question_text,
    question_type: question.question_type,
    correct_index: question.correct_index,
    time_limit_sec: question.time_limit_sec,
    choices: (question.QuestionChoices || []).map((choice) => ({
      choice_index: choice.choice_index,
      choice_text: choice.choice_text,
    })),
  };
}

async function list(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questions = await questionService.list(id, req.user);

  res.status(200).json({
    data: questions.map(toJson),
  });
}

async function create(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });

  const question = await questionService.create(id, data, req.user);

  const savedQuestion = await questionService.list(id, req.user);
  const result = savedQuestion.find(
    (item) => item.question_id === question.question_id
  );

  res.status(201).json(toJson(result));
}

async function update(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });

  await questionService.update(id, questionId, changes, req.user);

  const questions = await questionService.list(id, req.user);
  const question = questions.find(
    (item) => item.question_id === questionId
  );

  res.status(200).json(toJson(question));
}

async function remove(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });

  await questionService.remove(id, questionId, req.user);

  res.status(204).end();
}

module.exports = { list, create, update, remove };