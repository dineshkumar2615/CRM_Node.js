const express = require('express');
const router = express.Router();
const bookingController = require('../../controllers/bookingController');
const auth = require('../../middleware/auth');

router.post('/', auth, bookingController.createBooking);
router.get('/', auth, bookingController.getBookings);
router.put('/:id', auth, bookingController.updateBookingStatus);
router.put('/:id/nudge', auth, bookingController.nudgeBooking);

module.exports = router;
