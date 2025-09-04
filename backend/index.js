require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const passport = require('passport');
const OAuth2Strategy = require('passport-oauth2');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Passport configuration for Streamlabs OAuth
passport.use('streamlabs', new OAuth2Strategy({
  authorizationURL: 'https://streamlabs.com/api/v2.0/authorize',
  tokenURL: 'https://streamlabs.com/api/v2.0/token',
  clientID: process.env.STREAMLABS_CLIENT_ID,
  clientSecret: process.env.STREAMLABS_CLIENT_SECRET,
  callbackURL: process.env.STREAMLABS_REDIRECT_URI
}, (accessToken, refreshToken, profile, done) => {
  // Store the access token for the streamer
  return done(null, { accessToken, refreshToken });
}));

app.use(passport.initialize());

// Routes
app.use('/api/donate', require('./routes/donate'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/streamer', require('./routes/streamer'));
app.use('/auth', require('./routes/auth'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

