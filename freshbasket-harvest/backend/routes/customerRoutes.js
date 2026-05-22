const express = require('express');
const customerController = require('../controllers/customerController');

const router = express.Router();

router.get('/', customerController.getLandingPage);
router.get('/login', customerController.getLoginPage);
router.get('/builder', customerController.getBuilderPage);
router.get('/review', customerController.getReviewPage);
router.post('/requests', customerController.createRequest);
router.get('/success/:id', customerController.getSuccessPage);
router.get('/my-requests', customerController.getMyRequestsPage);

module.exports = router;
