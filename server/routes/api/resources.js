const express = require('express');
const router = express.Router();
const resourceController = require('../../controllers/resourceController');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

// Admin can create resources
router.post('/', auth, role(['Admin']), resourceController.createResource);

// Everyone can view resources
router.get('/', auth, resourceController.getAllResources);
router.get('/:id', auth, resourceController.getResourceById);

module.exports = router;
