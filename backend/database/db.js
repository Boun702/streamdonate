const { Pool } = require('pg');

// Database configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://user:password@localhost:5432/streamdonate',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test database connection
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Database connection error:', err);
});

// Database helper functions
const db = {
  // Execute query
  query: (text, params) => pool.query(text, params),

  // Get streamer by ID
  getStreamerById: async (id) => {
    const result = await pool.query('SELECT * FROM streamers WHERE id = $1', [id]);
    return result.rows[0];
  },

  // Get streamer by handle
  getStreamerByHandle: async (handle) => {
    const result = await pool.query('SELECT * FROM streamers WHERE handle = $1', [handle]);
    return result.rows[0];
  },

  // Create or update streamer
  upsertStreamer: async (streamerData) => {
    const { streamlabsId, displayName, accessToken, refreshToken, handle } = streamerData;
    
    const result = await pool.query(`
      INSERT INTO streamers (streamlabs_id, display_name, streamlabs_access_token, streamlabs_refresh_token, handle)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (streamlabs_id) 
      DO UPDATE SET 
        display_name = EXCLUDED.display_name,
        streamlabs_access_token = EXCLUDED.streamlabs_access_token,
        streamlabs_refresh_token = EXCLUDED.streamlabs_refresh_token,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `, [streamlabsId, displayName, accessToken, refreshToken, handle || streamlabsId]);
    
    return result.rows[0];
  },

  // Store pending transaction
  storePendingTransaction: async (transactionData) => {
    const { internalOrderId, streamerId, amount, currency, message, anonymous } = transactionData;
    
    const result = await pool.query(`
      INSERT INTO transactions (internal_order_id, streamer_id, amount, currency, message, anonymous)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [internalOrderId, streamerId, amount, currency, message, anonymous]);
    
    return result.rows[0];
  },

  // Update transaction status
  updateTransactionStatus: async (internalOrderId, status, phaPayTransactionId = null) => {
    const result = await pool.query(`
      UPDATE transactions 
      SET status = $2, phapay_transaction_id = $3, updated_at = CURRENT_TIMESTAMP
      WHERE internal_order_id = $1
      RETURNING *
    `, [internalOrderId, status, phaPayTransactionId]);
    
    return result.rows[0];
  },

  // Create donation record
  createDonationRecord: async (donationData) => {
    const { transactionId, streamerId, amount, currency, message, donorName, anonymous } = donationData;
    
    const result = await pool.query(`
      INSERT INTO donations (transaction_id, streamer_id, amount, currency, message, donor_name, anonymous)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [transactionId, streamerId, amount, currency, message, donorName, anonymous]);
    
    return result.rows[0];
  },

  // Get streamer donations
  getStreamerDonations: async (streamerId, options = {}) => {
    const { limit = 10, offset = 0 } = options;
    
    const result = await pool.query(`
      SELECT * FROM donations 
      WHERE streamer_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `, [streamerId, limit, offset]);
    
    return result.rows;
  },

  // Update streamer settings
  updateStreamerSettings: async (streamerId, settings) => {
    const { alertSound, alertAnimation, displayName, description } = settings;
    
    const result = await pool.query(`
      UPDATE streamers 
      SET alert_sound = $2, alert_animation = $3, display_name = $4, description = $5, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `, [streamerId, alertSound, alertAnimation, displayName, description]);
    
    return result.rows[0];
  },

  // Disconnect Streamlabs
  disconnectStreamlabs: async (streamerId) => {
    const result = await pool.query(`
      UPDATE streamers 
      SET streamlabs_access_token = NULL, streamlabs_refresh_token = NULL, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `, [streamerId]);
    
    return result.rows[0];
  }
};

module.exports = db;

