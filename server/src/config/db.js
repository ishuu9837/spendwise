const mongoose = require('mongoose');
module.exports = async () => {
  await mongoose.connect(require('./env').MONGO_URI);
  await Promise.all([
    require('../models/User').init(),
    require('../models/Expense').init(),
  ]);
};
