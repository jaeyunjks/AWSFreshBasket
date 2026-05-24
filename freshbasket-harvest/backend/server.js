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

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'frontend', 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'frontend', 'public')));

app.use(
  session({
    name: 'freshbasket.sid',
    secret: process.env.SESSION_SECRET || 'freshbasket-demo-secret',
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
  res.status(500).render('500', {
    pageTitle: 'Server Error',
    message: 'Something went wrong. Please try again later.'
  });
});

app.listen(PORT, () => {
  console.log(`FreshBasket Harvest running on http://localhost:${PORT}`);
});
