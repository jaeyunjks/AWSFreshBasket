const produceModel = require('../models/produceModel');
const requestModel = require('../models/requestModel');

function getLandingPage(req, res) {
  res.render('landing', {
    pageTitle: 'FreshBasket Harvest - Landing Page'
  });
}

function getLoginPage(req, res) {
  if (req.session?.user) {
    const redirectPath = req.session.user.role === 'admin' ? '/admin' : '/builder';
    return res.redirect(redirectPath);
  }

  const errorMessage = req.query.error ? decodeURIComponent(req.query.error) : '';
  const loginEmail = req.query.email ? decodeURIComponent(req.query.email) : '';

  return res.render('login', {
    pageTitle: 'Login | FreshBasket Harvest',
    errorMessage,
    loginEmail
  });
}

function getBuilderPage(req, res) {
  res.render('builder', {
    pageTitle: 'Harvest Box Builder',
    produceItems: produceModel.getAllProduceItems()
  });
}

function getReviewPage(req, res) {
  res.render('review', {
    pageTitle: 'Review Your Harvest Box',
    reviewData: requestModel.getMockReviewDetails()
  });
}

function createRequest(req, res) {
  requestModel.createMockRequest({
    ...req.body,
    createdBy: req.session?.user?.email || 'guest'
  });

  return res.redirect('/success/123');
}

function getSuccessPage(req, res) {
  res.render('success', {
    pageTitle: 'Request Submitted',
    requestId: req.params.id
  });
}

function getMyRequestsPage(req, res) {
  const requests = requestModel.getCustomerRequests(req.session?.user?.email);

  res.render('my-requests', {
    pageTitle: 'My Requests',
    requests
  });
}

module.exports = {
  getLandingPage,
  getLoginPage,
  getBuilderPage,
  getReviewPage,
  createRequest,
  getSuccessPage,
  getMyRequestsPage
};
