const express = require('express');
const {
  getAllBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  getCategories,
  getAuthors,
  getYearRange,
} = require('../controllers/bookController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Filter endpoints (must be before :id route)
router.get('/filters/categories', getCategories);
router.get('/filters/authors', getAuthors);
router.get('/filters/years', getYearRange);

// Main endpoints
router.get('/', getAllBooks);
router.get('/:id', getBook);
router.post('/', protect, authorize('admin'), createBook);
router.put('/:id', protect, authorize('admin'), updateBook);
router.delete('/:id', protect, authorize('admin'), deleteBook);

module.exports = router;
