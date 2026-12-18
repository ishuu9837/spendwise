const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { randomBytes } = require('node:crypto');
async function demo() {
  const db = await MongoMemoryServer.create();
  try {
    Object.assign(process.env, {
      MONGO_URI: db.getUri(),
      JWT_SECRET: randomBytes(48).toString('hex'),
      NODE_ENV: 'development',
      PORT: '4000',
      CLIENT_ORIGIN: 'http://localhost:5173',
    });
    await require('./seed')();
    const server = require('../src/app').listen(4000, '127.0.0.1');
    async function stop() {
      server.close();
      await mongoose.disconnect();
      await db.stop();
    }
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    server.once('error', (err) => {
      console.error(err.message);
      process.exitCode = 1;
      stop().catch(console.error);
    });
  } catch (err) {
    await mongoose.disconnect();
    await db.stop();
    throw err;
  }
}
demo().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
