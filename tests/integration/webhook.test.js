const request = require('supertest');
const app = require('../../src/app');

describe('Webhook Management Routes', () => {
  it('should reject unauthorized webhook access', async () => {
    const res = await request(app).get('/api/v1/account/webhooks');

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
