// Run against a disposable database. The test account remains after the run.
const assert = require('node:assert/strict');
const { randomBytes, randomUUID } = require('node:crypto');
const url = 'http://127.0.0.1:4000/api';
async function check() {
  let token;
  async function request(method, path, data, status = 200) {
    const res = await fetch(url + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    assert.equal(
      res.status,
      status,
      method + ' ' + path + ' ' + (result.message || ''),
    );
    return result;
  }
  const credentials = {
    email: randomUUID() + '@example.org',
    password: randomBytes(16).toString('hex'),
  };
  await request(
    'POST',
    '/auth/register',
    { ...credentials, name: 'Smoke test' },
    201,
  );
  token = (await request('POST', '/auth/login', credentials)).token;
  assert.ok(token);
  await request('PATCH', '/auth/budget', { monthlyBudget: 10 });
  const expense = {
    title: 'Lunch',
    category: 'Food',
    amount: 12.75,
    date: new Date().toISOString().slice(0, 10),
  };
  const { _id } = await request('POST', '/expenses', expense, 201);
  const list = await request('GET', '/expenses?category=Food&search=lunch');
  assert.equal(list.items[0]._id, _id);
  const summary = await request('GET', '/stats/summary');
  assert.equal(summary.total, 12.75);
  assert.equal(summary.percentUsed, 127.5);
  assert.deepEqual(await request('GET', '/stats/by-category'), [
    { category: 'Food', total: 12.75 },
  ]);
  assert.equal((await request('GET', '/stats/monthly')).at(-1).total, 12.75);
  await request('DELETE', '/expenses/' + _id);
  assert.equal((await request('GET', '/expenses')).total, 0);
  assert.equal((await request('GET', '/stats/summary')).total, 0);
  console.log(
    'Registration, login, budget, create, list, three stats endpoints and deletion passed.',
  );
}
check().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
