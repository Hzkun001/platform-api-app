const express = require('express');
const earthquakeService = require('../services/earthquake.service');
const { authApiKey, checkServiceAccess } = require('../middlewares/auth');
const { rateLimiter } = require('../middlewares/rateLimiter');
const { usageTracker } = require('../middlewares/usageTracker');
const { cacheMiddleware } = require('../middlewares/cache');
const { successResponse } = require('../utils/responseFormatter');

const router = express.Router();

router.use(authApiKey);
router.use(checkServiceAccess('earthquake'));
router.use(rateLimiter);
router.use(usageTracker);

router.get('/latest', cacheMiddleware(120), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 120; // 2 minutes for real-time earthquake
    const data = await earthquakeService.getLatestEarthquake();
    return successResponse(res, data, 'Data gempa bumi terbaru BMKG berhasil diambil');
  } catch (err) {
    next(err);
  }
});

router.get('/felt', cacheMiddleware(120), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 120;
    const data = await earthquakeService.getFeltEarthquakes();
    return successResponse(res, data, 'Daftar gempa dirasakan BMKG berhasil diambil');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
