const { Schema, model } = require('mongoose');
module.exports = model(
  'User',
  new Schema(
    {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true, lowercase: true },
      passwordHash: { type: String, required: true, select: false },
      monthlyBudget: { type: Number, min: 0, default: 0 },
    },
    { timestamps: true },
  ),
);
