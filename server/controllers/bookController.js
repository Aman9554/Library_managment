const { pool } = require('../config/db');

// @desc      Get all books with advanced search and filtering
// @route     GET /api/books
// @access    Public
exports.getAllBooks = async (req, res, next) => {
  try {
    const {
      search,
      category,
      isbn,
      author,
      yearFrom,
      yearTo,
      availability,
      sortBy = 'newest',
      limit = 50,
      offset = 0,
    } = req.query;

    let query = 'SELECT * FROM books WHERE 1=1';
    const params = [];

    // Search by title, author, or ISBN
    if (search) {
      query += ' AND (title LIKE ? OR author LIKE ? OR isbn LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Filter by category
    if (category && category !== '') {
      query += ' AND category = ?';
      params.push(category);
    }

    // Filter by author
    if (author && author !== '') {
      query += ' AND author LIKE ?';
      params.push(`%${author}%`);
    }

    // Filter by ISBN
    if (isbn && isbn !== '') {
      query += ' AND isbn = ?';
      params.push(isbn);
    }

    // Filter by publication year range
    if (yearFrom) {
      query += ' AND published_year >= ?';
      params.push(parseInt(yearFrom));
    }

    if (yearTo) {
      query += ' AND published_year <= ?';
      params.push(parseInt(yearTo));
    }

    // Filter by availability
    if (availability === 'available') {
      query += ' AND available_copies > 0';
    } else if (availability === 'unavailable') {
      query += ' AND available_copies = 0';
    }

    // Apply sorting
    switch (sortBy) {
      case 'title-asc':
        query += ' ORDER BY title ASC';
        break;
      case 'title-desc':
        query += ' ORDER BY title DESC';
        break;
      case 'author-asc':
        query += ' ORDER BY author ASC';
        break;
      case 'author-desc':
        query += ' ORDER BY author DESC';
        break;
      case 'newest':
        query += ' ORDER BY created_at DESC';
        break;
      case 'oldest':
        query += ' ORDER BY created_at ASC';
        break;
      case 'year-newest':
        query += ' ORDER BY published_year DESC';
        break;
      case 'year-oldest':
        query += ' ORDER BY published_year ASC';
        break;
      case 'available-most':
        query += ' ORDER BY available_copies DESC';
        break;
      default:
        query += ' ORDER BY created_at DESC';
    }

    // Add pagination
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [books] = await pool.query(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM books WHERE 1=1';
    const countParams = [];

    if (search) {
      countQuery += ' AND (title LIKE ? OR author LIKE ? OR isbn LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category && category !== '') {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }

    if (author && author !== '') {
      countQuery += ' AND author LIKE ?';
      countParams.push(`%${author}%`);
    }

    if (isbn && isbn !== '') {
      countQuery += ' AND isbn = ?';
      countParams.push(isbn);
    }

    if (yearFrom) {
      countQuery += ' AND published_year >= ?';
      countParams.push(parseInt(yearFrom));
    }

    if (yearTo) {
      countQuery += ' AND published_year <= ?';
      countParams.push(parseInt(yearTo));
    }

    if (availability === 'available') {
      countQuery += ' AND available_copies > 0';
    } else if (availability === 'unavailable') {
      countQuery += ' AND available_copies = 0';
    }

    const [[{ total }]] = await pool.query(countQuery, countParams);

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: Math.floor(parseInt(offset) / parseInt(limit)) + 1,
      pages: Math.ceil(total / parseInt(limit)),
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get single book
// @route     GET /api/books/:id
// @access    Public
exports.getBook = async (req, res, next) => {
  try {
    const [books] = await pool.query('SELECT * FROM books WHERE id = ?', [
      req.params.id,
    ]);

    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    res.status(200).json({
      success: true,
      data: books[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Create new book
// @route     POST /api/books
// @access    Private/Admin
exports.createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      category,
      total_copies,
      available_copies,
      isbn,
      published_year,
      description,
    } = req.body;

    // Validate required fields
    if (!title || !author || !category || !total_copies) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const [result] = await pool.query(
      'INSERT INTO books (title, author, category, total_copies, available_copies, isbn, published_year, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        title,
        author,
        category,
        total_copies,
        available_copies || total_copies,
        isbn || null,
        published_year || null,
        description || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: {
        id: result.insertId,
        title,
        author,
        category,
        total_copies,
        available_copies: available_copies || total_copies,
        isbn,
        published_year,
        description,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Update book
// @route     PUT /api/books/:id
// @access    Private/Admin
exports.updateBook = async (req, res, next) => {
  try {
    // Check if book exists
    const [books] = await pool.query('SELECT * FROM books WHERE id = ?', [
      req.params.id,
    ]);

    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    const {
      title,
      author,
      category,
      total_copies,
      available_copies,
      isbn,
      published_year,
      description,
    } = req.body;

    const book = books[0];
    const updateData = [
      title || book.title,
      author || book.author,
      category || book.category,
      total_copies || book.total_copies,
      available_copies !== undefined ? available_copies : book.available_copies,
      isbn || book.isbn,
      published_year || book.published_year,
      description || book.description,
      req.params.id,
    ];

    await pool.query(
      'UPDATE books SET title = ?, author = ?, category = ?, total_copies = ?, available_copies = ?, isbn = ?, published_year = ?, description = ? WHERE id = ?',
      updateData
    );

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: {
        id: req.params.id,
        title: title || book.title,
        author: author || book.author,
        category: category || book.category,
        total_copies: total_copies || book.total_copies,
        available_copies: available_copies || book.available_copies,
        isbn: isbn || book.isbn,
        published_year: published_year || book.published_year,
        description: description || book.description,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Delete book
// @route     DELETE /api/books/:id
// @access    Private/Admin
exports.deleteBook = async (req, res, next) => {
  try {
    const [books] = await pool.query('SELECT * FROM books WHERE id = ?', [
      req.params.id,
    ]);

    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    await pool.query('DELETE FROM books WHERE id = ?', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get all categories
// @route     GET /api/books/filters/categories
// @access    Public
exports.getCategories = async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      'SELECT DISTINCT category FROM books WHERE category IS NOT NULL ORDER BY category'
    );

    const categoryList = categories.map((row) => row.category);

    res.status(200).json({
      success: true,
      data: categoryList,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get all authors
// @route     GET /api/books/filters/authors
// @access    Public
exports.getAuthors = async (req, res, next) => {
  try {
    const [authors] = await pool.query(
      'SELECT DISTINCT author FROM books WHERE author IS NOT NULL ORDER BY author'
    );

    const authorList = authors.map((row) => row.author);

    res.status(200).json({
      success: true,
      data: authorList,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Get year range for books
// @route     GET /api/books/filters/years
// @access    Public
exports.getYearRange = async (req, res, next) => {
  try {
    const [result] = await pool.query(
      'SELECT MIN(published_year) as minYear, MAX(published_year) as maxYear FROM books WHERE published_year IS NOT NULL'
    );

    const minYear = result[0]?.minYear || new Date().getFullYear() - 50;
    const maxYear = result[0]?.maxYear || new Date().getFullYear();

    res.status(200).json({
      success: true,
      data: {
        minYear,
        maxYear,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
