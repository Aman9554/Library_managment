const express = require('express');
const {
  issueBook,
  returnBook,
  getAllIssues,
  getIssue,
} = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/', getAllIssues);
router.get('/:id', getIssue);
router.post('/', issueBook);
router.put('/:id/return', returnBook);

module.exports = router;
