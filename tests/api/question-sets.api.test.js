const { app, request, bearer } = require('../setup/helpers');
const { sequelize, QuestionSet } = require('../../src/models');

let hostToken;
let otherHostToken;
let playerToken;
let frozenSetId;
let createdSetId;

const uniqueTitle = () => `Test Set ${Date.now()}-${Math.floor(Math.random() * 10000)}`;

afterAll(async () => {
  await sequelize.close();
});

beforeAll(async () => {
  hostToken = await bearer('2026-1001');
  otherHostToken = await bearer('2026-1007');
  playerToken = await bearer('2026-1002');

  const frozenSet = await QuestionSet.findOne({
    where: { title: 'General Knowledge Challenge' },
  });

  if (!frozenSet) {
    throw new Error('Seeded General Knowledge Challenge was not found.');
  }

  frozenSetId = frozenSet.set_id;
});

describe('Question Sets API', () => {
  test('GET /question-sets lists the host question sets', async () => {
    const res = await request(app)
      .get('/api/v1/question-sets')
      .set('Authorization', hostToken);

    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.meta).toBeDefined();
  });

  test('GET /question-sets/:id returns a question set', async () => {
    const res = await request(app)
      .get(`/api/v1/question-sets/${frozenSetId}?include=questions`)
      .set('Authorization', hostToken);

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('General Knowledge Challenge');
  });

  test('POST /question-sets creates a question set', async () => {
    const res = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', hostToken)
      .send({ title: uniqueTitle() });

    expect(res.status).toBe(201);
    expect(res.body.title).toBeDefined();
    expect(res.body.host_id).toBeDefined();

    createdSetId = res.body.id || res.body.set_id;
  });

  test('POST /question-sets rejects an invalid title', async () => {
    const res = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', hostToken)
      .send({ title: 'AB' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('GET /question-sets/:id returns 404 for an unknown set', async () => {
    const res = await request(app)
      .get('/api/v1/question-sets/999999999')
      .set('Authorization', hostToken);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('QUESTION_SET_NOT_FOUND');
  });

  test('GET /question-sets/:id rejects another host', async () => {
    const res = await request(app)
      .get(`/api/v1/question-sets/${frozenSetId}`)
      .set('Authorization', otherHostToken);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('GET /question-sets rejects a PLAYER account', async () => {
    const res = await request(app)
      .get('/api/v1/question-sets')
      .set('Authorization', playerToken);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('PATCH /question-sets/:id rejects a frozen question set', async () => {
    const res = await request(app)
      .patch(`/api/v1/question-sets/${frozenSetId}`)
      .set('Authorization', hostToken)
      .send({ title: uniqueTitle() });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('QUESTION_SET_FROZEN');
  });

  test('PATCH /question-sets/:id updates a new question set', async () => {
    const created = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', hostToken)
      .send({ title: uniqueTitle() });

    expect(created.status).toBe(201);

    const id = created.body.id || created.body.set_id;

    const res = await request(app)
      .patch(`/api/v1/question-sets/${id}`)
      .set('Authorization', hostToken)
      .send({ title: uniqueTitle() });

    expect(res.status).toBe(200);
  });

  test('DELETE /question-sets/:id removes a new question set', async () => {
    const created = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', hostToken)
      .send({ title: uniqueTitle() });

    expect(created.status).toBe(201);

    const id = created.body.id || created.body.set_id;

    const res = await request(app)
      .delete(`/api/v1/question-sets/${id}`)
      .set('Authorization', hostToken);

    expect(res.status).toBe(204);
  });

  test('GET /question-sets rejects missing authentication', async () => {
    const res = await request(app).get('/api/v1/question-sets');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });
});
