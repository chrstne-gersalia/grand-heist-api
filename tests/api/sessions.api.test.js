const { sequelize, QuestionSet, User } = require('../../src/models');
const { request, bearer } = require('../setup/helpers');

describe('Sessions and Players API', () => {
  let hostToken;
  let playerToken;
  let endedPlayerToken;
  let questionSetId;
  let sessionCode;

  beforeAll(async () => {
    hostToken = await bearer('2026-1001');
    playerToken = await bearer('2026-1002');

    await User.update({ role: 'player' }, { where: { school_id: '2026-1006' } });
    endedPlayerToken = await bearer('2026-1006');

    const questionSet = await QuestionSet.findOne({
      where: { title: 'General Knowledge Challenge' },
    });

    questionSetId = questionSet.set_id;

    const created = await request(sequelize.options?.host ? require('../../src/app') : require('../../src/app'))
      .post('/api/v1/sessions')
      .set('Authorization', hostToken)
      .send({ set_id: questionSetId });

    if (created.status !== 201) {
      throw new Error(`Session setup failed: ${JSON.stringify(created.body)}`);
    }

    sessionCode = created.body.code;
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test('POST /sessions creates a session', async () => {
    const res = await request(require('../../src/app'))
      .post('/api/v1/sessions')
      .set('Authorization', hostToken)
      .send({ set_id: questionSetId });

    expect(res.status).toBe(201);
    expect(res.body.code).toMatch(/^[1-9][0-9]{5}$/);
    expect(res.body.status).toBe('waiting');
  });

  test('POST /sessions rejects a missing question set', async () => {
    const res = await request(require('../../src/app'))
      .post('/api/v1/sessions')
      .set('Authorization', hostToken)
      .send({ set_id: 999999 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('QUESTION_SET_NOT_FOUND');
  });

  test('POST /sessions rejects missing authentication', async () => {
    const res = await request(require('../../src/app'))
      .post('/api/v1/sessions')
      .send({ set_id: questionSetId });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  test('GET /sessions/:code returns a session', async () => {
    const res = await request(require('../../src/app'))
      .get(`/api/v1/sessions/${sessionCode}`);

    expect(res.status).toBe(200);
    expect(res.body.code).toBe(sessionCode);
    expect(res.body.status).toBe('waiting');
  });

  test('GET /sessions/:code returns 404 for an unknown session', async () => {
    const res = await request(require('../../src/app'))
      .get('/api/v1/sessions/999999');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('SESSION_NOT_FOUND');
  });

  test('GET /sessions/:code/leaderboard returns the leaderboard', async () => {
    const res = await request(require('../../src/app'))
      .get(`/api/v1/sessions/${sessionCode}/leaderboard`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.leaderboard)).toBe(true);
  });

  test('POST /sessions/:code/players allows a PLAYER to join', async () => {
    const res = await request(require('../../src/app'))
      .post(`/api/v1/sessions/${sessionCode}/players`)
      .set('Authorization', playerToken)
      .send({ nickname: 'TestPlayer' });

    expect(res.status).toBe(201);
    expect(res.body.nickname).toBe('TestPlayer');
    expect(res.body.rejoined).toBe(false);
  });

  test('POST /sessions/:code/players allows a player to rejoin', async () => {
    const res = await request(require('../../src/app'))
      .post(`/api/v1/sessions/${sessionCode}/players`)
      .set('Authorization', playerToken)
      .send({ nickname: 'TestPlayer' });

    expect(res.status).toBe(200);
    expect(res.body.rejoined).toBe(true);
  });

  test('POST /sessions/:code/players rejects a HOST account', async () => {
    const res = await request(require('../../src/app'))
      .post(`/api/v1/sessions/${sessionCode}/players`)
      .set('Authorization', hostToken)
      .send({ nickname: 'HostPlayer' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('POST /sessions/:code/players rejects an invalid nickname', async () => {
    const res = await request(require('../../src/app'))
      .post(`/api/v1/sessions/${sessionCode}/players`)
      .set('Authorization', playerToken)
      .send({ nickname: 'A' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('GET /sessions/:code/players returns the players', async () => {
    const res = await request(require('../../src/app'))
      .get(`/api/v1/sessions/${sessionCode}/players`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.players)).toBe(true);
    expect(res.body.players.some((player) => player.nickname === 'TestPlayer')).toBe(true);
  });

  test('POST /sessions/:code/players rejects joining an ended session', async () => {
    const res = await request(require('../../src/app'))
      .post('/api/v1/sessions/583721/players')
      .set('Authorization', endedPlayerToken)
      .send({ nickname: 'LatePlayer' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SESSION_ENDED');
  });

  test('PATCH /sessions/:code starts a session', async () => {
    const res = await request(require('../../src/app'))
      .patch(`/api/v1/sessions/${sessionCode}`)
      .set('Authorization', hostToken)
      .send({ status: 'playing' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('playing');
  });

  test('PATCH /sessions/:code rejects an invalid status transition', async () => {
    const res = await request(require('../../src/app'))
      .patch(`/api/v1/sessions/${sessionCode}`)
      .set('Authorization', hostToken)
      .send({ status: 'playing' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_SESSION_STATUS_TRANSITION');
  });
});

