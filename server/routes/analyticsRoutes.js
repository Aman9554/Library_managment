const express = require('express');
const {
  getDashboardStats,
  getTopRatedBooks,
  getMostBorrowedBooks,
  getUserActivitySummary,
  getCirculationStats,
  getCategoryStats,
  getOverdueReport,
  getFineStats,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/top-rated', getTopRatedBooks);
router.get('/most-borrowed', getMostBorrowedBooks);
router.get('/categories', getCategoryStats);

// Admin routes
router.get('/dashboard', protect, authorize('admin'), getDashboardStats);
router.get('/user-activity', protect, authorize('admin'), getUserActivitySummary);
router.get('/circulation', protect, authorize('admin'), getCirculationStats);
router.get('/overdue', protect, authorize('admin'), getOverdueReport);
router.get('/fines', protect, authorize('admin'), getFineStats);

module.exports = router;
