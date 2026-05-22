const demoUsers = [
  { email: 'customer@email.com', password: 'customer', role: 'customer' },
  { email: 'admin@email.com', password: 'admin', role: 'admin' }
];

function postLogin(req, res) {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  const user = demoUsers.find(
    (candidate) => candidate.email === email && candidate.password === password
  );

  if (!user) {
    return res.redirect(
      `/login?error=${encodeURIComponent('Invalid email or password. Please try again.')}&email=${encodeURIComponent(email)}`
    );
  }

  req.session.user = {
    email: user.email,
    role: user.role
  };

  return res.redirect(user.role === 'admin' ? '/admin' : '/builder');
}

function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.clearCookie('freshbasket.sid');
    return res.redirect('/login');
  });
}

module.exports = {
  postLogin,
  logout
};
