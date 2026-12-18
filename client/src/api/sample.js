import { today } from '../utils';

const purchases = [
  ['Apartment rent', 'Housing', 1050],
  ['Fresh market', 'Food', 156],
  ['Metro pass', 'Transport', 74],
  ['Electricity', 'Utilities', 95],
  ['Pharmacy', 'Health', 34],
  ['Movie night', 'Entertainment', 26],
  ['Home supplies', 'Shopping', 89],
];
function sum(items) {
  return (
    items.reduce((cents, item) => cents + Math.round(item.amount * 100), 0) /
    100
  );
}
function list(
  items,
  { from, to, search, category, sort = '-date', page = 1, limit = 10 } = {},
) {
  const filtered = items.filter(
    (item) =>
      (!from || item.date >= from) &&
      (!to || item.date <= to) &&
      (!category || item.category === category) &&
      (!search ||
        item.title.toLowerCase().includes(search.trim().toLowerCase())),
  );
  const descending = sort.startsWith('-');
  const key = descending ? sort.slice(1) : sort;
  filtered.sort((a, b) => {
    const order = a[key] === b[key] ? 0 : a[key] > b[key] ? 1 : -1;
    return (descending ? -order : order) || b._id - a._id;
  });
  return {
    items: filtered.slice((page - 1) * limit, page * limit),
    page,
    limit,
    total: filtered.length,
    pages: Math.ceil(filtered.length / limit),
  };
}
export function createSampleApi() {
  const now = new Date(today());
  const months = Array.from({ length: 6 }, (_, i) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1))
      .toISOString()
      .slice(0, 7),
  );
  let budget = 2300;
  let id = 0;
  const items = months.flatMap((month, i) =>
    purchases.map(([title, category, base], j) => {
      const day = Math.min(1 + 4 * j, i === 5 ? now.getUTCDate() : 28);
      const factor = j === 0 ? 1 : [0.65, 1.35, 0.9, 1.55, 0.75, 1.25][i];
      return {
        _id: String(++id),
        title,
        category,
        amount: Math.round(base * factor * 100) / 100,
        date: month + '-' + String(day).padStart(2, '0'),
        note: '',
      };
    }),
  );
  function findIndex(path) {
    const index = items.findIndex((item) => path === '/expenses/' + item._id);
    if (index < 0) throw new Error('Expense not found');
    return index;
  }
  return {
    async get(path, options) {
      const [route, query] = path.split('?');
      if (route === '/expenses') {
        const limit = Number(new URLSearchParams(query).get('limit')) || 10;
        return list(items, { limit, ...options?.params });
      }
      const month = months.at(-1);
      const current = items.filter((item) => item.date.startsWith(month));
      const total = sum(current);
      if (route === '/stats/summary')
        return {
          month,
          total,
          budget,
          percentUsed: budget
            ? Number(((total * 100) / budget).toFixed(2))
            : null,
        };
      if (route === '/stats/monthly')
        return months.map((month) => ({
          month,
          total: sum(items.filter((item) => item.date.startsWith(month))),
        }));
      if (route === '/stats/by-category')
        return Array.from(
          new Set(current.map((item) => item.category)),
          (category) => ({
            category,
            total: sum(current.filter((item) => item.category === category)),
          }),
        ).sort((a, b) => b.total - a.total);
      throw new Error('Unavailable in this demo');
    },
    async patch(path, { monthlyBudget }) {
      if (path !== '/auth/budget') throw new Error('Unknown setting');
      budget = monthlyBudget;
    },
    async post(path, values) {
      if (path !== '/expenses') throw new Error('Unknown action');
      items.push({ ...values, _id: String(++id) });
    },
    async put(path, values) {
      const i = findIndex(path);
      items[i] = { ...values, _id: items[i]._id };
    },
    async delete(path) {
      items.splice(findIndex(path), 1);
    },
  };
}
