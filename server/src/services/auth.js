const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
function profile({ _id, name, email, monthlyBudget }) {
  return { id: _id, name, email, monthlyBudget };
}
function session(user) {
  return {
    user: profile(user),
    token: jwt.sign({ sub: String(user._id) }, JWT_SECRET, { expiresIn: '1d' }),
  };
}
exports.profile = profile;
exports.register = async ({ name, email, password }) =>
  session(
    await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    }),
  );
exports.login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new ApiError(401, 'Invalid email or password');
  return session(user);
};
exports.authenticate = async (token) => {
  const { sub } = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  if (typeof sub !== 'string' || !/^[a-f0-9]{24}$/i.test(sub))
    throw new ApiError(401, 'Invalid token');
  const user = await User.findById(sub);
  if (!user) throw new ApiError(401, 'Unknown account');
  return user;
};
exports.budget = async (user, { monthlyBudget }) => {
  user.monthlyBudget = monthlyBudget;
  return profile(await user.save());
};
