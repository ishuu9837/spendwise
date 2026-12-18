const app = require('./app');
const { PORT } = require('./config/env');
require('./config/db')()
  .then(() =>
    app.listen(PORT, () => console.log('SpendWise listening on ' + PORT)),
  )
  .catch(() => {
    console.error('Database connection failed');
    process.exit(1);
  });
