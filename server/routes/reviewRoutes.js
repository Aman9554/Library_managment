const express = require('express');
const {
  createReview,
  getBookReviews,
  deleteReview,
  markHelpful,
  getUserReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createReview);
router.get('/book/:bookId', getBookReviews);
router.get('/user/:userId', getUserReviews);
router.delete('/:reviewId', protect, deleteReview);
router.put('/:reviewId/helpful', protect, markHelpful);

module.exports = router;
