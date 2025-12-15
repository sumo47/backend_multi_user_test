const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const activeSessionController = require('../controllers/activeSessionController');

/**
 * @route   GET /api/active-session
 * @desc    Get user's current active session (if any)
 * @access  Protected
 */
router.get(
    '/',
    authMiddleware,
    activeSessionController.getActiveSession
);

module.exports = router;
