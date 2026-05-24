const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const adminRoutes = require('./routes/adminRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret || !String(sessionSecret).trim()) {
  throw new Error('Missing required environment variable: SESSION_SECRET');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'frontend', 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'frontend', 'public')));

app.use(
  session({
    name: 'freshbasket.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8
    }
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session?.user || null;
  res.locals.isAdmin = req.session?.user?.role === 'admin';
  res.locals.isCustomer = req.session?.user?.role === 'customer';
  next();
});

app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/', customerRoutes);

app.use((req, res) => {
  res.status(404).render('404', {
    pageTitle: 'Page Not Found',
    message: 'The page you requested could not be found.'
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  const isDbConfigError =
    err.message?.includes('Missing required environment variable: DB_') ||
    err.message?.includes('Invalid DB_PORT');
  const isSessionConfigError = err.message?.includes('Missing required environment variable: SESSION_SECRET');
  const isDbConnectionError = Boolean(err.code && String(err.code).startsWith('ER_'));

  const friendlyMessage = (isDbConfigError || isSessionConfigError || isDbConnectionError)
    ? 'Database configuration or connection issue detected. Please verify environment variables and database availability.'
    : 'Something went wrong. Please try again later.';

  res.status(500).render('500', {
    pageTitle: 'Server Error',
    message: friendlyMessage
  });
});

app.listen(PORT, () => {
  console.log(`FreshBasket Harvest running on port ${PORT}`);
});
