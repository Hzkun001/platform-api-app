const express = require('express');
const Joi = require('joi');
const currencyService = require('../services/currency.service');
const { authApiKey, checkServiceAccess } = require('../middlewares/auth');
const { rateLimiter } = require('../middlewares/rateLimiter');
const { usageTracker } = require('../middlewares/usageTracker');
const { cacheMiddleware } = require('../middlewares/cache');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

router.use(authApiKey);
router.use(checkServiceAccess('currency'));
router.use(rateLimiter);
router.use(usageTracker);

const ratesSchema = Joi.object({
  base: Joi.string().length(3).default('IDR'),
});

const convertSchema = Joi.object({
  from: Joi.string().length(3).default('USD'),
  to: Joi.string().length(3).default('IDR'),
  amount: Joi.number().positive().default(1),
});

router.get('/rates', validate(ratesSchema, 'query'), cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 3600; // 1 hour
    const data = await currencyService.getRates(req.query.base);
    return successResponse(res, data, `Kurs mata uang base ${req.query.base} berhasil diambil`);
  } catch (err) {
    next(err);
  }
});

router.get('/convert', validate(convertSchema, 'query'), cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 3600;
    const { from, to, amount } = req.query;
    const data = await currencyService.convert(from, to, amount);
    return successResponse(res, data, 'Konversi mata uang berhasil');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
