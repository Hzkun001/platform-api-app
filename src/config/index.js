require('dotenv').config();

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  appName: process.env.APP_NAME || 'Platform API Gateway',
  appUrl: process.env.APP_URL || 'http://localhost:3000',

  db: {
    url: process.env.DATABASE_URL,
  },

  redis: {
    url: process.env.REDIS_URL || process.env.KV_URL || undefined,
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_jwt_secret_key_987654321',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  providers: {
    tmdbApiKey: process.env.TMDB_API_KEY || '',
    exchangeRateApiKey: process.env.EXCHANGE_RATE_API_KEY || '',
  },
};
