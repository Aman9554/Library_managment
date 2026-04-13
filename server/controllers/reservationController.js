const { pool } = require('../config/db');

// @desc      Create a book reservation
// @route     POST /api/reservations
// @access    Private
exports.createReservation = async (req, res, next) => {
  try {
    const { bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide book ID',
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

    // Check if user already has this book issued
    const [activeIssue] = await pool.query(
      'SELECT * FROM issued_books WHERE book_id = ? AND user_id = ? AND status = "issued"',
      [bookId, userId]
    );

    if (activeIssue.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You already have this book issued',
      });
    }

    // Check if user already reserved this book
    const [existingReservation] = await pool.query(
      'SELECT * FROM book_reservations WHERE book_id = ? AND user_id = ? AND status IN ("pending", "ready")',
      [bookId, userId]
    );

    if (existingReservation.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You already have a reservation for this book',
      });
    }

    // Estimate availability date based on copies and current issues
    const [[{ estimatedDate }]] = await pool.query(
      `SELECT DATE_ADD(CURDATE(), INTERVAL 14 DAY) as estimatedDate`
    );

    const [result] = await pool.query(
      'INSERT INTO book_reservations (book_id, user_id, reservation_date, estimated_availability_date, status) VALUES (?, ?, NOW(), ?, "pending")',
      [bookId, userId, estimatedDate]
    );

    res.status(201).json({
      success: true,
      message: 'Book reserved successfully',
      data: {
        id: result.insertId,
        bookId,
        userId,
        estimatedDate,
        status: 'pending',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get user's reservations
// @route     GET /api/reservations
// @access    Private
exports.getUserReservations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status = '' } = req.query;

    let query = `SELECT br.*, b.title, b.author, b.id as book_id
                 FROM book_reservations br
                 JOIN books b ON br.book_id = b.id
                 WHERE br.user_id = ?`;
    const params = [userId];

    if (status) {
      query += ' AND br.status = ?';
      params.push(status);
    }

    query += ' ORDER BY br.reservation_date DESC';

    const [reservations] = await pool.query(query, params);

    res.status(200).json({
      success: true,
      data: reservations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Cancel a reservation
// @route     DELETE /api/reservations/:reservationId
// @access    Private
exports.cancelReservation = async (req, res, next) => {
  try {
    const { reservationId } = req.params;
    const userId = req.user.id;

    // Check if reservation exists and user is owner
    const [reservations] = await pool.query(
      'SELECT * FROM book_reservations WHERE id = ?',
      [reservationId]
    );

    if (reservations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    if (reservations[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this reservation',
      });
    }

    await pool.query(
      'UPDATE book_reservations SET status = "cancelled" WHERE id = ?',
      [reservationId]
    );

    res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get reservation queue for a book (Admin)
// @route     GET /api/reservations/book/:bookId
// @access    Private/Admin
exports.getBookReservationQueue = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [queue] = await pool.query(
      `SELECT br.id, br.user_id, u.name, u.email, br.reservation_date, br.status,
              br.estimated_availability_date
       FROM book_reservations br
       JOIN users u ON br.user_id = u.id
       WHERE br.book_id = ? AND br.status IN ("pending", "ready")
       ORDER BY br.reservation_date ASC`,
      [bookId]
    );

    res.status(200).json({
      success: true,
      data: queue,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Mark reservation as ready (Admin)
// @route     PUT /api/reservations/:reservationId/ready
// @access    Private/Admin
exports.markReservationReady = async (req, res, next) => {
  try {
    const { reservationId } = req.params;

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const [reservations] = await pool.query(
      'SELECT * FROM book_reservations WHERE id = ?',
      [reservationId]
    );

    if (reservations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    await pool.query(
      'UPDATE book_reservations SET status = "ready" WHERE id = ?',
      [reservationId]
    );

    res.status(200).json({
      success: true,
      message: 'Reservation marked as ready',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
