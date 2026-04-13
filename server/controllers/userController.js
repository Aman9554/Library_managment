const { pool } = require('../config/db');

// @desc      Get all users
// @route     GET /api/users
// @access    Private/Admin
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    let query = 'SELECT id, name, email, role, created_at FROM users WHERE 1=1';
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    query += ' ORDER BY created_at DESC';

    const [users] = await pool.query(query, params);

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

// @desc      Get single user
// @route     GET /api/users/:id
// @access    Private/Admin
exports.getUser = async (req, res, next) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: users[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Update user
// @route     PUT /api/users/:id
// @access    Private/Admin
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;

    // Check if user exists
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [
      req.params.id,
    ]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const user = users[0];

    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const [existingUsers] = await pool.query(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, req.params.id]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use',
        });
      }
    }

    const updateData = [
      name || user.name,
      email || user.email,
      role || user.role,
      req.params.id,
    ];

    await pool.query(
      'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
      updateData
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        id: req.params.id,
        name: name || user.name,
        email: email || user.email,
        role: role || user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc      Delete user
// @route     DELETE /api/users/:id
// @access    Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [
      req.params.id,
    ]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
