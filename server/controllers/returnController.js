const { pool } = require('../config/db');

// @desc      Get all pending returns (books due for return)
// @route     GET /api/returns/pending
// @access    Private/Admin
exports.getPendingReturns = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [pendingReturns] = await pool.query('SELECT * FROM pending_returns');

    res.status(200).json({
      success: true,
      count: pendingReturns.length,
      data: pendingReturns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Collect returned book with condition check
// @route     POST /api/returns/collect
// @access    Private/Admin
exports.collectReturnedBook = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const {
      issue_id,
      book_condition,
      damage_description,
      notes,
    } = req.body;

    if (!issue_id || !book_condition) {
      return res.status(400).json({
        success: false,
        message: 'Please provide issue_id and book_condition',
      });
    }

    // Get issue details
    const [issues] = await pool.query(
      `SELECT ib.*, u.id as user_id, u.name, b.id as book_id 
       FROM issued_books ib
       JOIN users u ON ib.user_id = u.id
       JOIN books b ON ib.book_id = b.id
       WHERE ib.id = ?`,
      [issue_id]
    );

    if (issues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found',
      });
    }

    const issue = issues[0];

    // Calculate fine based on condition and overdue days
    let conditionFine = 0;
    if (book_condition === 'fair') {
      conditionFine = 50; // Fair condition: ₹50
    } else if (book_condition === 'damaged') {
      conditionFine = damage_description ? 200 : 150; // Damaged: ₹150-200
    }

    // Calculate overdue fine (₹10 per day)
    const overdueDays = Math.max(0, 
      Math.floor((new Date() - new Date(issue.return_date)) / (1000 * 60 * 60 * 24))
    );
    const overdueFine = overdueDays * 10;
    const totalFine = conditionFine + overdueFine + (issue.fine || 0);

    // Create return collection entry
    const [result] = await pool.query(
      `INSERT INTO return_collections 
       (issue_id, book_id, user_id, return_date, collection_date, book_condition, 
        damage_description, collected_by, total_fine, notes, status) 
       VALUES (?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, 'collected')`,
      [
        issue_id,
        issue.book_id,
        issue.user_id,
        issue.return_date,
        book_condition,
        damage_description || null,
        req.user.id,
        totalFine,
        notes || null,
      ]
    );

    // Update issued_books record
    await pool.query(
      `UPDATE issued_books 
       SET status = 'returned', 
           actual_return_date = NOW(), 
           book_condition = ?,
           damage_description = ?,
           damage_fine = ?,
           collected_by = ?,
           collection_date = NOW(),
           fine = ?
       WHERE id = ?`,
      [book_condition, damage_description || null, conditionFine, req.user.id, totalFine, issue_id]
    );

    // Increase available copies
    await pool.query(
      'UPDATE books SET available_copies = available_copies + 1 WHERE id = ?',
      [issue.book_id]
    );

    res.status(201).json({
      success: true,
      message: 'Book collected successfully',
      data: {
        collection_id: result.insertId,
        issue_id,
        book_condition,
        overdue_days: overdueDays,
        condition_fine: conditionFine,
        overdue_fine: overdueFine,
        total_fine: totalFine,
        collected_by: req.user.id,
        collected_at: new Date(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get all collected returns
// @route     GET /api/returns/collected
// @access    Private/Admin
exports.getCollectedReturns = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [collectedReturns] = await pool.query(
      'SELECT * FROM collected_returns ORDER BY collection_date DESC'
    );

    res.status(200).json({
      success: true,
      count: collectedReturns.length,
      data: collectedReturns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get return collection details
// @route     GET /api/returns/:id
// @access    Private/Admin
exports.getReturnDetails = async (req, res, next) => {
  try {
    const [returns] = await pool.query(
      'SELECT * FROM return_collections WHERE id = ?',
      [req.params.id]
    );

    if (returns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Return record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: returns[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Record book damage
// @route     POST /api/returns/:issueId/damages
// @access    Private/Admin
exports.recordDamage = async (req, res, next) => {
  try {
    const {
      damage_type,
      severity,
      description,
      damage_fine,
    } = req.body;

    // Get issue details
    const [issues] = await pool.query(
      'SELECT book_id FROM issued_books WHERE id = ?',
      [req.params.issueId]
    );

    if (issues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found',
      });
    }

    // Insert damage record
    const [result] = await pool.query(
      `INSERT INTO book_damages 
       (issue_id, book_id, damage_type, severity, description, damage_fine) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.params.issueId, issues[0].book_id, damage_type, severity, description, damage_fine || 0]
    );

    res.status(201).json({
      success: true,
      message: 'Damage recorded successfully',
      data: {
        id: result.insertId,
        damage_type,
        severity,
        damage_fine: damage_fine || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get damage report
// @route     GET /api/returns/:issueId/damages
// @access    Private/Admin
exports.getDamageReport = async (req, res, next) => {
  try {
    const [damages] = await pool.query(
      'SELECT * FROM book_damages WHERE issue_id = ?',
      [req.params.issueId]
    );

    const totalFine = damages.reduce((sum, d) => sum + (d.damage_fine || 0), 0);

    res.status(200).json({
      success: true,
      count: damages.length,
      total_damage_fine: totalFine,
      data: damages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get daily return summary (admin dashboard)
// @route     GET /api/returns/dashboard/summary
// @access    Private/Admin
exports.getReturnSummary = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    // Pending returns
    const [[pendingCount]] = await pool.query(
      'SELECT COUNT(*) as count FROM pending_returns'
    );

    // Collected today
    const [[collectedToday]] = await pool.query(
      `SELECT COUNT(*) as count FROM return_collections 
       WHERE DATE(collection_date) = CURDATE()`
    );

    // Total fines collected
    const [[totalFines]] = await pool.query(
      `SELECT SUM(total_fine) as total FROM return_collections 
       WHERE DATE(collection_date) = CURDATE()`
    );

    // Damaged books
    const [[damagedBooks]] = await pool.query(
      `SELECT COUNT(DISTINCT issue_id) as count FROM book_damages 
       WHERE DATE(created_at) = CURDATE()`
    );

    res.status(200).json({
      success: true,
      data: {
        pending_returns: pendingCount.count,
        collected_today: collectedToday.count,
        fines_collected_today: totalFines.total || 0,
        damaged_books_today: damagedBooks.count,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
