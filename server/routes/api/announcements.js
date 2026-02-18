const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const announcementController = require('../../controllers/announcementController');

// @route   POST api/announcements
// @desc    Create an announcement
// @access  Admin, Principal
router.post('/', [auth, checkRole(['Admin', 'Principal'])], announcementController.createAnnouncement);

// @route   GET api/announcements/active
// @desc    Get active announcements for current user
// @access  Protected
router.get('/active', auth, announcementController.getActiveAnnouncements);

// @route   DELETE api/announcements/:id
// @desc    Delete an announcement
// @access  Admin, Principal
router.delete('/:id', [auth, checkRole(['Admin', 'Principal'])], announcementController.deleteAnnouncement);

module.exports = router;
