const express = require('express');
const router = express.Router();

// GET /api/streamer/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get streamer data from database (implement database logic)
    // const streamer = await getStreamerById(id);
    
    // For now, return mock data
    const streamer = {
      id: id,
      handle: `streamer_${id}`,
      displayName: `Streamer ${id}`,
      profileImage: 'https://via.placeholder.com/150',
      description: 'Welcome to my stream! Thank you for your support!',
      isActive: true,
      streamlabsConnected: false,
      totalDonations: 0,
      recentDonations: []
    };

    if (!streamer) {
      return res.status(404).json({ error: 'Streamer not found' });
    }

    res.json(streamer);

  } catch (error) {
    console.error('Error fetching streamer:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/streamer/:id/donations
router.get('/:id/donations', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    // Get donations from database (implement database logic)
    // const donations = await getStreamerDonations(id, { limit, offset });

    // For now, return mock data
    const donations = [
      {
        id: 1,
        amount: 50000,
        currency: 'LAK',
        message: 'Great stream!',
        donorName: 'Anonymous',
        timestamp: new Date().toISOString()
      }
    ];

    res.json({
      donations,
      total: donations.length,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    console.error('Error fetching donations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/streamer/:id/settings
router.put('/:id/settings', async (req, res) => {
  try {
    const { id } = req.params;
    const { alertSound, alertAnimation, displayName, description } = req.body;

    // Update streamer settings in database (implement database logic)
    // await updateStreamerSettings(id, { alertSound, alertAnimation, displayName, description });

    res.json({ message: 'Settings updated successfully' });

  } catch (error) {
    console.error('Error updating streamer settings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

