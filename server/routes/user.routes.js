const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const upload = require('../config/multer');

router.put('/profile', authenticate, userController.updateProfile);
router.post('/avatar', authenticate, upload.single('avatar'), userController.uploadAvatar);
router.get('/profile/:identifier', userController.getProfile);
router.post('/organizer-request', authenticate, userController.requestOrganizerRole);
router.get('/organizer-request', authenticate, userController.getMyOrganizerRequest);

module.exports = router;
