const crypto = require('crypto');

const prisma = require('../config/database');
const { BadRequestError, NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

class WebhookService {
  /**
   * Register a new webhook endpoint for a user
   */
  async registerWebhook(userId, { url, events = ['earthquake.major'] }) {
    // Validate URL
    try {
      new URL(url);
    } catch (_) {
      throw new BadRequestError('Invalid Webhook URL format');
    }

    const secret = `whsec_${crypto.randomBytes(24).toString('hex')}`;

    const webhook = await prisma.webhook.create({
      data: {
        userId,
        url,
        secret,
        events,
      },
    });

    return webhook;
  }

  /**
   * List webhooks for a user
   */
  async listWebhooks(userId) {
    return prisma.webhook.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Delete a webhook
   */
  async deleteWebhook(userId, webhookId) {
    const webhook = await prisma.webhook.findFirst({
      where: { id: webhookId, userId },
    });

    if (!webhook) {
      throw new NotFoundError('Webhook not found');
    }

    await prisma.webhook.delete({
      where: { id: webhookId },
    });

    return { message: 'Webhook deleted successfully' };
  }

  /**
   * Broadcast event payload to all active webhooks subscribed to event type
   */
  async broadcastEvent(eventType, payload) {
    const webhooks = await prisma.webhook.findMany({
      where: {
        isActive: true,
        events: { has: eventType },
      },
    });

    if (webhooks.length === 0) return;

    logger.info(`📢 Broadcasting event '${eventType}' to ${webhooks.length} webhooks...`);

    const promises = webhooks.map(async (wh) => {
      const timestamp = Math.floor(Date.now() / 1000);
      const eventBody = JSON.stringify({
        event: eventType,
        timestamp,
        data: payload,
      });

      // Calculate HMAC SHA-256 signature for security verification
      const signature = wh.secret
        ? crypto.createHmac('sha256', wh.secret).update(eventBody).digest('hex')
        : null;

      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(wh.url, {
          method: 'POST',
          body: eventBody,
          headers: {
            'Content-Type': 'application/json',
            'X-Gateway-Event': eventType,
            'X-Gateway-Timestamp': timestamp,
            ...(signature ? { 'X-Gateway-Signature': signature } : {}),
          },
          signal: controller.signal
        });
        clearTimeout(id);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        logger.info(`✅ Webhook delivered to ${wh.url}`);
      } catch (err) {
        logger.warn(`❌ Webhook delivery failed for ${wh.url}: ${err.message}`);
      }
    });

    await Promise.allSettled(promises);
  }
}

module.exports = new WebhookService();
