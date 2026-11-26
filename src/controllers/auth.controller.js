const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { UserRepository, sanitizeUser } = require('../models/user.model');
const { JWT_SECRET } = require('../middleware/auth.middleware');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: maxAgeMs
  };
}

async function getRegisterPage(req, res) {
  if (req.user) return res.redirect('/');
  res.render('register', { error: null });
}

async function postRegister(req, res) {
  const { username, email, password } = req.body;

  if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).render('register', { error: 'Invalid input format.' });
  }

  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanUsername || !cleanEmail || !password) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    return res.render('register', { error: 'All fields are required.' });
  }

  if (cleanUsername.length < 2 || cleanUsername.length > 30 || !/^[a-zA-Z0-9_.\- ]+$/.test(cleanUsername)) {
    return res.status(400).render('register', { error: 'Username must be 2–30 characters (letters, numbers, _, ., -).' });
  }

  if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 120) {
    return res.status(400).render('register', { error: 'Please enter a valid email address.' });
  }

  if (password.length < 6 || password.length > 128) {
    return res.status(400).render('register', { error: 'Password must be between 6 and 128 characters.' });
  }

  try {
    const existingUser = await UserRepository.findByUsernameOrEmail(cleanUsername, cleanEmail);
    if (existingUser) {
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(400).json({ success: false, message: 'Username or email already in use.' });
      }
      return res.render('register', { error: 'Username or email already in use.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await UserRepository.create({
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword
    });

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, getCookieOptions(7 * 24 * 60 * 60 * 1000));

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success: true, user: sanitizeUser(user) });
    }
    return res.redirect('/');
  } catch (err) {
    console.error("Register error:", err.message);
    return res.render('register', { error: 'Registration failed. Please try again.' });
  }
}

async function getLoginPage(req, res) {
  if (req.user) return res.redirect('/');
  res.render('login', { error: typeof req.query.error === 'string' ? req.query.error.slice(0, 120) : null });
}

async function postLogin(req, res) {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(400).json({ success: false, message: 'Email and password required.' });
    }
    return res.render('login', { error: 'Email and password required.' });
  }

  try {
    const user = await UserRepository.findByEmail(email.trim().toLowerCase());
    if (!user) {
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }
      return res.render('login', { error: 'Invalid email or password.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }
      return res.render('login', { error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, getCookieOptions(7 * 24 * 60 * 60 * 1000));

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success: true, user: sanitizeUser(user) });
    }
    return res.redirect('/');
  } catch (err) {
    console.error("Login error:", err.message);
    return res.render('login', { error: 'Server error during login.' });
  }
}

async function guestLogin(req, res) {
  try {
    const randomSuffix = crypto.randomBytes(3).toString('hex');
    const randomSecret = crypto.randomBytes(24).toString('hex');
    const guestUser = await UserRepository.create({
      username: `Guest_${randomSuffix}`,
      email: `guest_${Date.now()}_${randomSuffix}@demo.local`,
      password: await bcrypt.hash(randomSecret, 8),
      avatar: "🎵"
    });

    const token = jwt.sign({ id: guestUser._id, username: guestUser.username }, JWT_SECRET, { expiresIn: '2d' });
    res.cookie('token', token, getCookieOptions(2 * 24 * 60 * 60 * 1000));

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success: true, user: sanitizeUser(guestUser) });
    }
    return res.redirect('/');
  } catch (err) {
    console.error("Guest login error:", err.message);
    return res.redirect('/auth/login');
  }
}

async function logout(req, res) {
  res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
  return res.redirect('/auth/login');
}

async function getProfile(req, res) {
  if (!req.user) {
    return res.json({ authenticated: false, user: null });
  }
  return res.json({
    authenticated: true,
    user: sanitizeUser(req.user)
  });
}

module.exports = {
  getRegisterPage,
  postRegister,
  getLoginPage,
  postLogin,
  guestLogin,
  logout,
  getProfile
};
