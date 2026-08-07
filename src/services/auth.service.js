const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const config = require('../config');
const { generateApiKey, hashApiKey } = require('../utils/keyGenerator');
const { BadRequestError, UnauthorizedError, NotFoundError } = require('../utils/errors');

class AuthService {
  async register({ email, password, name }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new BadRequestError('Email is already registered');
    }

    const freePlan = await prisma.plan.findUnique({ where: { slug: 'FREE' } });
    if (!freePlan) {
      throw new Error('Default FREE plan not found. Seed database first.');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        planId: freePlan.id,
      },
      include: { plan: true },
    });

    // Auto-generate initial API key
    const { rawKey, keyPrefix, keyHash } = generateApiKey();
    await prisma.apiKey.create({
      data: {
        keyHash,
        keyPrefix,
        name: 'Default Key',
        userId: user.id,
      },
    });

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        plan: user.plan.name,
      },
      apiKey: rawKey,
      token,
    };
  }

  async login({ email, password }) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { plan: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        plan: user.plan.name,
      },
      token,
    };
  }

  async createApiKey(userId, keyName = 'API Key') {
    const { rawKey, keyPrefix, keyHash } = generateApiKey();

    const createdKey = await prisma.apiKey.create({
      data: {
        keyHash,
        keyPrefix,
        name: keyName,
        userId,
      },
    });

    return {
      id: createdKey.id,
      name: createdKey.name,
      keyPrefix: createdKey.keyPrefix,
      rawKey, // Only returned ONCE upon creation
      createdAt: createdKey.createdAt,
    };
  }

  async listApiKeys(userId) {
    const keys = await prisma.apiKey.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return keys;
  }

  async revokeApiKey(userId, keyId) {
    const key = await prisma.apiKey.findFirst({
      where: { id: keyId, userId },
    });

    if (!key) {
      throw new NotFoundError('API Key not found');
    }

    await prisma.apiKey.update({
      where: { id: keyId },
      data: { isActive: false },
    });

    return { message: 'API key revoked successfully' };
  }

  generateToken(user) {
    return jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }
}

module.exports = new AuthService();
