const { pool } = require('../config/db');

// @desc      Create a book review
// @route     POST /api/reviews
// @access    Private
exports.createReview = async (req, res, next) => {
  try {
    const { bookId, rating, reviewText } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!bookId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid book ID and rating (1-5)',
      });
    }

    // Check if book exists
    const [books] = await pool.query('SELECT * FROM books WHERE id = ?', [bookId]);
    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    // Check if user already reviewed this book
    const [existingReview] = await pool.query(
      'SELECT * FROM book_reviews WHERE book_id = ? AND user_id = ?',
      [bookId, userId]
    );

    if (existingReview.length > 0) {
      // Update existing review
      await pool.query(
        'UPDATE book_reviews SET rating = ?, review_text = ?, updated_at = NOW() WHERE book_id = ? AND user_id = ?',
        [rating, reviewText || null, bookId, userId]
      );
      return res.status(200).json({
        success: true,
        message: 'Review updated successfully',
      });
    }

    // Create new review
    const [result] = await pool.query(
      'INSERT INTO book_reviews (book_id, user_id, rating, review_text) VALUES (?, ?, ?, ?)',
      [bookId, userId, rating, reviewText || null]
    );

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: {
        id: result.insertId,
        bookId,
        userId,
        rating,
        reviewText,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get reviews for a book
// @route     GET /api/reviews/book/:bookId
// @access    Public
exports.getBookReviews = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    const [reviews] = await pool.query(
      `SELECT br.id, br.rating, br.review_text, br.helpful_count, br.created_at,
              u.id as user_id, u.name as user_name
       FROM book_reviews br
       JOIN users u ON br.user_id = u.id
       WHERE br.book_id = ?
       ORDER BY br.created_at DESC
       LIMIT ? OFFSET ?`,
      [bookId, parseInt(limit), parseInt(offset)]
    );

    // Get average rating and review count
    const [[{ avgRating, totalReviews, distribution }]] = await pool.query(
      `SELECT 
        ROUND(AVG(rating), 2) as avgRating,
        COUNT(*) as totalReviews,
        JSON_OBJECT(
          '5', COALESCE(SUM(CASE WHEN rating = 5 THEN 1 END), 0),
          '4', COALESCE(SUM(CASE WHEN rating = 4 THEN 1 END), 0),
          '3', COALESCE(SUM(CASE WHEN rating = 3 THEN 1 END), 0),
          '2', COALESCE(SUM(CASE WHEN rating = 2 THEN 1 END), 0),
          '1', COALESCE(SUM(CASE WHEN rating = 1 THEN 1 END), 0)
        ) as distribution
       FROM book_reviews
       WHERE book_id = ?`,
      [bookId]
    );

    res.status(200).json({
      success: true,
      data: reviews,
      stats: {
        averageRating: avgRating || 0,
        totalReviews: totalReviews || 0,
        distribution: distribution ? JSON.parse(distribution) : {},
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Delete a review
// @route     DELETE /api/reviews/:reviewId
// @access    Private
exports.deleteReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    // Check if review exists and user is owner
    const [reviews] = await pool.query(
      'SELECT * FROM book_reviews WHERE id = ?',
      [reviewId]
    );

    if (reviews.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    if (reviews[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review',
      });
    }

    await pool.query('DELETE FROM book_reviews WHERE id = ?', [reviewId]);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Mark review as helpful
// @route     PUT /api/reviews/:reviewId/helpful
// @access    Private
exports.markHelpful = async (req, res, next) => {
  try {
    const { reviewId } = req.params;

    const [reviews] = await pool.query(
      'SELECT * FROM book_reviews WHERE id = ?',
      [reviewId]
    );

    if (reviews.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    await pool.query(
      'UPDATE book_reviews SET helpful_count = helpful_count + 1 WHERE id = ?',
      [reviewId]
    );

    res.status(200).json({
      success: true,
      message: 'Review marked as helpful',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get user's reviews
// @route     GET /api/reviews/user/:userId
// @access    Public
exports.getUserReviews = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const [reviews] = await pool.query(
      `SELECT br.*, b.title, b.author, b.id as book_id
       FROM book_reviews br
       JOIN books b ON br.book_id = b.id
       WHERE br.user_id = ?
       ORDER BY br.created_at DESC`,
      [userId]
    );

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
