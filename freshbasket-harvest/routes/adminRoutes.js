const express = require('express');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.get('/', adminController.getAdminDashboard);
router.get('/requests', adminController.getAdminRequests);
router.post('/requests/:id/status', adminController.updateRequestStatus);

module.exports = router;
