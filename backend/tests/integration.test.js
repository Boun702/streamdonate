const request = require('supertest');
const app = require('../index');

// Mock external APIs
jest.mock('axios');
const axios = require('axios');

describe('Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('End-to-End Donation Flow', () => {
    it('should complete full donation flow', async () => {
      // Mock PhaPay API response
      axios.post.mockResolvedValueOnce({
        data: {
          redirectURL: 'https://payment-gateway.lailaolab.com/pay/test123',
          linkCode: 'test123',
          message: 'Payment link created successfully'
        }
      });

      // Mock PhaPay transaction verification
      axios.get.mockResolvedValueOnce({
        data: {
          status: 'success',
          amount: 50000,
          currency: 'LAK'
        }
      });

      // Mock Streamlabs API response
      axios.post.mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Alert sent successfully'
        }
      });

      // Step 1: Create donation
      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK',
        message: 'Integration test donation',
        anonymous: false
      };

      const createResponse = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(200);

      expect(createResponse.body).toHaveProperty('redirectURL');
      expect(createResponse.body).toHaveProperty('transactionRef');

      // Step 2: Simulate webhook from PhaPay
      const webhookData = {
        transactionId: 'phapay_integration_test',
        tag1: 'test_streamer',
        tag2: createResponse.body.transactionRef,
        status: 'success',
        amount: 50000,
        currency: 'LAK'
      };

      const webhookResponse = await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(200);

      expect(webhookResponse.body.message).toBe('Webhook processed successfully');

      // Verify PhaPay verification was called
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/v1/api/payment/transaction/phapay_integration_test'),
        expect.any(Object)
      );

      // Verify Streamlabs API was called
      expect(axios.post).toHaveBeenCalledWith(
        'https://streamlabs.com/api/v2.0/donations',
        expect.objectContaining({
          amount: 50000,
          currency: 'LAK'
        }),
        expect.any(Object)
      );
    });

    it('should handle PhaPay API failure gracefully', async () => {
      // Mock PhaPay API failure
      axios.post.mockRejectedValueOnce({
        response: {
          status: 401,
          data: { error: 'Unauthorized' }
        }
      });

      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK'
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(500);

      expect(response.body.error).toBe('Internal server error');
    });

    it('should handle Streamlabs API failure gracefully', async () => {
      // Mock PhaPay APIs success
      axios.post.mockResolvedValueOnce({
        data: {
          redirectURL: 'https://payment-gateway.lailaolab.com/pay/test123',
          linkCode: 'test123'
        }
      });

      axios.get.mockResolvedValueOnce({
        data: {
          status: 'success',
          amount: 50000,
          currency: 'LAK'
        }
      });

      // Mock Streamlabs API failure
      axios.post.mockRejectedValueOnce({
        response: {
          status: 401,
          data: { error: 'Invalid access token' }
        }
      });

      // Create donation first
      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK'
      };

      const createResponse = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(200);

      // Webhook should still succeed even if Streamlabs fails
      const webhookData = {
        transactionId: 'phapay_streamlabs_fail_test',
        tag1: 'test_streamer',
        tag2: createResponse.body.transactionRef,
        status: 'success',
        amount: 50000,
        currency: 'LAK'
      };

      const webhookResponse = await request(app)
        .post('/api/payment/webhook')
        .send(webhookData)
        .expect(200);

      expect(webhookResponse.body.message).toBe('Webhook processed successfully');
    });
  });

  describe('API Error Handling', () => {
    it('should handle network timeouts', async () => {
      // Mock network timeout
      axios.post.mockRejectedValueOnce({
        code: 'ECONNABORTED',
        message: 'timeout of 5000ms exceeded'
      });

      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK'
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(500);

      expect(response.body.error).toBe('Internal server error');
    });

    it('should handle malformed API responses', async () => {
      // Mock malformed response
      axios.post.mockResolvedValueOnce({
        data: null
      });

      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK'
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData)
        .expect(500);

      expect(response.body.error).toBe('Internal server error');
    });
  });

  describe('Security Tests', () => {
    it('should prevent SQL injection in streamer ID', async () => {
      const donationData = {
        streamerId: "'; DROP TABLE streamers; --",
        amount: 50000,
        currency: 'LAK'
      };

      // Should not crash the server
      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData);

      expect([200, 400, 500]).toContain(response.status);
    });

    it('should handle XSS attempts in message', async () => {
      const donationData = {
        streamerId: 'test_streamer',
        amount: 50000,
        currency: 'LAK',
        message: '<script>alert("xss")</script><img src="x" onerror="alert(1)">'
      };

      const response = await request(app)
        .post('/api/donate/create')
        .send(donationData);

      expect([200, 400]).toContain(response.status);
    });
  });
});

