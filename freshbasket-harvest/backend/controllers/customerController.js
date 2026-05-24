const produceModel = require('../models/produceModel');
const requestModel = require('../models/requestModel');

function getLandingPage(req, res) {
  res.render('landing', {
    pageTitle: 'FreshBasket Harvest - Landing Page'
  });
}

function getLoginPage(req, res) {
  if (req.session?.user) {
    if (req.session.user.role === 'admin') {
      return res.redirect('/admin');
    }

    if (req.session.user.role === 'customer') {
      return res.redirect('/');
    }

    req.session.user = null;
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
  let produceItems = [];
  const querySelectedProduceIds = requestModel.parseProduceIds(req.query.selectedProduceIds);
  const sessionSelectedProduceIds = requestModel.parseProduceIds(req.session?.reviewDraft?.selectedProduceIds || []);
  const selectedProduceIds = querySelectedProduceIds.length ? querySelectedProduceIds : sessionSelectedProduceIds;
  const selectedBoxSize = req.query.boxSize || req.session?.reviewDraft?.boxSize || 'Medium';
  let estimatedTotal = 0;

  try {
    produceItems = await produceModel.getAllProduceItems();
  } catch (error) {
    console.error('Failed to load produce items for builder page:', error);
  }

  if (selectedProduceIds.length) {
    try {
      const reviewData = await requestModel.getReviewDetails(selectedBoxSize, selectedProduceIds);
      estimatedTotal = reviewData.estimatedTotal;
    } catch (error) {
      console.error('Failed to preload builder estimated total:', error);
    }
  }

  return res.render('builder', {
    pageTitle: 'Harvest Box Builder',
    produceItems,
    errorMessage: req.query.error ? decodeURIComponent(req.query.error) : (produceItems.length ? null : 'No produce items are available right now. Please check back soon.'),
    selectedItems: selectedProduceIds,
    selectedBoxSize,
    estimatedTotal
  });
}

async function postReviewPage(req, res, next) {
  try {
    const produceItems = await produceModel.getAllProduceItems();
    const selectedProduceIds = requestModel.parseProduceIds(req.body.selectedProduceIds);
    const boxSize = req.body.boxSize || 'Medium';

    if (!produceItems.length) {
      return res.render('builder', {
        pageTitle: 'Harvest Box Builder',
        produceItems: [],
        errorMessage: 'No produce items are available right now. Please check back soon.',
        selectedItems: [],
        selectedBoxSize: boxSize,
        estimatedTotal: 0
      });
    }

    if (!selectedProduceIds.length || !['Small', 'Medium', 'Family'].includes(boxSize)) {
      return res.render('builder', {
        pageTitle: 'Harvest Box Builder',
        produceItems,
        errorMessage: 'Please choose a box size and at least one produce item before continuing.',
        selectedItems: [],
        selectedBoxSize: boxSize,
        estimatedTotal: 0
      });
    }

    req.session.reviewDraft = {
      boxSize,
      selectedProduceIds
    };

    return res.redirect('/review');
  } catch (error) {
    return next(error);
  }
}

async function getReviewPage(req, res, next) {
  try {
    const draft = req.session.reviewDraft;
    if (!draft?.selectedProduceIds?.length) {
      return res.redirect('/builder?error=' + encodeURIComponent('Please select produce in the builder first.'));
    }

    const reviewData = await requestModel.getReviewDetails(draft.boxSize, draft.selectedProduceIds);

    if (!reviewData.selectedItems.length) {
      return res.redirect('/builder?error=' + encodeURIComponent('Your selected produce is no longer available. Please choose again.'));
    }

    return res.render('review', {
      pageTitle: 'Review Your Harvest Box',
      reviewData,
      formData: req.session.reviewFormData || {},
      errorMessage: req.session.reviewError || ''
    });
  } catch (error) {
    return next(error);
  } finally {
    req.session.reviewError = '';
  }
}

async function createRequest(req, res, next) {
  try {
    const draft = req.session.reviewDraft;
    const payload = {
      ...req.body,
      boxSize: draft?.boxSize || req.body.boxSize,
      selectedProduceIds: draft?.selectedProduceIds || req.body.selectedProduceIds,
      createdBy: req.session?.user?.email || 'guest'
    };

    const errors = requestModel.validateRequestInput(payload);
    if (errors.length) {
      req.session.reviewError = errors[0];
      req.session.reviewFormData = {
        fullName: req.body.fullName,
        phone: req.body.phone,
        deliverySuburb: req.body.deliverySuburb,
        notes: req.body.notes
      };
      return res.redirect('/review');
    }

    const requestId = await requestModel.createRequest(payload);
    req.session.reviewDraft = null;
    req.session.reviewFormData = null;

    return res.redirect(`/success/${requestId}`);
  } catch (error) {
    return next(error);
  }
}

async function getSuccessPage(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(404).render('404', {
        pageTitle: 'Request Not Found',
        message: 'That request ID is invalid.'
      });
    }

    const submittedRequest = await requestModel.getRequestById(requestId);
    if (!submittedRequest) {
      return res.status(404).render('404', {
        pageTitle: 'Request Not Found',
        message: 'We could not find that request.'
      });
    }

    if (submittedRequest.customerEmail !== req.session?.user?.email) {
      return res.status(403).render('404', {
        pageTitle: 'Request Not Found',
        message: 'You cannot view another customer request.'
      });
    }

    return res.render('success', {
      pageTitle: 'Request Submitted',
      requestId,
      submittedRequest
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyRequestsPage(req, res, next) {
  try {
    const email = req.session?.user?.email;
    const requests = await requestModel.getRequestsByEmail(email);

    return res.render('my-requests', {
      pageTitle: 'My Requests',
      requests,
      statusMessage: req.query.message ? decodeURIComponent(req.query.message) : ''
    });
  } catch (error) {
    return next(error);
  }
}

async function getEditRequestPage(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const email = req.session?.user?.email;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(404).render('404', { pageTitle: 'Request Not Found', message: 'Invalid request ID.' });
    }

    const request = await requestModel.getCustomerRequestById(requestId, email);
    if (!request) {
      return res.status(404).render('404', { pageTitle: 'Request Not Found', message: 'Request not found.' });
    }

    if (request.status !== 'Pending') {
      return res.redirect('/my-requests?message=' + encodeURIComponent('Only Pending requests can be edited.'));
    }

    const produceItems = await produceModel.getAllProduceItems();

    return res.render('edit-request', {
      pageTitle: `Edit Request #${request.id}`,
      request,
      produceItems,
      errorMessage: req.query.error ? decodeURIComponent(req.query.error) : ''
    });
  } catch (error) {
    return next(error);
  }
}

async function postEditRequest(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const email = req.session?.user?.email;
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.redirect('/my-requests?message=' + encodeURIComponent('Invalid request ID.'));
    }

    const payload = {
      phone: req.body.phone,
      deliverySuburb: req.body.deliverySuburb,
      notes: req.body.notes,
      boxSize: req.body.boxSize,
      selectedProduceIds: req.body.selectedProduceIds,
      fullName: 'placeholder'
    };

    const errors = [];
    if (!String(payload.phone || '').trim()) errors.push('Phone is required.');
    if (!String(payload.deliverySuburb || '').trim()) errors.push('Delivery suburb is required.');
    if (!['Small', 'Medium', 'Family'].includes(payload.boxSize)) errors.push('Please choose a valid box size.');
    if (!requestModel.parseProduceIds(payload.selectedProduceIds).length) errors.push('Please select at least one produce item.');

    if (errors.length) {
      return res.redirect(`/requests/${requestId}/edit?error=${encodeURIComponent(errors[0])}`);
    }

    const result = await requestModel.updateCustomerRequest(requestId, email, payload);

    if (!result.ok && result.reason === 'not_editable') {
      return res.redirect('/my-requests?message=' + encodeURIComponent('Only Pending requests can be edited.'));
    }

    if (!result.ok) {
      return res.status(404).render('404', { pageTitle: 'Request Not Found', message: 'Request not found.' });
    }

    return res.redirect('/my-requests?message=' + encodeURIComponent(`Request #${requestId} updated.`));
  } catch (error) {
    return next(error);
  }
}

async function cancelRequest(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const email = req.session?.user?.email;
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.redirect('/my-requests?message=' + encodeURIComponent('Invalid request ID.'));
    }

    const result = await requestModel.cancelCustomerRequest(requestId, email);

    if (!result.ok && result.reason === 'not_editable') {
      return res.redirect('/my-requests?message=' + encodeURIComponent('Only Pending requests can be cancelled.'));
    }

    if (!result.ok) {
      return res.status(404).render('404', { pageTitle: 'Request Not Found', message: 'Request not found.' });
    }

    return res.redirect('/my-requests?message=' + encodeURIComponent(`Request #${requestId} cancelled.`));
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getLandingPage,
  getLoginPage,
  getBuilderPage,
  postReviewPage,
  getReviewPage,
  createRequest,
  getSuccessPage,
  getMyRequestsPage,
  getEditRequestPage,
  postEditRequest,
  cancelRequest
};
