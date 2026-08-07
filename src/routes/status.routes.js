const express = require('express');
const monitorService = require('../services/monitor.service');
const { successResponse } = require('../utils/responseFormatter');

const router = express.Router();

router.get('/sources', async (req, res, next) => {
  try {
    const statusList = await monitorService.getCachedStatus();
    return successResponse(res, statusList, 'Status API sumber publik berhasil diperiksa');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
