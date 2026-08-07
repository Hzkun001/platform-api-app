const express = require('express');
const Joi = require('joi');
const weatherService = require('../services/weather.service');
const { authApiKey, checkServiceAccess } = require('../middlewares/auth');
const { rateLimiter } = require('../middlewares/rateLimiter');
const { usageTracker } = require('../middlewares/usageTracker');
const { cacheMiddleware } = require('../middlewares/cache');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

// Middleware chain for gateway API
router.use(authApiKey);
router.use(checkServiceAccess('weather'));
router.use(rateLimiter);
router.use(usageTracker);

const forecastSchema = Joi.object({
  adm4: Joi.string().default('31.71.03.1001'),
});

router.get('/forecast', validate(forecastSchema, 'query'), cacheMiddleware(1800), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 1800; // 30 minutes
    const data = await weatherService.getForecastByAreaCode(req.query.adm4);
    return successResponse(res, data, 'Data prakiraan cuaca BMKG berhasil diambil');
  } catch (err) {
    next(err);
  }
});

router.get('/provinces', cacheMiddleware(86400), async (req, res) => {
  res.locals.cacheTTL = 86400; // 24 hours
  const provinces = weatherService.getProvinces();
  return successResponse(res, provinces, 'Daftar provinsi dan contoh kode adm4');
});

module.exports = router;
