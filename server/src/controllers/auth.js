const auth = require('../services/auth');
exports.register = async (req, res) =>
  res.status(201).json(await auth.register(req.input));
exports.login = async (req, res) => res.json(await auth.login(req.input));
exports.me = (req, res) => res.json(auth.profile(req.user));
exports.budget = async (req, res) =>
  res.json(await auth.budget(req.user, req.input));
