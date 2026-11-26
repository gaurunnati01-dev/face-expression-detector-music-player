const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { UserRepository } = require('../models/user.model');
const { JWT_SECRET } = require('../middleware/auth.middleware');

async function getRegisterPage(req, res) {
  if (req.user) return res.redirect('/');
  res.render('register', { error: null });
}

async function postRegister(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    return res.render('register', { error: 'All fields are required.' });
  }

  try {
    const existingUser = await UserRepository.findByUsernameOrEmail(username, email);
    if (existingUser) {
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(400).json({ success: false, message: 'Username or email already in use.' });
      }
      return res.render('register', { error: 'Username or email already in use.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await UserRepository.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword
    });

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success: true, user: { id: user._id, username: user.username, email: user.email } });
    }
    return res.redirect('/');
  } catch (err) {
    console.error("Register error:", err);
    return res.render('register', { error: 'Registration failed. Please try again.' });
  }
}

async function getLoginPage(req, res) {
  if (req.user) return res.redirect('/');
  res.render('login', { error: req.query.error || null });
}

async function postLogin(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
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
    res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success: true, user: { id: user._id, username: user.username } });
    }
    return res.redirect('/');
  } catch (err) {
    console.error("Login error:", err);
    return res.render('login', { error: 'Server error during login.' });
  }
}

async function guestLogin(req, res) {
  try {
    const guestUser = await UserRepository.create({
      username: "Guest_" + Math.floor(1000 + Math.random() * 9000),
      email: "guest_" + Date.now() + "@demo.local",
      password: await bcrypt.hash("guest123", 4),
      avatar: "🎧"
    });

    const token = jwt.sign({ id: guestUser._id, username: guestUser.username }, JWT_SECRET, { expiresIn: '2d' });
    res.cookie('token', token, { httpOnly: true, maxAge: 2 * 24 * 60 * 60 * 1000 });

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success: true, user: guestUser });
    }
    return res.redirect('/');
  } catch (err) {
    console.error("Guest login error:", err);
    return res.redirect('/auth/login');
  }
}

async function logout(req, res) {
  res.clearCookie('token');
  return res.redirect('/auth/login');
}

async function getProfile(req, res) {
  if (!req.user) {
    return res.json({ authenticated: false, user: null });
  }
  return res.json({
    authenticated: true,
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      avatar: req.user.avatar || "🎵",
      favorites: req.user.favorites || [],
      preferences: req.user.preferences
    }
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
