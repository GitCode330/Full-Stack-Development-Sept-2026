const express = require('express');
const {
  createBooking, myBookings, listAllBookings, cancelBooking, updateBookingStatus,
} = require('../controllers/bookingController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All booking routes require auth
router.use(requireAuth);

router.post('/', createBooking);
router.get('/me', myBookings);
router.get('/', requireRole('staff', 'admin'), listAllBookings);
router.delete('/:id', cancelBooking);
router.patch('/:id/status', requireRole('staff', 'admin'), updateBookingStatus);

module.exports = router;