const express = require('express');
const Joi = require('joi');
const { jwtAuth } = require('../middlewares/jwtAuth');
const webhookService = require('../services/webhook.service');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();
router.use(jwtAuth);

const registerWebhookSchema = Joi.object({
  url: Joi.string().uri().required(),
  events: Joi.array().items(Joi.string()).default(['earthquake.major']),
});

router.get('/', async (req, res, next) => {
  try {
    const webhooks = await webhookService.listWebhooks(req.user.id);
    return successResponse(res, webhooks);
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(registerWebhookSchema, 'body'), async (req, res, next) => {
  try {
    const webhook = await webhookService.registerWebhook(req.user.id, req.body);
    return successResponse(res, webhook, 'Webhook registered successfully', { code: 201 });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await webhookService.deleteWebhook(req.user.id, req.params.id);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
