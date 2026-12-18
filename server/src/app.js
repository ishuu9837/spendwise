const express = require('express');
const env = require('./config/env');
const path = require('node:path');
const app = express();
app.use(
  require('helmet')(),
  require('cors')({ origin: env.CLIENT_ORIGIN }),
  express.json({ limit: '16kb' }),
);
if (env.NODE_ENV !== 'test')
  app.use(require('morgan')(':method :status :response-time ms'));
app.use('/api', require('./routes'));
if (env.NODE_ENV === 'production') {
  const dir = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(dir));
  app.get(['/', '/login', '/register', '/expenses', '/dashboard'], (req, res) =>
    res.sendFile(path.join(dir, 'index.html')),
  );
}
app.use(require('./middleware/notFound'), require('./middleware/errorHandler'));
module.exports = app;
