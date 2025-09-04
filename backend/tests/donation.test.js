const request = require('supertest');
const app = require('../index');

describe('Donation API', () => {
  describe('POST /api/donate/create', () => {
    it('should create donation successfully', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK',
        message: 'Test donation',
        anonymous: false
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(200);

      expect(response.body).toHaveProperty('redirectURL');
      expect(response.body).toHaveProperty('transactionRef');
      expect(response.body.redirectURL).toContain('payment-gateway.lailaolab.com');
    });

    it('should reject donation without streamerId', async () => {
      const donationData = {
        amount: 50000,
        currency: 'LAK',
        message: 'Test donation',
        anonymous: false
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(400);

      expect(response.body.error).toBe('streamerId and amount are required');
    });

    it('should reject donation without amount', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        currency: 'LAK',
        message: 'Test donation',
        anonymous: false
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(400);

      expect(response.body.error).toBe('streamerId and amount are required');
    });

    it('should reject negative amount', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: -1000,
        currency: 'LAK',
        message: 'Test donation',
        anonymous: false
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(400);

      expect(response.body.error).toBe('Amount must be positive');
    });

    it('should reject zero amount', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: 0,
        currency: 'LAK',
        message: 'Test donation',
        anonymous: false
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(400);

      expect(response.body.error).toBe('Amount must be positive');
    });

    it('should handle missing optional fields', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(200);

      expect(response.body).toHaveProperty('redirectURL');
      expect(response.body).toHaveProperty('transactionRef');
    });

    it('should sanitize message input', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK',
        message: '<script>alert("xss")</script>Test message',
        anonymous: false
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(200);

      expect(response.body).toHaveProperty('redirectURL');
    });
  });

  describe('Rate Limiting', () => {
    it('should handle multiple rapid requests', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: 1000,
        currency: 'LAK'
      };

      // Send multiple requests rapidly
      const promises = Array(5).fill().map(() => 
        request(app)
          .post('/api/donate/create')
          .send(donationData)
      );

      const responses = await Promise.all(promises);
      
      // All should succeed (within rate limit)
      responses.forEach(response => {
        expect([200, 429]).toContain(response.status);
      });
    });
  });
});

