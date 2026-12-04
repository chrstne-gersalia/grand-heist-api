jest.mock('../../src/repositories/question.repository', () => ({
  create: jest.fn(),
}));

jest.mock('../../src/services/question-set.service', () => ({
  get: jest.fn(),
}));

jest.mock('../../src/repositories/session.repository', () => ({
  existsBySetId: jest.fn(),
}));

const questionService = require('../../src/services/question.service');
const questionRepository = require('../../src/repositories/question.repository');
const questionSetService = require('../../src/services/question-set.service');
const sessionRepository = require('../../src/repositories/session.repository');

describe('Question service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('rejects two correct choices with a 400 error', async () => {
    questionSetService.get.mockResolvedValue({ set_id: 1 });
    sessionRepository.existsBySetId.mockResolvedValue(false);

    await expect(
      questionService.create(
        1,
        {
          question_text: 'Sample question?',
          difficulty: 'easy',
          time_limit_sec: 60,
          choices: [
            { choice_text: 'Choice A', is_correct: true },
            { choice_text: 'Choice B', is_correct: true },
          ],
        },
        { user_id: 10 }
      )
    ).rejects.toMatchObject({
      status: 400,
      code: 'INVALID_CORRECT_CHOICE',
    });

    expect(questionRepository.create).not.toHaveBeenCalled();
  });
});