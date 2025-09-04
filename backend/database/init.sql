-- StreamDonate Database Schema

-- Streamers table
CREATE TABLE IF NOT EXISTS streamers (
    id SERIAL PRIMARY KEY,
    handle VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    profile_image TEXT,
    description TEXT,
    streamlabs_id VARCHAR(100),
    streamlabs_access_token TEXT,
    streamlabs_refresh_token TEXT,
    alert_sound VARCHAR(50) DEFAULT 'default',
    alert_animation VARCHAR(50) DEFAULT 'default',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table (for tracking payment status)
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    internal_order_id VARCHAR(100) UNIQUE NOT NULL,
    streamer_id INTEGER REFERENCES streamers(id),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'LAK',
    message TEXT,
    anonymous BOOLEAN DEFAULT false,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, PAID, FAILED, CANCELLED
    phapay_transaction_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Donations table (successful donations)
CREATE TABLE IF NOT EXISTS donations (
    id SERIAL PRIMARY KEY,
    transaction_id INTEGER REFERENCES transactions(id),
    streamer_id INTEGER REFERENCES streamers(id),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'LAK',
    message TEXT,
    donor_name VARCHAR(100) DEFAULT 'Anonymous',
    anonymous BOOLEAN DEFAULT false,
    streamlabs_alert_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_streamers_handle ON streamers(handle);
CREATE INDEX IF NOT EXISTS idx_transactions_internal_order_id ON transactions(internal_order_id);
CREATE INDEX IF NOT EXISTS idx_transactions_phapay_id ON transactions(phapay_transaction_id);
CREATE INDEX IF NOT EXISTS idx_donations_streamer_id ON donations(streamer_id);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at);

-- Insert sample streamer for testing
INSERT INTO streamers (handle, display_name, description) 
VALUES ('test_streamer', 'Test Streamer', 'Welcome to my test stream!')
ON CONFLICT (handle) DO NOTHING;

