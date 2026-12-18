const stats = require('../services/stats');
exports.summary = async (req, res) => res.json(await stats.summary(req.user));
exports.categories = async (req, res) =>
  res.json(await stats.categories(req.user._id, req.input));
exports.monthly = async (req, res) =>
  res.json(await stats.monthly(req.user._id, req.input));
