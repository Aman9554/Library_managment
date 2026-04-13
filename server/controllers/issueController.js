const { pool } = require('../config/db');

// @desc      Issue book to student
// @route     POST /api/issues
// @access    Private/Admin
exports.issueBook = async (req, res, next) => {
  try {
    const { user_id, book_id, return_date } = req.body;

    // Validate input
    if (!user_id || !book_id || !return_date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user_id, book_id, and return_date',
      });
    }

    // Check if user exists
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [
      user_id,
    ]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if book exists and has available copies
    const [books] = await pool.query('SELECT * FROM books WHERE id = ?', [
      book_id,
    ]);
    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    const book = books[0];
    if (book.available_copies <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No copies available',
      });
    }

    // Create issue record
    const issue_date = new Date().toISOString().split('T')[0];
    const [result] = await pool.query(
      'INSERT INTO issued_books (user_id, book_id, issue_date, return_date, status) VALUES (?, ?, ?, ?, ?)',
      [user_id, book_id, issue_date, return_date, 'issued']
    );

    // Decrease available copies
    await pool.query(
      'UPDATE books SET available_copies = available_copies - 1 WHERE id = ?',
      [book_id]
    );

    res.status(201).json({
      success: true,
      message: 'Book issued successfully',
      data: {
        id: result.insertId,
        user_id,
        book_id,
        issue_date,
        return_date,
        status: 'issued',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Return book
// @route     PUT /api/issues/:id/return
// @access    Private/Admin
exports.returnBook = async (req, res, next) => {
  try {
    const { fine, notes } = req.body;

    // Check if issue exists
    const [issues] = await pool.query(
      'SELECT * FROM issued_books WHERE id = ?',
      [req.params.id]
    );

    if (issues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Issue record not found',
      });
    }

    const issue = issues[0];

    if (issue.status === 'returned') {
      return res.status(400).json({
        success: false,
        message: 'Book already returned',
      });
    }

    // Update issue record
    const actual_return_date = new Date().toISOString().split('T')[0];
    await pool.query(
      'UPDATE issued_books SET status = ?, actual_return_date = ?, fine = ?, notes = ? WHERE id = ?',
      [
        'returned',
        actual_return_date,
        fine || 0,
        notes || null,
        req.params.id,
      ]
    );

    // Increase available copies
    await pool.query(
      'UPDATE books SET available_copies = available_copies + 1 WHERE id = ?',
      [issue.book_id]
    );

    res.status(200).json({
      success: true,
      message: 'Book returned successfully',
      data: {
        id: req.params.id,
        status: 'returned',
        actual_return_date,
        fine: fine || 0,
        notes: notes || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get all issues
// @route     GET /api/issues
// @access    Private/Admin
exports.getAllIssues = async (req, res, next) => {
  try {
    const { status, user_id } = req.query;
    let query = `
      SELECT 
        ib.id,
        ib.user_id,
        ib.book_id,
        ib.issue_date,
        ib.return_date,
        ib.actual_return_date,
        ib.status,
        ib.fine,
        ib.notes,
        u.name as user_name,
        u.email as user_email,
        b.title as book_title,
        b.author as book_author
      FROM issued_books ib
      JOIN users u ON ib.user_id = u.id
      JOIN books b ON ib.book_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND ib.status = ?';
      params.push(status);
    }

    if (user_id) {
      query += ' AND ib.user_id = ?';
      params.push(user_id);
    }

    query += ' ORDER BY ib.created_at DESC';

    const [issues] = await pool.query(query, params);

    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get single issue
// @route     GET /api/issues/:id
// @access    Private/Admin
exports.getIssue = async (req, res, next) => {
  try {
    const [issues] = await pool.query(
      `
      SELECT 
        ib.id,
        ib.user_id,
        ib.book_id,
        ib.issue_date,
        ib.return_date,
        ib.actual_return_date,
        ib.status,
        ib.fine,
        ib.notes,
        u.name as user_name,
        u.email as user_email,
        b.title as book_title,
        b.author as book_author
      FROM issued_books ib
      JOIN users u ON ib.user_id = u.id
      JOIN books b ON ib.book_id = b.id
      WHERE ib.id = ?
      `,
      [req.params.id]
    );

    if (issues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found',
      });
    }

    res.status(200).json({
      success: true,
      data: issues[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
