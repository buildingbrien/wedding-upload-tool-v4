require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Import routes and configuration
const uploadRoutes = require('./src/routes/upload');
const { validateBuckets } = require('./src/config/supabase');

const app = express();
const PORT = process.env.PORT || 10000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration - allow all origins for development, specific origins for production
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, allow all origins
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // In production, allow specific origins
    const allowedOrigins = [
      'https://wedding-file-upload.netlify.app',
      'https://mellow-jelly-4fb31e.netlify.app',
      /\.netlify\.app$/,
      'http://localhost:3000',
      'http://localhost:5173'
    ];
    
    const isAllowed = allowedOrigins.some(allowedOrigin => {
      if (typeof allowedOrigin === 'string') {
        return origin === allowedOrigin;
      }
      if (allowedOrigin instanceof RegExp) {
        return allowedOrigin.test(origin);
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  preflightContinue: false,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests',
    message: 'Please try again later'
  }
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Wedding Venue Upload Tool API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// API routes
app.use('/api/upload', uploadRoutes);

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Wedding Venue Upload Tool API',
    version: '1.0.0',
    endpoints: {
      upload: {
        photos: 'POST /api/upload/photos',
        menus: 'POST /api/upload/menus',
        pricing: 'POST /api/upload/pricing',
        status: 'GET /api/upload/status'
      }
    },
    authentication: 'Bearer token or ?token=<access_token>',
    documentation: 'See README.md for detailed usage instructions'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
    message: 'The requested endpoint does not exist'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    success: false,
    error: error.message || 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

// Start server
async function startServer() {
  try {
    // Validate Supabase configuration
    console.log('🔧 Validating Supabase configuration...');
    const isValid = await validateBuckets();
    
    if (!isValid) {
      console.warn('⚠️  Bucket validation failed, but server will continue');
      console.warn('   Check your Supabase configuration and bucket setup');
    }

    // Start the server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Wedding Venue Upload Tool API running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API info: http://localhost:${PORT}/api`);
      console.log(`🔒 Authentication required for upload endpoints`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      
      if (isValid) {
        console.log('✅ Supabase buckets validated successfully');
      }
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

