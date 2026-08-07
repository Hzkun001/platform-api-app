const express = require('express');
const Joi = require('joi');
const animeService = require('../services/anime.service');
const { authApiKey, checkServiceAccess } = require('../middlewares/auth');
const { rateLimiter } = require('../middlewares/rateLimiter');
const { usageTracker } = require('../middlewares/usageTracker');
const { cacheMiddleware } = require('../middlewares/cache');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

router.use(authApiKey);
router.use(checkServiceAccess('anime'));
router.use(rateLimiter);
router.use(usageTracker);

const searchSchema = Joi.object({
  q: Joi.string().allow('').default(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(25).default(10),
});

router.get('/search', validate(searchSchema, 'query'), cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 3600; // 1 hour
    const { q, page, limit } = req.query;
    const data = await animeService.searchAnime(q, page, limit);
    return successResponse(res, data, 'Pencarian anime berhasil');
  } catch (err) {
    next(err);
  }
});

router.get('/top', cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 3600;
    const limit = parseInt(req.query.limit || '10', 10);
    const data = await animeService.getTopAnime(limit);
    return successResponse(res, data, 'Daftar anime teratas berhasil diambil');
  } catch (err) {
    next(err);
  }
});

router.get('/:id', cacheMiddleware(21600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 21600; // 6 hours
    const data = await animeService.getAnimeDetail(req.params.id);
    return successResponse(res, data, 'Detail anime berhasil diambil');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
