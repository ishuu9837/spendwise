const express = require('express');
const env = require('./config/env');
const path = require('node:path');
const ApiError = require('./utils/ApiError');
const app = express();
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(
  require('helmet')(),
  require('cors')({
    origin(origin, done) {
      if (origin && origin !== env.CLIENT_ORIGIN)
        return done(new ApiError(403, 'Origin not allowed'));
      done(null, true);
    },
  }),
  express.json({ limit: '16kb' }),
);
if (env.NODE_ENV !== 'test')
  app.use(require('morgan')(':method :status :response-time ms'));
app.use('/api', require('./routes'));
if (env.NODE_ENV === 'production') {
  const dir = path.resolve(__dirname, '../../client/dist');
  app.use(
    '/demo',
    express.static(path.resolve(__dirname, '../../client/showcase-dist')),
  );
  app.use(express.static(dir));
  app.get(['/', '/login', '/register', '/expenses', '/dashboard'], (req, res) =>
    res.sendFile(path.join(dir, 'index.html')),
  );
}
app.use(require('./middleware/notFound'), require('./middleware/errorHandler'));
module.exports = app;
