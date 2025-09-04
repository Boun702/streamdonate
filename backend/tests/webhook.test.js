const request = require('supertest');
const app = require('../index');

describe('Webhook API', () => {
  describe('POST /api/payment/webhook', () => {
    it('should process webhook successfully', async () => {
      const webhookData = {
        transactionId: 'test_txn_123',
        tag1: 'test_streamer',
        tag2: 'order_123',
        status: 'success',
        amount: 50000,
        currency: 'LAK'
      };

      const response = await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(200);

      expect(response.body.message).toBe('Webhook processed successfully');
    });

    it('should handle duplicate webhook (idempotency)', async () => {
      const webhookData = {
        transactionId: 'test_txn_duplicate',
        tag1: 'test_streamer',
        tag2: 'order_duplicate',
        status: 'success',
        amount: 25000,
        currency: 'LAK'
      };

      // First webhook
      await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(200);

      // Duplicate webhook should be ignored
      const response = await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(200);

      expect(response.body.message).toBe('Already processed');
    });

    it('should reject webhook without transactionId', async () => {
      const webhookData = {
        tag1: 'test_streamer',
        tag2: 'order_123',
        status: 'success',
        amount: 50000,
        currency: 'LAK'
      };

      const response = await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(400);

      expect(response.body.error).toBe('transactionId is required');
    });

    it('should handle failed payment status', async () => {
      const webhookData = {
        transactionId: 'test_txn_failed',
        tag1: 'test_streamer',
        tag2: 'order_failed',
        status: 'failed',
        amount: 50000,
        currency: 'LAK'
      };

      const response = await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(200);

      expect(response.body.message).toBe('Webhook processed successfully');
    });
  });

  describe('Webhook Security', () => {
    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/payment/webhook')
        .send('invalid json')
        .expect(400);
    });

    it('should handle very large payload', async () => {
      const largePayload = {
        transactionId: 'test_large',
        tag1: 'test_streamer',
        tag2: 'order_large',
        status: 'success',
        amount: 50000,
        currency: 'LAK',
        largeField: 'x'.repeat(10000) // 10KB string
      };

      const response = await request(app)
        .post('/api/payment/webhook')
        .send(largePayload)
        .expect(200);
    });
  });
});

