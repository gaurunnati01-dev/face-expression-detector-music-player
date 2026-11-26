const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { optionalAuth, createRateLimiter } = require('../middleware/auth.middleware');

// Strict rate limiter for auth endpoints (prevent brute-force & account spam)
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please try again in a few minutes.'
});

router.get('/register', optionalAuth, authController.getRegisterPage);
router.post('/register', authLimiter, authController.postRegister);

router.get('/login', optionalAuth, authController.getLoginPage);
router.post('/login', authLimiter, authController.postLogin);

router.get('/guest', authLimiter, authController.guestLogin);
router.post('/guest', authLimiter, authController.guestLogin);

router.get('/logout', authController.logout);
router.post('/logout', authController.logout);

router.get('/me', optionalAuth, authController.getProfile);

module.exports = router;
