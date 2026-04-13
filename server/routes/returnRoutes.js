const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getPendingReturns,
  collectReturnedBook,
  getCollectedReturns,
  getReturnDetails,
  recordDamage,
  getDamageReport,
  getReturnSummary,
} = require('../controllers/returnController');

// All return routes are admin-protected
router.use(protect, authorize('admin'));

// Get pending returns
router.get('/pending', getPendingReturns);

// Get collected returns
router.get('/collected', getCollectedReturns);

// Get return summary (dashboard)
router.get('/dashboard/summary', getReturnSummary);

// Collect returned book
router.post('/collect', collectReturnedBook);

// Get return details
router.get('/:id', getReturnDetails);

// Record damage
router.post('/:issueId/damages', recordDamage);

// Get damage report
router.get('/:issueId/damages', getDamageReport);

module.exports = router;
