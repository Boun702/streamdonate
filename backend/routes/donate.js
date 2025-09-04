const express = require('express');
const axios = require('axios');
const router = express.Router();

// POST /api/donate/create
router.post('/create', async (req, res) => {
  try {
    const { streamerId, amount, currency = 'LAK', message = '', anonymous = false } = req.body;

    // Validate input
    if (!streamerId || !amount) {
      return res.status(400).json({ error: 'streamerId and amount are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be positive' });
    }

    // Generate internal order ID
    const internalOrderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create PhaPay Payment Link
    const phaPayResponse = await createPhaPayPaymentLink({
      amount,
      currency,
      description: message || `Donation to streamer ${streamerId}`,
      tag1: streamerId, // Used to identify streamer in webhook
      tag2: internalOrderId // Internal reference
    });

    if (!phaPayResponse.success) {
      return res.status(500).json({ error: 'Failed to create payment link' });
    }

    // Store pending transaction in database (implement database logic)
    // await storePendingTransaction({
    //   internalOrderId,
    //   streamerId,
    //   amount,
    //   currency,
    //   message,
    //   anonymous,
    //   status: 'PENDING'
    // });

    res.json({
      redirectURL: phaPayResponse.redirectURL,
      linkCode: phaPayResponse.linkCode || internalOrderId,
      transactionRef: internalOrderId
    });

  } catch (error) {
    console.error('Error creating donation:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

async function createPhaPayPaymentLink({ amount, currency, description, tag1, tag2 }) {
  try {
    const phaPayKey = process.env.PHA_PAY_SECRET_KEY;
    if (!phaPayKey) {
      throw new Error('PhaPay secret key not configured');
    }

    const authHeader = Buffer.from(phaPayKey).toString('base64');

    const response = await axios.post(
      'https://payment-gateway.lailaolab.com/v1/api/link/payment-link',
      {
        amount,
        currency,
        description,
        tag1,
        tag2
      },
      {
        headers: {
          'Authorization': `Basic ${authHeader}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      redirectURL: response.data.redirectURL,
      linkCode: response.data.linkCode,
      message: response.data.message
    };

  } catch (error) {
    console.error('PhaPay API error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

module.exports = router;

