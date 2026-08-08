const prisma = require('../config/database');
const redis = require('../config/redis');
const { BadRequestError, NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

class BillingService {
  /**
   * Create a checkout transaction for upgrading to a target plan
   */
  async createCheckout(userId, planSlug) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const targetPlan = await prisma.plan.findUnique({
      where: { slug: planSlug.toUpperCase() },
    });

    if (!targetPlan) {
      throw new BadRequestError(`Target plan '${planSlug}' is not valid`);
    }

    if (user.planId === targetPlan.id) {
      throw new BadRequestError(`User is already subscribed to ${targetPlan.name} plan`);
    }

    // Create PENDING transaction
    const transaction = await prisma.transaction.create({
      data: {
        userId: user.id,
        planId: targetPlan.id,
        amount: targetPlan.price,
        status: 'PENDING',
        snapToken: `snap_mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        paymentMethod: 'MIDTRANS_SIMULATED',
      },
      include: { plan: true },
    });

    return {
      transactionId: transaction.id,
      amount: transaction.amount,
      planName: targetPlan.name,
      snapToken: transaction.snapToken,
      redirectUrl: `https://app.sandbox.midtrans.com/snap/v2/vtweb/${transaction.snapToken}`,
      instructions: 'Gunakan endpoint webhook atau tombol konfirmasi simulasi untuk memproses pembayaran ini.',
    };
  }

  /**
   * Handle Midtrans / Xendit payment notification webhook
   */
  async processWebhookNotification(payload) {
    const { transactionId, status, paymentType } = payload;

    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { user: true, plan: true },
    });

    if (!transaction) {
      throw new NotFoundError(`Transaction ID '${transactionId}' not found`);
    }

    let newStatus = transaction.status;

    if (['SETTLED', 'settlement', 'capture', 'success'].includes(status)) {
      newStatus = 'SETTLED';

      // Upgrade User Plan
      await prisma.user.update({
        where: { id: transaction.userId },
        data: { planId: transaction.planId },
      });

      // Clear monthly usage counter in Redis to give full new plan quota immediately
      const currentMonth = new Date().toISOString().substring(0, 7);
      const counterKey = `usage:${transaction.userId}:${currentMonth}`;
      await redis.safeCall('del', counterKey);

      logger.info(`🎉 User '${transaction.user.email}' upgraded to plan '${transaction.plan.name}'!`);
    } else if (['EXPIRED', 'expire'].includes(status)) {
      newStatus = 'EXPIRED';
    } else if (['FAILED', 'cancel', 'deny'].includes(status)) {
      newStatus = 'FAILED';
    }

    const updatedTx = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        status: newStatus,
        paymentMethod: paymentType || transaction.paymentMethod,
      },
    });

    return {
      transactionId: updatedTx.id,
      status: updatedTx.status,
      message: `Transaction status updated to ${updatedTx.status}`,
    };
  }

  /**
   * Get user's transaction billing history
   */
  async getBillingHistory(userId) {
    return prisma.transaction.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}

module.exports = new BillingService();
