const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { UserRepository, sanitizeUser } = require('../models/user.model');

const JWT_SECRET = (() => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  console.warn('⚠️  JWT_SECRET not set or too short; using ephemeral runtime secret.');
  return crypto.randomBytes(32).toString('hex');
})();

async function authUser(req, res, next) {
  const token = req.cookies?.token;

  if (!token || typeof token !== 'string') {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    return res.redirect('/auth/login');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const user = await UserRepository.findById(decoded.id);

    if (!user) {
      res.clearCookie('token');
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(401).json({ success: false, message: 'Session expired.' });
      }
      return res.redirect('/auth/login');
    }

    req.user = sanitizeUser(user);
    next();
  } catch (err) {
    res.clearCookie('token');
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(401).json({ success: false, message: 'Invalid session.' });
    }
    return res.redirect('/auth/login');
  }
}

async function optionalAuth(req, res, next) {
  const token = req.cookies?.token;

  if (!token || typeof token !== 'string') {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const user = await UserRepository.findById(decoded.id);
    req.user = user ? sanitizeUser(user) : null;
  } catch (err) {
    req.user = null;
  }
  next();
}

/**
 * Scalable sliding-window in-memory rate limiter with periodic pruning.
 */
function createRateLimiter({ windowMs = 60_000, max = 60, message = 'Too many requests, please try again later.' } = {}) {
  const hits = new Map();

  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, Math.max(windowMs, 30_000));
  if (typeof timer.unref === 'function') timer.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(ip, entry);
      return next();
    }

    entry.count++;
    if (entry.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api/')) {
        return res.status(429).json({ success: false, message });
      }
      return res.status(429).send(message);
    }
    next();
  };
}

module.exports = {
  authUser,
  optionalAuth,
  createRateLimiter,
  JWT_SECRET
};
