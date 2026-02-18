const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

// Only Admin can create users
router.post('/', auth, role(['Admin']), userController.createUser);

// Admin, Faculty, and Students can view users (e.g. for booking coordinator selection)
router.get('/', auth, role(['Admin', 'Faculty', 'Student']), userController.getAllUsers);

module.exports = router;
