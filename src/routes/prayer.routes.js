const express = require('express');
const Joi = require('joi');
const prayerService = require('../services/prayer.service');
const { authApiKey, checkServiceAccess } = require('../middlewares/auth');
const { rateLimiter } = require('../middlewares/rateLimiter');
const { usageTracker } = require('../middlewares/usageTracker');
const { cacheMiddleware } = require('../middlewares/cache');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

router.use(authApiKey);
router.use(checkServiceAccess('prayer'));
router.use(rateLimiter);
router.use(usageTracker);

const prayerSchema = Joi.object({
  city: Joi.string().default('Jakarta'),
  country: Joi.string().default('Indonesia'),
  method: Joi.number().integer().default(20),
});

const qiblaSchema = Joi.object({
  latitude: Joi.number().min(-90).max(90).default(-6.2088),
  longitude: Joi.number().min(-180).max(180).default(106.8456),
});

router.get('/times', validate(prayerSchema, 'query'), cacheMiddleware(43200), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 43200; // 12 hours
    const { city, country, method } = req.query;
    const data = await prayerService.getTimesByCity(city, country, method);
    return successResponse(res, data, `Jadwal sholat kota ${city} berhasil diambil`);
  } catch (err) {
    next(err);
  }
});

router.get('/qibla', validate(qiblaSchema, 'query'), cacheMiddleware(2592000), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 2592000; // 30 days
    const { latitude, longitude } = req.query;
    const data = await prayerService.getQiblaDirection(latitude, longitude);
    return successResponse(res, data, 'Arah kiblat berhasil dihitung');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
