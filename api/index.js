const app = require('../src/app');
const redis = require('../src/config/redis');

module.exports = async (req, res) => {
  try {
    if (['wait', 'close', 'end'].includes(redis.status)) {
      await redis.connect().catch((e) => console.warn('Redis notice:', e.message));
    }
  } catch (e) {
    console.warn('Vercel init notice:', e.message);
  }
  return app(req, res);
};
