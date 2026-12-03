const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

// What a client is allowed to see of a question set.
function toJson(questionSet, includeQuestions = false) {
  const result = {
    id: questionSet.set_id,
    title: questionSet.title,
    picture: questionSet.picture,
    host_id: questionSet.host_id,
    created_at: questionSet.created_at,
  };

  if (includeQuestions) {
    result.questions = (questionSet.Questions || []).map((question) => ({
      id: question.question_id,
      question_text: question.question_text,
      question_type: question.question_type,
      correct_index: question.correct_index,
      time_limit_sec: question.time_limit_sec,
      choices: (question.QuestionChoices || []).map((choice) => ({
        choice_index: choice.choice_index,
        choice_text: choice.choice_text,
      })),
    }));
  }

  return result;
}

async function list(req, res) {
  const options = matchedData(req, { locations: ['query'] });
  const { page = 1, limit = 10 } = options;

  const { rows, count } = await questionSetService.list(req.user, options);

  res.status(200).json(
    envelope(rows.map(toJson), count, { page, limit })
  );
}

async function get(req, res) {
  const { id } = matchedData(req);
  const includeQuestions = req.query.include === 'questions';

  const questionSet = await questionSetService.get(
    id,
    req.user,
    { includeQuestions }
  );

  res.status(200).json(toJson(questionSet, includeQuestions));
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req);
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });

  const questionSet = await questionSetService.uploadCover(
    id,
    req.file.filename,
    req.user
  );

  res.status(200).json({
    id: questionSet.set_id,
    picture: questionSet.picture,
  });
}

module.exports = { list, get, create, update, remove, uploadCover  };