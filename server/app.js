const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { PUBLIC_DIR, IS_PROD, IS_VERCEL, USE_POSTGRES, isJwtConfigured, getJwtSecret } = require('./config');
const { initDatabase } = require('./db');

const authRoutes = require('./routes/auth');
const trackingRoutes = require('./routes/tracking');
const adminRoutes = require('./routes/admin');
const inquiriesRoutes = require('./routes/inquiries');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers tuned for fonts, Leaflet tiles, WebGL/Three.js, and local/Unsplash photography
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://unpkg.com',
            'https://cdn.jsdelivr.net',
            'https://cdnjs.cloudflare.com'
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://fonts.googleapis.com',
            'https://unpkg.com',
            'https://cdn.jsdelivr.net'
          ],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: [
            "'self'",
            'data:',
            'blob:',
            'https://*.tile.openstreetmap.org',
            'https://*.basemaps.cartocdn.com',
            'https://images.unsplash.com',
            'https://unpkg.com'
          ],
          connectSrc: [
            "'self'",
            'https://*.tile.openstreetmap.org',
            'https://*.basemaps.cartocdn.com'
          ],
          workerSrc: ["'self'", 'blob:'],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"]
        }
      },
      crossOriginEmbedderPolicy: false
    })
  );

  // Global API rate limiter
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use('/api', apiLimiter);

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Health endpoint (always responds even if env vars are missing, reports diagnostics)
  app.get('/api/health', (req, res) => {
    res.json({
      status: isJwtConfigured() && (!IS_VERCEL || USE_POSTGRES) ? 'ok' : 'misconfigured',
      service: 'Global Freight Logistics API',
      runtime: IS_VERCEL ? 'vercel-serverless' : 'node',
      database: USE_POSTGRES ? 'postgresql' : IS_VERCEL ? 'missing-DATABASE_URL' : 'sqlite',
      jwtConfigured: isJwtConfigured(),
      timestamp: new Date().toISOString()
    });
  });

  // Ensure JWT secret and database schema are ready once per warm runtime before API handlers execute
  app.use('/api', async (req, res, next) => {
    try {
      getJwtSecret();
      await initDatabase();
      next();
    } catch (err) {
      next(err);
    }
  });

  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/track', trackingRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/inquiries', inquiriesRoutes);

  // Unknown API route handler
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Local static serving & SPA fallback (on Vercel, Edge CDN handles public/ automatically via vercel.json)
  if (!IS_VERCEL) {
    app.use(
      express.static(PUBLIC_DIR, {
        maxAge: IS_PROD ? '7d' : 0,
        etag: true
      })
    );

    app.get('*', (req, res) => {
      res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
    });
  }

  // Global error handler
  app.use((err, req, res, next) => {
    console.error('[GFL] Server error:', err.message);
    if (res.headersSent) return next(err);
    const message =
      err.message && err.message.startsWith('[GFL]')
        ? err.message
        : 'An unexpected server error occurred. Please try again.';
    res.status(500).json({ error: message });
  });

  return app;
}

module.exports = { createApp };
