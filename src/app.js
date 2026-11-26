require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const indexRoutes = require('./routes/index.routes');
const authRoutes = require('./routes/auth.routes');
const musicRoutes = require('./routes/music.routes');

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Middlewares
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/api/music', musicRoutes);

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).render('login', { error: 'Page not found.' });
});

module.exports = app;
