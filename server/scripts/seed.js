const crypto = require('node:crypto');
const mongoose = require('mongoose');
const connect = require('../src/config/db');
const auth = require('../src/services/auth');
const User = require('../src/models/User');
const Expense = require('../src/models/Expense');
const recurring = [
  ['Apartment rent', 'Housing', 1050],
  ['Fresh market', 'Food', 156],
  ['Metro pass', 'Transport', 74],
  ['Electricity', 'Utilities', 95],
  ['Pharmacy', 'Health', 34],
  ['Movie night', 'Entertainment', 26],
  ['Home supplies', 'Shopping', 89],
];
async function seed() {
  await connect();
  const password = crypto.randomBytes(12).toString('base64url');
  const email = 'demo-' + crypto.randomUUID().slice(0, 8) + '@example.com';
  const { user } = await auth.register({
    email,
    name: 'Alex Morgan',
    password,
  });
  await User.updateOne({ _id: user.id }, { monthlyBudget: 2300 });
  const now = new Date();
  const rows = [];
  for (let m = 0; m < 6; m++) {
    recurring.forEach(([title, category, base], i) => {
      const date = new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth() - m,
          Math.min(m ? 28 : now.getUTCDate(), 1 + 4 * i),
        ),
      );
      const amount =
        i === 0
          ? base
          : Math.round(base * [1.25, 0.75, 1.55, 0.9, 1.35, 0.65][m] * 100) /
            100;
      rows.push({ user: user.id, title, category, amount, date });
    });
  }
  await Expense.insertMany(rows);
  console.log('Demo account:', email, password);
}
module.exports = seed;
if (require.main === module)
  seed()
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
