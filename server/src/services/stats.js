const Expense = require('../models/Expense');
function shift(date, n) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + n, 1));
}
const key = (date) => date.toISOString().slice(0, 7);
// Round each transaction to cents before summation.
function totals(user, start, end, group) {
  return Expense.aggregate([
    { $match: { user, date: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: group,
        cents: { $sum: { $round: [{ $multiply: ['$amount', 100] }, 0] } },
      },
    },
    { $project: { total: { $divide: ['$cents', 100] } } },
    { $sort: { total: -1, _id: 1 } },
  ]);
}
exports.summary = async ({ _id, monthlyBudget }) => {
  const start = shift(new Date(), 0);
  const [{ total = 0 } = {}] = await totals(_id, start, shift(start, 1), null);
  return {
    month: key(start),
    total,
    budget: monthlyBudget,
    percentUsed: monthlyBudget
      ? Number(((100 * total) / monthlyBudget).toFixed(2))
      : null,
  };
};
exports.categories = async (user, { month }) => {
  const start = month ? new Date(month + '-01') : shift(new Date(), 0);
  return (await totals(user, start, shift(start, 1), '$category')).map(
    ({ _id, total }) => ({ category: _id, total }),
  );
};
exports.monthly = async (user, { months }) => {
  const start = shift(new Date(), 1 - months);
  const rows = await totals(user, start, shift(start, months), {
    $dateToString: { format: '%Y-%m', date: '$date' },
  });
  return Array.from({ length: months }, (_, i) => {
    const month = key(shift(start, i));
    return { month, total: rows.find((r) => r._id === month)?.total ?? 0 };
  });
};
