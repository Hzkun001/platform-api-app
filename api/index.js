const app = require('../src/app');
const redis = require('../src/config/redis');

module.exports = async (req, res) => {
  try {
    if (redis.status === 'wait') {
      await redis.connect().catch((e) => console.warn('Redis connection notice:', e.message));
    }
  } catch (e) {
    console.warn('Vercel initialization warning:', e.message);
  }
  return app(req, res);
};
