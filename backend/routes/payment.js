const express = require('express');
const axios = require('axios');
const router = express.Router();

// Store processed transaction IDs to prevent duplicates
const processedTransactions = new Set();

// POST /api/payment/webhook
router.post('/webhook', async (req, res) => {
  try {
    console.log('Webhook received:', JSON.stringify(req.body, null, 2));

    const { transactionId, tag1: streamerId, tag2: internalOrderId, status } = req.body;

    if (!transactionId) {
      return res.status(400).json({ error: 'transactionId is required' });
    }

    // Check for duplicate processing
    if (processedTransactions.has(transactionId)) {
      console.log(`Transaction ${transactionId} already processed, ignoring`);
      return res.status(200).json({ message: 'Already processed' });
    }

    // Verify transaction status with PhaPay API
    const verificationResult = await verifyPhaPayTransaction(transactionId);
    
    if (!verificationResult.success) {
      console.error('Failed to verify transaction:', verificationResult.error);
      return res.status(500).json({ error: 'Failed to verify transaction' });
    }

    const { status: verifiedStatus, amount, currency } = verificationResult.data;

    if (verifiedStatus === 'success' || verifiedStatus === 'completed') {
      // Mark as processed to prevent duplicates
      processedTransactions.add(transactionId);

      // Update database record (implement database logic)
      // await updateTransactionStatus(internalOrderId, 'PAID');
      
      // Create donation record (implement database logic)
      // const donation = await createDonationRecord({
      //   streamerId,
      //   amount,
      //   currency,
      //   transactionId,
      //   internalOrderId
      // });

      // Trigger Streamlabs alert
      const streamlabsResult = await triggerStreamlabsAlert({
        streamerId,
        amount,
        currency,
        message: req.body.message || 'Thank you for your donation!',
        donorName: req.body.anonymous ? 'Anonymous' : (req.body.donorName || 'Anonymous')
      });

      if (!streamlabsResult.success) {
        console.error('Failed to trigger Streamlabs alert:', streamlabsResult.error);
        // Don't fail the webhook, just log the error
      }

      console.log(`Successfully processed donation for streamer ${streamerId}`);
    }

    res.status(200).json({ message: 'Webhook processed successfully' });

  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

async function verifyPhaPayTransaction(transactionId) {
  try {
    const phaPayKey = process.env.PHA_PAY_SECRET_KEY;
    if (!phaPayKey) {
      throw new Error('PhaPay secret key not configured');
    }

    const authHeader = Buffer.from(phaPayKey).toString('base64');

    const response = await axios.get(
      `https://payment-gateway.lailaolab.com/v1/api/payment/transaction/${transactionId}`,
      {
        headers: {
          'Authorization': `Basic ${authHeader}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      data: response.data
    };

  } catch (error) {
    console.error('PhaPay verification error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

async function triggerStreamlabsAlert({ streamerId, amount, currency, message, donorName }) {
  try {
    // Get streamer's Streamlabs access token from database
    // const streamer = await getStreamerById(streamerId);
    // if (!streamer || !streamer.streamlabsAccessToken) {
    //   throw new Error('Streamer not found or Streamlabs not connected');
    // }

    // For now, use a placeholder token (implement database logic)
    const accessToken = 'PLACEHOLDER_ACCESS_TOKEN';

    const response = await axios.post(
      'https://streamlabs.com/api/v2.0/donations',
      {
        name: donorName,
        message: message,
        identifier: streamerId,
        amount: amount,
        currency: currency
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      data: response.data
    };

  } catch (error) {
    console.error('Streamlabs API error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

module.exports = router;

