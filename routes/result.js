const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const resultController = require('../controllers/resultController');

/**
 * @route   GET /api/result/:attemptId
 * @desc    Get individual result for an attempt
 * @access  Protected
 */
router.get(
    '/:attemptId',
    authMiddleware,
    resultController.attemptIdValidation,
    resultController.getAttemptResult
);

/**
 * @route   GET /api/session/summary/:sessionId
 * @desc    Get session summary with all participants' results
 * @access  Protected
 */
router.get(
    '/session/:sessionId',
    authMiddleware,
    resultController.sessionIdValidation,
    resultController.getSessionSummary
);

module.exports = router;
