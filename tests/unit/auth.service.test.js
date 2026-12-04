jest.mock('../../src/repositories/user.repository', () => ({
  findForLogin: jest.fn(),
}));

jest.mock('../../src/security/password', () => ({
  matches: jest.fn(),
}));

const authService = require('../../src/services/auth.service');
const userRepository = require('../../src/repositories/user.repository');
const password = require('../../src/security/password');

describe('Auth service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('throws the same error for an unknown school ID', async () => {
    userRepository.findForLogin.mockResolvedValue(null);
    password.matches.mockResolvedValue(false);

    await expect(
      authService.login({
        school_id: 'UNKNOWN',
        password: 'WrongPassword123!',
      })
    ).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });
  });

  test('throws the same error for an incorrect password', async () => {
    userRepository.findForLogin.mockResolvedValue({
      user_id: 1,
      school_id: '2026-1001',
      password_hash: 'hashed-password',
    });
    password.matches.mockResolvedValue(false);

    await expect(
      authService.login({
        school_id: '2026-1001',
        password: 'WrongPassword123!',
      })
    ).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });
  });
});