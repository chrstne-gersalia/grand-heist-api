
jest.mock('../../src/models', () => ({
  sequelize: {
    transaction: jest.fn(),
  },
}));

jest.mock('../../src/repositories/session.repository', () => ({
  findByCode: jest.fn(),
}));

jest.mock('../../src/repositories/question.repository', () => ({
  findByPositionForAnswer: jest.fn(),
}));

jest.mock('../../src/repositories/player.repository', () => ({
  findSeat: jest.fn(),
  addScore: jest.fn(),
}));

jest.mock('../../src/repositories/answer.repository', () => ({
  create: jest.fn(),
}));

const gameplayService = require('../../src/services/gameplay.service');
const { sequelize } = require('../../src/models');
const sessionRepository = require('../../src/repositories/session.repository');
const playerRepository = require('../../src/repositories/player.repository');
const answerRepository = require('../../src/repositories/answer.repository');

describe('Gameplay service', () => {
  describe('pointsFor', () => {
    const question = { time_limit_sec: 60 };

    test('returns full points at 0 ms', () => {
      expect(gameplayService.pointsFor(question, true, 0)).toBe(1000);
    });

    test('returns 500 points at the time limit', () => {
      expect(gameplayService.pointsFor(question, true, 60000)).toBe(500);
    });

    test('returns 750 points halfway through the time limit', () => {
      expect(gameplayService.pointsFor(question, true, 30000)).toBe(750);
    });

    test('returns 0 for a wrong answer', () => {
      expect(gameplayService.pointsFor(question, false, 0)).toBe(0);
    });

    test('returns 0 when 1 ms late', () => {
      expect(gameplayService.pointsFor(question, true, 60001)).toBe(0);
    });
  });

  describe('submitAnswer', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test('refuses an answer when the player is not seated', async () => {
      const session = {
        session_id: 1,
        status: 'playing',
      };

      const transaction = {
        LOCK: { UPDATE: 'UPDATE' },
      };

      sequelize.transaction.mockImplementation(
        async (callback) => callback(transaction)
      );

      sessionRepository.findByCode.mockResolvedValue(session);
      playerRepository.findSeat.mockResolvedValue(null);

      await expect(
        gameplayService.submitAnswer(
          '123456',
          { user_id: 10 },
          { question_id: 1, choice_index: 0 }
        )
      ).rejects.toMatchObject({
        status: 403,
      });

      expect(answerRepository.create).not.toHaveBeenCalled();
    });
  });
});
