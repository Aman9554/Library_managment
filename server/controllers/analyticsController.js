const { pool } = require('../config/db');

// @desc      Get dashboard statistics
// @route     GET /api/analytics/dashboard
// @access    Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [stats] = await pool.query('SELECT * FROM library_statistics');

    res.status(200).json({
      success: true,
      data: stats[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get top rated books
// @route     GET /api/analytics/top-rated
// @access    Public
exports.getTopRatedBooks = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const [books] = await pool.query('SELECT * FROM top_rated_books LIMIT ?', [
      parseInt(limit),
    ]);

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get most borrowed books
// @route     GET /api/analytics/most-borrowed
// @access    Public
exports.getMostBorrowedBooks = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const [books] = await pool.query('SELECT * FROM most_borrowed_books LIMIT ?', [
      parseInt(limit),
    ]);

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get user activity summary
// @route     GET /api/analytics/user-activity
// @access    Private/Admin
exports.getUserActivitySummary = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const { limit = 50, sortBy = 'total_borrowed' } = req.query;

    let orderBy = 'total_borrowed DESC';
    if (sortBy === 'active_borrowed') {
      orderBy = 'currently_borrowed DESC';
    } else if (sortBy === 'fine') {
      orderBy = 'total_fine DESC';
    } else if (sortBy === 'reviews') {
      orderBy = 'total_reviews DESC';
    }

    const [users] = await pool.query(
      `SELECT * FROM user_activity ORDER BY ${orderBy} LIMIT ?`,
      [parseInt(limit)]
    );

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get book circulation stats
// @route     GET /api/analytics/circulation
// @access    Private/Admin
exports.getCirculationStats = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [[dailyStats]] = await pool.query(`
      SELECT 
        DATE(issue_date) as date,
        COUNT(*) as books_issued,
        SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as books_returned
      FROM issued_books
      WHERE issue_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(issue_date)
      ORDER BY date DESC
    `);

    const [[monthlyStats]] = await pool.query(`
      SELECT 
        DATE_FORMAT(issue_date, '%Y-%m') as month,
        COUNT(*) as books_issued,
        SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as books_returned
      FROM issued_books
      GROUP BY DATE_FORMAT(issue_date, '%Y-%m')
      ORDER BY month DESC
      LIMIT 12
    `);

    res.status(200).json({
      success: true,
      data: {
        daily: dailyStats,
        monthly: monthlyStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get category statistics
// @route     GET /api/analytics/categories
// @access    Public
exports.getCategoryStats = async (req, res, next) => {
  try {
    const [stats] = await pool.query(`
      SELECT 
        b.category,
        COUNT(DISTINCT b.id) as book_count,
        SUM(b.total_copies) as total_copies,
        SUM(b.available_copies) as available_copies,
        COUNT(DISTINCT ib.id) as times_borrowed,
        ROUND(AVG(COALESCE(br.rating, 0)), 2) as avg_rating
      FROM books b
      LEFT JOIN issued_books ib ON b.id = ib.book_id
      LEFT JOIN book_reviews br ON b.id = br.book_id
      GROUP BY b.category
      ORDER BY times_borrowed DESC
    `);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get overdue books report
// @route     GET /api/analytics/overdue
// @access    Private/Admin
exports.getOverdueReport = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [overdueBooks] = await pool.query(`
      SELECT 
        ib.id,
        u.id as user_id,
        u.name,
        u.email,
        b.title,
        b.author,
        ib.return_date,
        DATEDIFF(CURDATE(), ib.return_date) as days_overdue,
        ROUND(DATEDIFF(CURDATE(), ib.return_date) * 10, 2) as estimated_fine
      FROM issued_books ib
      JOIN users u ON ib.user_id = u.id
      JOIN books b ON ib.book_id = b.id
      WHERE ib.status = 'issued' AND ib.return_date < CURDATE()
      ORDER BY days_overdue DESC
    `);

    const totalFine = overdueBooks.reduce((sum, book) => sum + book.estimated_fine, 0);

    res.status(200).json({
      success: true,
      count: overdueBooks.length,
      totalFine: ROUND(totalFine, 2),
      data: overdueBooks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get fine statistics
// @route     GET /api/analytics/fines
// @access    Private/Admin
exports.getFineStats = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [[fineStats]] = await pool.query(`
      SELECT 
        COUNT(DISTINCT CASE WHEN fine > 0 THEN user_id END) as users_with_fines,
        COUNT(*) as total_issues,
        SUM(CASE WHEN fine > 0 THEN 1 ELSE 0 END) as overdue_count,
        ROUND(SUM(fine), 2) as total_fines_collected,
        ROUND(AVG(CASE WHEN fine > 0 THEN fine END), 2) as avg_fine
      FROM issued_books
      WHERE status = 'returned'
    `);

    res.status(200).json({
      success: true,
      data: fineStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
