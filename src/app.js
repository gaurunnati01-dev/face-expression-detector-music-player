require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const indexRoutes = require('./routes/index.routes');
const authRoutes = require('./routes/auth.routes');
const musicRoutes = require('./routes/music.routes');
const { createRateLimiter } = require('./middleware/auth.middleware');

const app = express();

// Security & Proxy Settings
app.disable('x-powered-by');
app.set('trust proxy', 1);

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://cdn.jsdelivr.net",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.cdnfonts.com",
      "font-src 'self' https://fonts.gstatic.com https://fonts.cdnfonts.com data:",
      "img-src 'self' https: data: blob:",
      "media-src 'self' https: blob:",
      "connect-src 'self' https: wss: ws:"
    ].join('; ')
  );
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Static assets & body parsers with strict payload limits
app.use(express.static(path.join(__dirname, '../public'), { maxAge: '1h' }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

// Health check for cloud platforms (Render, Railway, Fly, etc.)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: Math.round(process.uptime()) });
});

// API Rate Limiter
const apiLimiter = createRateLimiter({ windowMs: 60_000, max: 120 });

// Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/api/music', apiLimiter, musicRoutes);

// Fallback 404 handler
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'Endpoint not found.' });
  }
  res.status(404).render('login', { error: 'Page not found.' });
});

module.exports = app;
