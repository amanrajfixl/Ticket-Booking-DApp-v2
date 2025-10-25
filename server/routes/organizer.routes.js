const express = require('express');
const router = express.Router();
const organizerController = require('../controllers/organizer.controller');

router.get('/', organizerController.getAllOrganizers);
router.get('/:identifier', organizerController.getOrganizerProfile);

module.exports = router;
