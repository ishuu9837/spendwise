const { Schema, model } = require('mongoose');
const schema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, maxlength: 100 },
    amount: { type: Number, min: 0.01, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Food',
        'Transport',
        'Housing',
        'Utilities',
        'Health',
        'Entertainment',
        'Shopping',
        'Other',
      ],
    },
    date: { type: Date, required: true },
    note: { type: String, maxlength: 500, default: '' },
  },
  { timestamps: true },
);
schema.index({ user: 1, date: -1 });
module.exports = model('Expense', schema);
