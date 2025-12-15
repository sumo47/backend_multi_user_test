const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const sessionController = require('../controllers/sessionController');

/**
 * @route   POST /api/session/create
 * @desc    Create a new test session
 * @access  Protected
 */
router.post(
    '/create',
    authMiddleware,
    sessionController.createSessionValidation,
    sessionController.createSession
);

/**
 * @route   POST /api/session/join
 * @desc    Join an existing session using session code
 * @access  Protected
 */
router.post(
    '/join',
    authMiddleware,
    sessionController.joinSessionValidation,
    sessionController.joinSession
);

/**
 * @route   POST /api/session/ready
 * @desc    Mark user as ready (triggers auto-start if all ready)
 * @access  Protected
 */
router.post(
    '/ready',
    authMiddleware,
    sessionController.sessionIdValidation,
    sessionController.markReady
);

/**
 * @route   GET /api/session/status/:sessionId
 * @desc    Get session status (for polling) - returns participants, timer, etc.
 * @access  Protected
 */
router.get(
    '/status/:sessionId',
    authMiddleware,
    sessionController.sessionIdValidation,
    sessionController.getSessionStatus
);

/**
 * @route   GET /api/session/all
 * @desc    Get all sessions (for session history dashboard)
 * @access  Protected
 */
router.get(
    '/all',
    authMiddleware,
    sessionController.getAllSessions
);

module.exports = router;
