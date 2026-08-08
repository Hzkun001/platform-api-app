const { PrismaClient } = require('@prisma/client');
const config = require('./index');

let prisma;

if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: ['error'],
    });
  }
  prisma = global.__prisma;
} else {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: config.env === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });
  }
  prisma = global.__prisma;
}

module.exports = prisma;

