const express = require('express');
const authRoutes = require('./auth.routes');
const accountRoutes = require('./account.routes');
const weatherRoutes = require('./weather.routes');
const earthquakeRoutes = require('./earthquake.routes');
const prayerRoutes = require('./prayer.routes');
const animeRoutes = require('./anime.routes');
const movieRoutes = require('./movie.routes');
const currencyRoutes = require('./currency.routes');
const statusRoutes = require('./status.routes');
const billingRoutes = require('./billing.routes');

const router = express.Router();

// Public Auth, Account Dashboard, Billing & Status Routes
router.use('/auth', authRoutes);
router.use('/account', accountRoutes);
router.use('/billing', billingRoutes);
router.use('/status', statusRoutes);

// Protected Aggregated Gateway API Services
router.use('/weather', weatherRoutes);
router.use('/earthquake', earthquakeRoutes);
router.use('/prayer', prayerRoutes);
router.use('/anime', animeRoutes);
router.use('/movies', movieRoutes);
router.use('/currency', currencyRoutes);

module.exports = router;

