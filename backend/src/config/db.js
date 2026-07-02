'use strict';

const mongoose = require('mongoose');

/**
 * Connects to MongoDB using MONGODB_URI environment variable.
 *
 * Supports both:
 *   - mongodb+srv://  (Atlas SRV — recommended for Atlas)
 *   - mongodb://      (direct connection — Atlas shards or local)
 *
 * Logs detailed connection info on success.
 * Logs the specific error reason on failure (no process.exit — server stays up).
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('[db] ✗ MONGODB_URI is not set in .env');
    console.error('[db] Copy backend/.env.example to backend/.env and fill in your Atlas URI');
    return;
  }

  // Detect URI type for clearer logging
  const isSRV     = uri.startsWith('mongodb+srv://');
  const isDirect  = uri.startsWith('mongodb://');
  const uriType   = isSRV ? 'Atlas SRV (mongodb+srv)' : isDirect ? 'Direct (mongodb://)' : 'Unknown';

  // Extract hostname for logging (hide credentials)
  let displayHost = 'unknown';
  try {
    const withoutProtocol = uri.replace(/^mongodb(\+srv)?:\/\/[^@]+@/, '');
    displayHost = withoutProtocol.split('/')[0].split('?')[0];
  } catch {}

  console.log(`[db] Connecting to MongoDB...`);
  console.log(`[db] Type: ${uriType}`);
  console.log(`[db] Host: ${displayHost}`);

  const options = {
    serverSelectionTimeoutMS: 15000,   // 15s to find a server
    connectTimeoutMS:         15000,   // 15s for initial connection
    socketTimeoutMS:          45000,   // 45s for socket operations
    maxPoolSize:              10,
    retryWrites:              true,
    // For direct connections (non-SRV), help with Atlas replica set discovery
    ...(isDirect && !isSRV ? { directConnection: false } : {}),
  };

  try {
    const conn = await mongoose.connect(uri, options);

    const { host, port, name } = conn.connection;
    console.log(`[db] ✓ MongoDB Connected`);
    console.log(`[db]   Database : ${name}`);
    console.log(`[db]   Host     : ${host}${port ? `:${port}` : ''}`);
    console.log(`[db]   State    : ready`);

  } catch (err) {
    console.error(`[db] ✗ MongoDB connection FAILED`);
    console.error(`[db]   Error    : ${err.message}`);

    // Specific actionable diagnoses
    if (err.message.includes('ENOTFOUND') || err.message.includes('querySrv')) {
      console.error('[db]   Cause    : DNS resolution failed — Atlas hostname cannot be reached');
      console.error('[db]   Fix      : Check Network Access in Atlas → add 0.0.0.0/0');
      console.error('[db]   Fix      : Or check your internet/VPN connection');
    } else if (err.message.includes('bad auth') || err.message.includes('Authentication failed')) {
      console.error('[db]   Cause    : Invalid MongoDB username or password');
      console.error('[db]   Fix      : Verify MONGODB_URI credentials in .env');
    } else if (err.message.includes('ECONNREFUSED')) {
      console.error('[db]   Cause    : Connection refused — MongoDB not running at the target host');
      console.error('[db]   Fix      : For local dev, start MongoDB service');
      console.error('[db]   Fix      : For Atlas, verify the cluster is not paused');
    } else if (err.message.includes('timed out') || err.message.includes('ETIMEDOUT')) {
      console.error('[db]   Cause    : Connection timed out');
      console.error('[db]   Fix      : Check Atlas Network Access IP whitelist');
      console.error('[db]   Fix      : Try adding 0.0.0.0/0 in Atlas → Security → Network Access');
    } else if (err.message.includes('ECONNRESET')) {
      console.error('[db]   Cause    : Connection reset — likely a firewall or network issue');
    }

    console.error('[db]   URI Type :', uriType);
    console.error('[db]   Host     :', displayHost);
    console.error('[db]   Server will continue without database — all DB operations will fail');
    // Do NOT call process.exit() — let the server serve /health and informative 503 errors
  }

  // Handle disconnection events after initial connection
  mongoose.connection.on('disconnected', () => {
    console.warn('[db] ⚡ MongoDB disconnected — attempting reconnect...');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[db] ✓ MongoDB reconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB runtime error:', err.message);
  });
};

/**
 * Returns true if MongoDB is currently connected.
 * Used by health check and middleware to return 503 gracefully.
 */
const isConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, isConnected };
