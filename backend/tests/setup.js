// Test setup file
require('dotenv').config({ path: '.env.test' });

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgres://test:test@localhost:5432/streamdonate_test';
process.env.PHA_PAY_SECRET_KEY = 'test_secret_key';
process.env.STREAMLABS_CLIENT_ID = 'test_client_id';
process.env.STREAMLABS_CLIENT_SECRET = 'test_client_secret';
process.env.SESSION_SECRET = 'test_session_secret';

// Global test setup
beforeAll(async () => {
  // Setup test database or mock services if needed
});

afterAll(async () => {
  // Cleanup after all tests
});

beforeEach(() => {
  // Reset mocks before each test
  jest.clearAllMocks();
});

afterEach(() => {
  // Cleanup after each test
});

