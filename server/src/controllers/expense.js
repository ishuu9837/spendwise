const expense = require('../services/expense');
exports.list = async (req, res) =>
  res.json(await expense.list(req.user.id, req.input));
exports.create = async (req, res) =>
  res.status(201).json(await expense.create(req.user.id, req.input));
exports.get = async (req, res) =>
  res.json(await expense.get(req.user.id, req.params.id));
exports.update = async (req, res) =>
  res.json(await expense.update(req.user.id, req.params.id, req.input));
exports.remove = async (req, res) => {
  await expense.remove(req.user.id, req.params.id);
  res.json({ success: true });
};
