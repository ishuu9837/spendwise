// Hosted showcase runs without any account endpoints until Atlas is configured.
if (process.env.MONGO_URI) {
  require('../src/server');
} else {
  const express = require('express');
  const path = require('node:path');
  const app = express();
  app.use(require('helmet')());
  app.get('/api/health', (req, res) =>
    res.json({ success: true, mode: 'showcase' }),
  );
  app.use('/api', (req, res) =>
    res
      .status(503)
      .json({
        success: false,
        message: 'Accounts are unavailable in the sample demo.',
      }),
  );
  app.get('/', (req, res) => res.redirect('/demo/'));
  app.use(
    '/demo',
    express.static(path.resolve(__dirname, '../../client/showcase-dist')),
  );
  app.listen(Number(process.env.PORT || 4000), '0.0.0.0', () =>
    console.log('SpendWise sample demo ready'),
  );
}
