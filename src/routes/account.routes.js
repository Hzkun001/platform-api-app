const express = require('express');
const Joi = require('joi');
const { jwtAuth } = require('../middlewares/jwtAuth');
const authService = require('../services/auth.service');
const webhookRoutes = require('./webhook.routes');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');
const redis = require('../config/redis');
const prisma = require('../config/database');

const router = express.Router();
router.use(jwtAuth);

// Webhook Sub-Routes
router.use('/webhooks', webhookRoutes);

const createKeySchema = Joi.object({
  name: Joi.string().trim().min(1).default('API Key'),
});

router.get('/profile', async (req, res) => {
  return successResponse(res, {
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role,
      plan: req.user.plan,
    },
  });
});

router.get('/usage', async (req, res, next) => {
  try {
    const currentMonth = new Date().toISOString().substring(0, 7);
    const counterKey = `usage:${req.user.id}:${currentMonth}`;

    const usageCountStr = await redis.safeCall('get', counterKey);
    const currentUsage = usageCountStr ? parseInt(usageCountStr, 10) : 0;

    const recentLogs = await prisma.usageLog.findMany({
      where: { apiKey: { userId: req.user.id } },
      take: 20,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        endpoint: true,
        method: true,
        statusCode: true,
        responseTimeMs: true,
        cached: true,
        createdAt: true,
      },
    });

    return successResponse(res, {
      period: currentMonth,
      monthlyLimit: req.user.plan.monthlyLimit,
      currentUsage,
      remainingUsage: Math.max(0, req.user.plan.monthlyLimit - currentUsage),
      recentLogs,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/keys', async (req, res, next) => {
  try {
    const keys = await authService.listApiKeys(req.user.id);
    return successResponse(res, keys);
  } catch (err) {
    next(err);
  }
});

router.post('/keys', validate(createKeySchema, 'body'), async (req, res, next) => {
  try {
    const newKey = await authService.createApiKey(req.user.id, req.body.name);
    return successResponse(res, newKey, 'API Key created successfully', { code: 201 });
  } catch (err) {
    next(err);
  }
});

router.delete('/keys/:id', async (req, res, next) => {
  try {
    const result = await authService.revokeApiKey(req.user.id, req.params.id);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
