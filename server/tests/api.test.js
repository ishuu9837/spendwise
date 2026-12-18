const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
let db, api, token, other;
const credentials = { email: 'alice@example.com', password: 'secret123' };
const today = new Date().toISOString().slice(0, 10);
const item = {
  title: 'Coffee [1]',
  category: 'Food',
  amount: 3.14,
  date: today,
};
function call(method, path, body, auth = token) {
  return api[method]('/api' + path)
    .set('Authorization', 'Bearer ' + auth)
    .send(body);
}
beforeAll(async () => {
  db = await MongoMemoryServer.create();
  process.env.MONGO_URI = db.getUri();
  process.env.JWT_SECRET = 'x'.repeat(48);
  api = request(require('../src/app'));
  await require('../src/config/db')();
  await require('../src/models/User').init();
  async function register(email) {
    const { body } = await api
      .post('/api/auth/register')
      .send({ ...credentials, email, name: 'Alice' })
      .expect(201);
    expect(body.user).not.toHaveProperty('passwordHash');
    return body.token;
  }
  token = await register(credentials.email);
  other = await register('bob@example.com');
});
afterAll(async () => {
  await mongoose.disconnect();
  await db?.stop();
});
beforeEach(async () => {
  await mongoose.model('Expense').deleteMany({});
});
test('register, login, profile and duplicate normalization', async () => {
  await api
    .post('/api/auth/register')
    .send({ ...credentials, name: 'A', email: 'ALICE@example.com' })
    .expect(409);
  const login = await api.post('/api/auth/login').send(credentials).expect(200);
  expect(
    (await call('get', '/auth/me', undefined, login.body.token).expect(200))
      .body.email,
  ).toBe(credentials.email);
  await api
    .post('/api/auth/login')
    .send({ ...credentials, password: 'wrong123' })
    .expect(401);
});
test('invalid credentials and budget', async () => {
  await api
    .post('/api/auth/register')
    .send({ name: ' ', email: 'bad', password: '123' })
    .expect(422);
  await call('patch', '/auth/budget', { monthlyBudget: -1 }).expect(422);
});
test('reject missing, malformed and expired tokens', async () => {
  await api.get('/api/auth/me').expect(401);
  for (const bad of [
    'broken',
    jwt.sign({}, process.env.JWT_SECRET, { expiresIn: -10 }),
  ])
    await call('get', '/expenses', undefined, bad).expect(401);
});
test('CRUD and ownership boundaries', async () => {
  const id = (await call('post', '/expenses', item).expect(201)).body._id;
  const path = '/expenses/' + id;
  for (const method of ['get', 'put', 'delete'])
    await call(method, path, method === 'put' ? item : undefined, other).expect(
      404,
    );
  expect((await call('get', '/expenses', undefined, other)).body.total).toBe(0);
  expect((await call('get', path).expect(200)).body.amount).toBe(3.14);
  await call('put', path, { ...item, amount: 10 }).expect(200);
  expect((await call('get', path)).body.amount).toBe(10);
  await call('delete', path).expect(200);
  await call('get', path).expect(404);
});
test.each([
  { amount: 0 },
  { amount: 1.111 },
  { amount: '2' },
  { category: 'Bad' },
  { date: '2025-02-29' },
  { title: ' ' },
  { user: 'bad' },
])('reject invalid expense %j', async (fields) => {
  await call('post', '/expenses', { ...item, ...fields }).expect(422);
});
test('filters, escaped search and paging', async () => {
  for (const amount of [12, 4, 9])
    await call('post', '/expenses', { ...item, amount }).expect(201);
  await call('post', '/expenses', { ...item, category: 'Other' }).expect(201);
  await call('post', '/expenses', { ...item, date: '2000-01-01' }).expect(201);
  const { body } = await call(
    'get',
    '/expenses?category=Food&from=' +
      today +
      '&to=' +
      today +
      '&search=COFfee%20%5B&sort=amount&page=2&limit=1',
  ).expect(200);
  expect(body).toMatchObject({ total: 3, pages: 3, items: [{ amount: 9 }] });
});
test('summary, categories and six UTC months scoped to current user', async () => {
  const last = new Date(today);
  last.setUTCDate(0);
  for (const [amount, category, date] of [
    [0.1, 'Food', today],
    [0.2, 'Food', today],
    [12, 'Other', today],
    [8, 'Food', last.toISOString().slice(0, 10)],
  ])
    await call('post', '/expenses', { ...item, amount, category, date }).expect(
      201,
    );
  await call('post', '/expenses', item, other).expect(201);
  await call('patch', '/auth/budget', { monthlyBudget: 10 }).expect(200);
  expect((await call('get', '/stats/summary')).body).toMatchObject({
    total: 12.3,
    budget: 10,
    percentUsed: 123,
  });
  expect(
    (await call('get', '/stats/by-category?month=' + today.slice(0, 7))).body,
  ).toEqual([
    { category: 'Other', total: 12 },
    { category: 'Food', total: 0.3 },
  ]);
  expect(
    (await call('get', '/stats/monthly?months=6')).body.map((r) => r.total),
  ).toEqual([0, 0, 0, 0, 8, 12.3]);
});
test('bad query, ID, JSON, unknown route and health', async () => {
  for (const url of [
    '/expenses?page=0',
    '/expenses?from=2025-01-02&to=2025-01-01',
    '/stats/monthly?months=25',
    '/stats/by-category?month=2024-13',
  ])
    await call('get', url).expect(422);
  await call('get', '/expenses/no').expect(400);
  await api.post('/api/auth/login').type('json').send('{').expect(400);
  expect((await api.get('/api/missing').expect(404)).body.success).toBe(false);
  await api.get('/api/health').expect(200);
});
test('budget can be disabled without dividing by zero', async () => {
  await call('patch', '/auth/budget', { monthlyBudget: 0 }).expect(200);
  const summary = await call('get', '/stats/summary').expect(
    'Cache-Control',
    'no-store',
  );
  expect(summary.body).toMatchObject({
    total: 0,
    budget: 0,
    percentUsed: null,
  });
  expect((await call('get', '/stats/by-category')).body).toEqual([]);
});
test('restrict browser origins and reject malformed signed subjects', async () => {
  const denied = await api
    .get('/api/health')
    .set('Origin', 'https://unauthorized.invalid')
    .expect(403);
  expect(denied.body).toEqual({
    success: false,
    message: 'Origin not allowed',
  });
  await call(
    'get',
    '/auth/me',
    undefined,
    jwt.sign({ sub: 'bad' }, process.env.JWT_SECRET),
  ).expect(401);
});
test('reject unknown fields and malformed filters', async () => {
  for (const query of [
    'limit=101',
    'category=Other&category=Food',
    'sort=passwordHash',
    'from=2026-13-20',
    'user=somebody',
  ]) {
    const { body } = await call('get', '/expenses?' + query).expect(422);
    expect(body).toMatchObject({ success: false, errors: expect.any(Array) });
  }
});
