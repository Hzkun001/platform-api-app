const request = require('supertest');
const app = require('../../src/app');

describe('Billing & Payment Gateway Routes', () => {
  it('should reject unauthorized checkout requests', async () => {
    const res = await request(app)
      .post('/api/v1/billing/checkout')
      .send({ planSlug: 'STARTER' });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject invalid webhook payloads', async () => {
    const res = await request(app)
      .post('/api/v1/billing/webhook')
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
