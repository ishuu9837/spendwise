const Expense = require('../models/Expense');
const ApiError = require('../utils/ApiError');
exports.create = (user, data) => Expense.create({ ...data, user });
async function required(query) {
  const expense = await query;
  if (!expense) throw new ApiError(404, 'Expense not found');
  return expense;
}
exports.get = (user, _id) => required(Expense.findOne({ user, _id }));
exports.update = (user, _id, data) =>
  required(
    Expense.findOneAndUpdate({ user, _id }, data, {
      returnDocument: 'after',
      runValidators: true,
    }),
  );
exports.remove = (user, _id) =>
  required(Expense.findOneAndDelete({ user, _id }));
exports.list = async (
  user,
  { category, from, to, search, sort, page, limit },
) => {
  const filter = { user };
  if (category) filter.category = category;
  if (from || to)
    filter.date = {
      ...(from && { $gte: new Date(from) }),
      ...(to && { $lte: new Date(to + 'T23:59:59.999Z') }),
    };
  if (search)
    filter.title = {
      $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      $options: 'i',
    };
  const [items, total] = await Promise.all([
    Expense.find(filter)
      .sort(sort + ' -_id')
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Expense.countDocuments(filter),
  ]);
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
};
