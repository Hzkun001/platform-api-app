const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Seed Plans
  const plans = [
    {
      name: 'Free',
      slug: 'FREE',
      price: 0,
      rateLimitPerMinute: 10,
      monthlyLimit: 1000,
      allowedServices: ['weather', 'earthquake', 'prayer'],
      features: ['1,000 req/bulan', '10 req/menit', '3 Service dasar', 'Community support'],
    },
    {
      name: 'Starter',
      slug: 'STARTER',
      price: 49000,
      rateLimitPerMinute: 60,
      monthlyLimit: 50000,
      allowedServices: ['weather', 'earthquake', 'prayer', 'anime', 'movie', 'currency'],
      features: ['50,000 req/bulan', '60 req/menit', 'Semua Service', 'Email support'],
    },
    {
      name: 'Pro',
      slug: 'PRO',
      price: 149000,
      rateLimitPerMinute: 300,
      monthlyLimit: 500000,
      allowedServices: ['weather', 'earthquake', 'prayer', 'anime', 'movie', 'currency'],
      features: ['500,000 req/bulan', '300 req/menit', 'Semua Service', 'Priority support', 'Analytics'],
    },
    {
      name: 'Enterprise',
      slug: 'ENTERPRISE',
      price: 999000,
      rateLimitPerMinute: 1000,
      monthlyLimit: 5000000,
      allowedServices: ['weather', 'earthquake', 'prayer', 'anime', 'movie', 'currency'],
      features: ['5,000,000 req/bulan', '1000 req/menit', 'Semua Service', 'Dedicated support', 'Custom SLA'],
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }
  console.log('✅ Plans seeded.');

  // 2. Get Free Plan
  const freePlan = await prisma.plan.findUnique({ where: { slug: 'FREE' } });

  // 3. Seed Demo User
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      passwordHash,
      name: 'Demo User',
      role: 'USER',
      planId: freePlan.id,
    },
  });
  console.log('✅ Demo user seeded (email: demo@example.com, password: password123).');

  // 4. Seed Demo API Key
  const rawKey = 'apigw_live_demo1234567890abcdef1234567890';
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

  await prisma.apiKey.upsert({
    where: { keyHash },
    update: {},
    create: {
      keyHash,
      keyPrefix: 'apigw_live_demo',
      name: 'Demo API Key',
      userId: user.id,
      isActive: true,
    },
  });
  console.log(`✅ Demo API Key seeded: ${rawKey}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
