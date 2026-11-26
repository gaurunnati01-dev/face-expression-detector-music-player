const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

router.get('/register', optionalAuth, authController.getRegisterPage);
router.post('/register', authController.postRegister);

router.get('/login', optionalAuth, authController.getLoginPage);
router.post('/login', authController.postLogin);

router.get('/guest', authController.guestLogin);
router.post('/guest', authController.guestLogin);

router.get('/logout', authController.logout);
router.post('/logout', authController.logout);

router.get('/me', optionalAuth, authController.getProfile);

module.exports = router;
