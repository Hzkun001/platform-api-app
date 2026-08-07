const express = require('express');
const Joi = require('joi');
const { jwtAuth } = require('../middlewares/jwtAuth');
const billingService = require('../services/billing.service');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

const checkoutSchema = Joi.object({
  planSlug: Joi.string().valid('STARTER', 'PRO', 'ENTERPRISE').required(),
});

const webhookSchema = Joi.object({
  transactionId: Joi.string().required(),
  status: Joi.string().required(),
  paymentType: Joi.string().optional(),
});

// Protected: Create checkout session
router.post('/checkout', jwtAuth, validate(checkoutSchema, 'body'), async (req, res, next) => {
  try {
    const result = await billingService.createCheckout(req.user.id, req.body.planSlug);
    return successResponse(res, result, 'Checkout transaction created successfully', { code: 201 });
  } catch (err) {
    next(err);
  }
});

// Protected: Get billing history
router.get('/history', jwtAuth, async (req, res, next) => {
  try {
    const history = await billingService.getBillingHistory(req.user.id);
    return successResponse(res, history, 'Riwayat tagihan pembayaran berhasil diambil');
  } catch (err) {
    next(err);
  }
});

// Public Webhook: Payment Notification Listener (Midtrans / Xendit)
router.post('/webhook', validate(webhookSchema, 'body'), async (req, res, next) => {
  try {
    const result = await billingService.processWebhookNotification(req.body);
    return successResponse(res, result, 'Webhook notification processed successfully');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
