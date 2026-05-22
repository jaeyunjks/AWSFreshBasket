const produceModel = require('../models/produceModel');
const requestModel = require('../models/requestModel');

function getLandingPage(req, res) {
  res.render('landing', {
    pageTitle: 'FreshBasket Harvest - Landing Page'
  });
}

function getLoginPage(req, res) {
  res.render('login', {
    pageTitle: 'Login | FreshBasket Harvest'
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
    selectedItems: requestModel.getMockSelectedItems()
  });
}

function createRequest(req, res) {
  const newRequestId = requestModel.createMockRequest(req.body);
  res.redirect(`/success/${newRequestId}`);
}

function getSuccessPage(req, res) {
  res.render('success', {
    pageTitle: 'Request Submitted',
    requestId: req.params.id
  });
}

function getMyRequestsPage(req, res) {
  res.render('my-requests', {
    pageTitle: 'My Requests',
    requests: requestModel.getMockRequests()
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
