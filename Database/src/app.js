/**
 * Main Express Application
 * Configures middleware, routes, and database connection
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { sequelize } = require('./config/database');

// Load models (this initializes associations)
require('./models');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      'http://localhost:3000',
      'https://localhost:3000',
      'http://127.0.0.1:3000',
      'https://127.0.0.1:3000'
    ];
    if (!origin || allowed.includes(origin)) return callback(null, true);
    return callback(null, true); // allow other local origins during dev
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev')); // HTTP request logger
// Stripe webhook must be mounted with raw body BEFORE JSON parser
app.use('/api/payment', require('./routes/paymentWebhook'));
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Root route
app.get('/', (req, res) => {
  res.send('✅ IT Catalyst backend is running successfully!');
});

// Health check routes
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'IT Catalyst Backend is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    message: '✅ Backend is connected successfully!'
  });
});

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tests', require('./routes/tests'));
app.use('/api/test-attempts', require('./routes/testAttempts'));
app.use('/api/test', require('./routes/testStart'));
app.use('/api/employer', require('./routes/employerProfile'));
app.use('/api/candidate', require('./routes/candidateProfile'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/resumes', require('./routes/resumes')); // ✅ RESUME PARSER ROUTES
app.use('/api/payment', require('./routes/payment'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/admin', require('./routes/admin'));
// app.use('/api/users', require('./routes/users'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Database connection and setup
sequelize.authenticate()
  .then(async () => {
    console.log('✅ Database connection established successfully');
    
    // Fix PostgreSQL sequences (fixes auto-increment issues)
    try {
      const { fixAllSequences } = require('./utils/fixSequences');
      await fixAllSequences();
    } catch (error) {
      console.warn('⚠️  Warning: Could not fix sequences:', error.message);
    }
    
    // Ensure default roles exist in database
    try {
      const { ensureRoles } = require('./utils/ensureRoles');
      await ensureRoles();
    } catch (error) {
      console.warn('⚠️  Warning: Could not ensure roles exist:', error.message);
    }
  })
  .catch((error) => {
    console.error('❌ Unable to connect to the database:', error);
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      original: error.original?.message || error.original
    });
    console.error('⚠️  Please ensure:');
    console.error('   1. PostgreSQL service is running');
    console.error('   2. Database "' + process.env.DB_NAME + '" exists');
    console.error('   3. User "' + process.env.DB_USER + '" has access');
    console.error('   4. Connection details in .env are correct');
  });

module.exports = app;

