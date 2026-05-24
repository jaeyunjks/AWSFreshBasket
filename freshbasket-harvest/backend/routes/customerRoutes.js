const express = require('express');
const customerController = require('../controllers/customerController');
const { requireCustomer } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/login', customerController.getLoginPage);

router.use(requireCustomer);

router.get('/', customerController.getLandingPage);
router.get('/builder', customerController.getBuilderPage);
router.post('/review', customerController.postReviewPage);
router.get('/review', customerController.getReviewPage);
router.post('/requests', customerController.createRequest);
router.get('/success/:id', customerController.getSuccessPage);
router.get('/my-requests', customerController.getMyRequestsPage);
router.get('/requests/:id/edit', customerController.getEditRequestPage);
router.post('/requests/:id/edit', customerController.postEditRequest);
router.post('/requests/:id/cancel', customerController.cancelRequest);

module.exports = router;
