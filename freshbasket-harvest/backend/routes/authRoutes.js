const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/login', authController.postLogin);
router.get('/logout', authController.logout);
router.post('/logout', authController.logout);

module.exports = router;
