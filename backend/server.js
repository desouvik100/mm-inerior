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
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// Database connection (cached promise for both long-running & serverless)
// ---------------------------------------------------------------------------
const mongoose = require('mongoose');

let dbPromise = null;
const ensureDB = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }
  if (!dbPromise) {
    try {
      const { connectDB } = require('./src/config/db');
      dbPromise = connectDB()
        .catch((err) => {
          console.error('[server] DB connection error:', err.message);
        })
        .finally(() => {
          if (mongoose.connection.readyState !== 1) {
            dbPromise = null;
          }
        });
    } catch (err) {
      if (err.code === 'MODULE_NOT_FOUND') {
        console.warn('[server] src/config/db.js not found — skipping DB connection');
        dbPromise = Promise.resolve();
      } else {
        throw err;
      }
    }
  }
  return dbPromise;
};

ensureDB();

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

// CORS — allow configured client/admin origins (comma-separated, trailing-slash safe)
const parseOrigins = (val) =>
  (val || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const allowedOrigins = [
  ...parseOrigins(process.env.CLIENT_ORIGIN),
  ...parseOrigins(process.env.ADMIN_ORIGIN),
  'https://mm-inteior.vercel.app',
];

const hasVercelOrigin = allowedOrigins.some((o) => o.endsWith('.vercel.app'));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. server-to-server, curl, Postman)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) return callback(null, true);
      if (hasVercelOrigin && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)) {
        return callback(null, true);
      }
      callback(new Error(`CORS policy: origin "${origin}" is not allowed`));
    },
    credentials: true,
  })
);

// Ensure DB connection is ready on serverless cold starts
app.use(async (req, res, next) => {
  await ensureDB();
  next();
});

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
// Root & Health endpoints
// ---------------------------------------------------------------------------
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'MM Interior API',
    health: '/health',
    api: '/api/v1',
  });
});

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
const mountRoute = (path, loadRouter) => {
  try {
    const router = loadRouter();
    app.use(path, router);
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') {
      console.warn(`[server] Route module for "${path}" not found — skipping`);
    } else {
      throw err;
    }
  }
};

mountRoute('/api/v1/auth',         () => require('./src/routes/authRoutes'));
mountRoute('/api/v1/services',     () => require('./src/routes/servicesRoutes'));
mountRoute('/api/v1/projects',     () => require('./src/routes/projectsRoutes'));
mountRoute('/api/v1/gallery',      () => require('./src/routes/galleryRoutes'));
mountRoute('/api/v1/leads',        () => require('./src/routes/leadsRoutes'));
mountRoute('/api/v1/testimonials', () => require('./src/routes/testimonialsRoutes'));
mountRoute('/api/v1/settings',     () => require('./src/routes/settingsRoutes'));
mountRoute('/api/v1/dashboard',    () => require('./src/routes/dashboardRoutes'));
mountRoute('/api/v1/webhook',      () => require('./src/whatsapp/webhookHandler'));
mountRoute('/api/whatsapp',        () => require('./src/whatsapp/routes/webhookRoutes'));
mountRoute('/api/leads',           () => require('./src/leads/routes/leadsRoutes'));
mountRoute('/api/notifications',   () => require('./src/notifications/routes/notificationRoutes'));
mountRoute('/api/site-visits',     () => require('./src/siteVisits/routes/siteVisitRoutes'));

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
// Start server (only when run directly; skipped when imported as serverless/test)
// ---------------------------------------------------------------------------
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[server] MM Interior API running on port ${PORT}`);
  });
}

module.exports = app; // exported for Vercel serverless & testing
