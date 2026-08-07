const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const redis = require('./config/redis');
const prisma = require('./config/database');

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  const server = app.listen(config.port, async () => {
    logger.info(`🚀 ${config.appName} running on port ${config.port} (${config.env})`);
    logger.info(`📚 Swagger documentation available at ${config.appUrl}/api-docs`);
    logger.info(`🖥️ Web Dashboard available at ${config.appUrl}/dashboard`);

    // Connect Redis
    try {
      await redis.connect();
    } catch (err) {
      logger.warn(`Redis failed to connect initially: ${err.message}`);
    }
  });

  // Graceful Shutdown
  const gracefulShutdown = async (signal) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);

    server.close(async () => {
      logger.info('HTTP server closed.');

      try {
        await redis.quit();
        logger.info('Redis connection closed.');
      } catch (err) {
        logger.error('Error closing Redis:', err);
      }

      try {
        await prisma.$disconnect();
        logger.info('Database connection closed.');
      } catch (err) {
        logger.error('Error closing Prisma:', err);
      }

      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

module.exports = app;
