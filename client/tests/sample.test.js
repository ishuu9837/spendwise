import { expect, it } from 'vitest';
import { createSampleApi } from '../src/api/sample';
import { today } from '../src/utils';

it('keeps changes isolated and reconciles totals after edits and deletion', async () => {
  const api = createSampleApi();
  const initial = await api.get('/stats/summary');
  const expense = {
    title: 'Cafe [trial]',
    date: today(),
    category: 'Food',
    amount: 7.75,
  };
  await api.post('/expenses', expense);
  const list = await api.get('/expenses', {
    params: { search: '[TRIAL]', category: 'Food', from: today(), to: today() },
  });
  expect(list.total).toBe(1);
  const path = '/expenses/' + list.items[0]._id;
  await api.put(path, { ...expense, amount: 9.25 });
  await api.patch('/auth/budget', { monthlyBudget: 1 });
  expect((await api.get('/stats/summary')).percentUsed).toBeGreaterThan(100);
  expect((await api.get('/stats/monthly')).at(-1).total).toBe(
    initial.total + 9.25,
  );
  expect(await createSampleApi().get('/stats/summary')).toEqual(initial);
  await api.delete(path);
  expect((await api.get('/stats/summary')).total).toBe(initial.total);
});
it('returns sorted pages and reconciles category totals', async () => {
  const api = createSampleApi();
  const page = await api.get('/expenses', {
    params: { sort: '-amount', limit: 5, page: 2 },
  });
  expect(page).toMatchObject({ page: 2, pages: 9, total: 42 });
  expect(page.items[0].amount).toBeGreaterThan(page.items[1].amount);
  const rows = await api.get('/stats/by-category');
  expect(rows.reduce((sum, row) => sum + row.total, 0)).toBeCloseTo(
    (await api.get('/stats/summary')).total,
  );
});
