const mongoose = require('mongoose');
module.exports = () => mongoose.connect(require('./env').MONGO_URI);
