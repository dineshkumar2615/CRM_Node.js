const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const statsController = require('../../controllers/statsController');

// @route   GET api/stats/admin
// @desc    Get dashboard statistics for admin/principal
// @access  Private (Admin/Principal)
router.get('/admin', auth, statsController.getAdminStats);

// @route   GET api/stats/hod
// @desc    Get dashboard statistics for HOD
// @access  Private (HOD)
router.get('/hod', auth, statsController.getHODStats);

// @route   GET api/stats/student
// @desc    Get personal statistics for student
// @access  Private (Student)
router.get('/student', auth, statsController.getStudentStats);

module.exports = router;
