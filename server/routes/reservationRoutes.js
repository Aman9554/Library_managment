const express = require('express');
const {
  createReservation,
  getUserReservations,
  cancelReservation,
  getBookReservationQueue,
  markReservationReady,
} = require('../controllers/reservationController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// User routes
router.post('/', protect, createReservation);
router.get('/', protect, getUserReservations);
router.delete('/:reservationId', protect, cancelReservation);

// Admin routes
router.get('/book/:bookId', protect, authorize('admin'), getBookReservationQueue);
router.put('/:reservationId/ready', protect, authorize('admin'), markReservationReady);

module.exports = router;
