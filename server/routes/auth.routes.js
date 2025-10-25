const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/nonce', authController.getNonce);
router.post('/verify', authController.verifySignature);
router.get('/me', authenticate, authController.getMe);

module.exports = router;
