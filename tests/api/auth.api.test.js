const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

describe('Auth API', () => {
  const uniqueId = `${Date.now()}`.slice(-4);
  const schoolId = `2099-${uniqueId}`;
  const email = `test-${uniqueId}@example.com`;
  const userPassword = 'TestPass123';

  test('POST /auth/register creates a PLAYER account', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: schoolId,
        full_name: 'API Test User',
        email,
        password: userPassword,
      });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('PLAYER');
    expect(res.body.user.school_id).toBe(schoolId);
    expect(res.body.user.password_hash).toBeUndefined();
  });

  test('POST /auth/register rejects a duplicate school ID', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: schoolId,
        full_name: 'Duplicate User',
        email: `duplicate-${uniqueId}@example.com`,
        password: userPassword,
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SCHOOL_ID_TAKEN');
  });

  test('POST /auth/register rejects invalid input', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: 'invalid',
        full_name: '',
        email: 'invalid-email',
        password: 'weak',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('POST /auth/login rejects incorrect credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        school_id: schoolId,
        password: 'WrongPass123',
      });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  test('POST /auth/login rejects missing credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('POST /auth/login returns a Bearer token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        school_id: schoolId,
        password: userPassword,
      });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.token_type).toBe('Bearer');
  });

  test('GET /auth/me returns the authenticated user', async () => {
  const login = await request(app)
    .post('/api/v1/auth/login')
    .send({
      school_id: schoolId,
      password: userPassword,
    });

  expect(login.status).toBe(200);

  const res = await request(app)
    .get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${login.body.token}`);

  expect(res.status).toBe(200);
  expect(res.body.user.school_id).toBe(schoolId);
});

  test('GET /auth/me rejects missing authentication', async () => {
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });
});