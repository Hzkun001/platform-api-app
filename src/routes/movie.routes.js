const express = require('express');
const Joi = require('joi');
const movieService = require('../services/movie.service');
const { authApiKey, checkServiceAccess } = require('../middlewares/auth');
const { rateLimiter } = require('../middlewares/rateLimiter');
const { usageTracker } = require('../middlewares/usageTracker');
const { cacheMiddleware } = require('../middlewares/cache');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

router.use(authApiKey);
router.use(checkServiceAccess('movie'));
router.use(rateLimiter);
router.use(usageTracker);

const searchSchema = Joi.object({
  q: Joi.string().default('Avengers'),
  page: Joi.number().integer().min(1).default(1),
});

router.get('/search', validate(searchSchema, 'query'), cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 3600;
    const { q, page } = req.query;
    const data = await movieService.searchMovies(q, page);
    return successResponse(res, data, 'Pencarian film berhasil');
  } catch (err) {
    next(err);
  }
});

router.get('/popular', cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.locals.cacheTTL = 3600;
    const data = await movieService.getPopularMovies();
    return successResponse(res, data, 'Daftar film populer berhasil diambil');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
