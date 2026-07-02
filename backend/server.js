'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// ---------------------------------------------------------------------------
// App initialisation
// ---------------------------------------------------------------------------
const app = express();
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// Database connection
// ---------------------------------------------------------------------------
try {
  const { connectDB } = require('./src/config/db');
  connectDB().catch((err) => {
    console.error('[server] DB connection error:', err.message);
  });
} catch (err) {
  if (err.code === 'MODULE_NOT_FOUND') {
    console.warn('[server] src/config/db.js not found — skipping DB connection');
  } else {
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Security middleware
// ---------------------------------------------------------------------------
// Helmet with relaxed CSP to allow Google Maps iframe and Cloudinary images
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:    ["'self'"],
      scriptSrc:     ["'self'", "'unsafe-inline'", 'maps.googleapis.com', 'maps.gstatic.com'],
      styleSrc:      ["'self'", "'unsafe-inline'", 'fonts.googleapis.com', 'maps.googleapis.com'],
      fontSrc:       ["'self'", 'fonts.gstatic.com', 'fonts.googleapis.com'],
      imgSrc:        ["'self'", 'data:', 'blob:', '*.cloudinary.com', '*.unsplash.com', 'maps.gstatic.com', 'maps.googleapis.com', '*.google.com', '*.googleapis.com'],
      frameSrc:      ["'self'", 'https://www.google.com', 'https://maps.google.com', 'https://www.google.com/maps'],
      connectSrc:    ["'self'", '*.google.com', '*.googleapis.com', '*.cloudinary.com'],
      workerSrc:     ["'self'", 'blob:'],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS — allow only the configured client and admin origins
const allowedOrigins = [
  process.env.CLIENT_ORIGIN,
  process.env.ADMIN_ORIGIN,
].filter(Boolean); // remove undefined/empty values

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. server-to-server, curl, Postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS policy: origin "${origin}" is not allowed`));
    },
    credentials: true,
  })
);

// ---------------------------------------------------------------------------
// Body parsers
// ---------------------------------------------------------------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------------------------------------------------------------------
// Rate limiter — applied to all /api/v1 routes (100 req / 15 min)
// ---------------------------------------------------------------------------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,  // Return rate-limit info in `RateLimit-*` headers
  legacyHeaders: false,   // Disable `X-RateLimit-*` headers
  message: { message: 'Too many requests, please try again later.' },
});

app.use('/api/v1', apiLimiter);

// ---------------------------------------------------------------------------
// Health endpoint — shows DB connectivity status
// ---------------------------------------------------------------------------
app.get('/health', (req, res) => {
  try {
    const { isConnected } = require('./src/config/db');
    const dbOk = isConnected();
    res.status(dbOk ? 200 : 503).json({
      status: dbOk ? 'ok' : 'degraded',
      database: dbOk ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(200).json({ status: 'ok', database: 'unknown' });
  }
});

// ---------------------------------------------------------------------------
// API routes — mounted under /api/v1
// Route files are loaded conditionally so the server starts even before they
// are created.
// ---------------------------------------------------------------------------
const mountRoute = (path, modulePath) => {
  try {
    const router = require(modulePath);
    app.use(path, router);
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') {
      console.warn(`[server] Route module "${modulePath}" not found — skipping`);
    } else {
      throw err;
    }
  }
};

mountRoute('/api/v1/auth',         './src/routes/authRoutes');
mountRoute('/api/v1/services',     './src/routes/servicesRoutes');
mountRoute('/api/v1/projects',     './src/routes/projectsRoutes');
mountRoute('/api/v1/gallery',      './src/routes/galleryRoutes');
mountRoute('/api/v1/leads',        './src/routes/leadsRoutes');
mountRoute('/api/v1/testimonials', './src/routes/testimonialsRoutes');
mountRoute('/api/v1/settings',     './src/routes/settingsRoutes');
mountRoute('/api/v1/dashboard',    './src/routes/dashboardRoutes');
mountRoute('/api/v1/webhook',      './src/whatsapp/webhookHandler');
mountRoute('/api/whatsapp',        './src/whatsapp/routes/webhookRoutes');
mountRoute('/api/leads',           './src/leads/routes/leadsRoutes');
mountRoute('/api/notifications',   './src/notifications/routes/notificationRoutes');
mountRoute('/api/site-visits',     './src/siteVisits/routes/siteVisitRoutes');

// ---------------------------------------------------------------------------
// Global error handler — must be the last middleware
// ---------------------------------------------------------------------------
let errorHandler;
try {
  errorHandler = require('./src/middleware/errorHandler');
} catch (err) {
  if (err.code === 'MODULE_NOT_FOUND') {
    // Inline fallback until middleware/errorHandler.js is created (Task 2.5)
    errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
      console.error(err.stack);
      const status = err.statusCode || 500;
      const message = status === 500 ? 'Internal server error' : err.message;
      res.status(status).json({
        message,
        ...(err.errors && { errors: err.errors }),
      });
    };
  } else {
    throw err;
  }
}

app.use(errorHandler);

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`[server] MM Interior API running on port ${PORT}`);
});

module.exports = app; // exported for testing
