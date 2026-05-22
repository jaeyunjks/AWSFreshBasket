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

async function getBuilderPage(req, res, next) {
  try {
    const produceItems = await produceModel.getAllProduceItems();

    return res.render('builder', {
      pageTitle: 'Harvest Box Builder',
      produceItems
    });
  } catch (error) {
    return next(error);
  }
}

async function getReviewPage(req, res, next) {
  try {
    const reviewData = await requestModel.getReviewDetails('Medium');

    return res.render('review', {
      pageTitle: 'Review Your Harvest Box',
      reviewData
    });
  } catch (error) {
    return next(error);
  }
}

async function createRequest(req, res, next) {
  try {
    const requestId = await requestModel.createRequest({
      ...req.body,
      createdBy: req.session?.user?.email || 'guest'
    });

    return res.redirect(`/success/${requestId}`);
  } catch (error) {
    return next(error);
  }
}

async function getSuccessPage(req, res, next) {
  try {
    const submittedRequest = await requestModel.getRequestById(req.params.id);

    return res.render('success', {
      pageTitle: 'Request Submitted',
      requestId: req.params.id,
      submittedRequest
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyRequestsPage(req, res, next) {
  try {
    const email = req.session?.user?.email;
    const requests = email
      ? await requestModel.getRequestsByEmail(email)
      : await requestModel.getAllRequests();

    return res.render('my-requests', {
      pageTitle: 'My Requests',
      requests
    });
  } catch (error) {
    return next(error);
  }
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
