function requireLogin(req, res, next) {
  if (!req.session?.user) {
    return res.redirect('/login');
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session?.user) {
    return res.redirect('/login');
  }

  if (req.session.user.role !== 'admin') {
    return res.redirect('/builder');
  }

  return next();
}

function requireCustomer(req, res, next) {
  if (!req.session?.user) {
    return res.redirect('/login');
  }

  if (req.session.user.role !== 'customer') {
    return res.redirect('/admin');
  }

  return next();
}

module.exports = {
  requireLogin,
  requireAdmin,
  requireCustomer
};
