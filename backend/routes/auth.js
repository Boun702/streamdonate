const express = require('express');
const passport = require('passport');
const router = express.Router();

// GET /auth/streamlabs
router.get('/streamlabs', passport.authenticate('streamlabs', {
  scope: ['donations.create', 'alerts.create']
}));

// GET /auth/streamlabs/callback
router.get('/streamlabs/callback', 
  passport.authenticate('streamlabs', { session: false }),
  async (req, res) => {
    try {
      const { accessToken, refreshToken } = req.user;
      
      // Get user info from Streamlabs
      const userInfo = await getStreamlabsUserInfo(accessToken);
      
      if (!userInfo.success) {
        return res.redirect('/dashboard?error=auth_failed');
      }

      // Store or update streamer in database (implement database logic)
      // await upsertStreamer({
      //   streamlabsId: userInfo.data.id,
      //   displayName: userInfo.data.display_name,
      //   accessToken,
      //   refreshToken
      // });

      // Redirect to dashboard with success
      res.redirect('/dashboard?connected=true');

    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect('/dashboard?error=auth_failed');
    }
  }
);

// GET /auth/streamlabs/disconnect
router.post('/streamlabs/disconnect', async (req, res) => {
  try {
    const { streamerId } = req.body;

    // Remove Streamlabs connection from database (implement database logic)
    // await disconnectStreamlabs(streamerId);

    res.json({ message: 'Streamlabs disconnected successfully' });

  } catch (error) {
    console.error('Error disconnecting Streamlabs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

async function getStreamlabsUserInfo(accessToken) {
  try {
    const axios = require('axios');
    
    const response = await axios.get('https://streamlabs.com/api/v2.0/user', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    return {
      success: true,
      data: response.data
    };

  } catch (error) {
    console.error('Streamlabs user info error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

module.exports = router;

