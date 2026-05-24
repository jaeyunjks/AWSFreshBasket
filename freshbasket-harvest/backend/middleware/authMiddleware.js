function hasValidRole(user) {
  return user && (user.role === 'admin' || user.role === 'customer');
}

function requireLogin(req, res, next) {
  if (!req.session?.user || !hasValidRole(req.session.user)) {
    if (req.session) {
      req.session.user = null;
    }
    return res.redirect('/login');
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session?.user || !hasValidRole(req.session.user)) {
    if (req.session) {
      req.session.user = null;
    }
    return res.redirect('/login');
  }

  if (req.session.user.role !== 'admin') {
    return res.redirect('/');
  }

  return next();
}

function requireCustomer(req, res, next) {
  if (!req.session?.user || !hasValidRole(req.session.user)) {
    if (req.session) {
      req.session.user = null;
    }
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
