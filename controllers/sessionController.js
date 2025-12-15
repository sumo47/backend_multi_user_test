const { body, param, validationResult } = require('express-validator');
const sessionService = require('../services/sessionService');

/**
 * Validation for session creation
 */
const createSessionValidation = [
    body('testId')
        .notEmpty()
        .withMessage('Test ID is required')
        .isMongoId()
        .withMessage('Invalid test ID format')
];

/**
 * Validation for joining session
 */
const joinSessionValidation = [
    body('sessionCode')
        .notEmpty()
        .withMessage('Session code is required')
        .isLength({ min: 6, max: 6 })
        .withMessage('Session code must be 6 characters')
];

/**
 * Validation for ready/status endpoints
 */
const sessionIdValidation = [
    body('sessionId')
        .optional()
        .isMongoId()
        .withMessage('Invalid session ID format'),
    param('sessionId')
        .optional()
        .isMongoId()
        .withMessage('Invalid session ID format')
];

/**
 * Create session controller
 */
const createSession = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { testId } = req.body;
        const session = await sessionService.createSession(req.userId, testId);

        res.status(201).json({
            success: true,
            message: 'Session created successfully',
            data: session
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Join session controller
 */
const joinSession = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { sessionCode } = req.body;
        const session = await sessionService.joinSession(req.userId, sessionCode);

        res.status(200).json({
            success: true,
            message: 'Joined session successfully',
            data: session
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Mark ready controller (triggers auto-start if all ready)
 */
const markReady = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { sessionId } = req.body;
        const result = await sessionService.markReady(req.userId, sessionId);

        res.status(200).json({
            success: true,
            message: result.autoStarted
                ? 'All participants ready! Test started automatically.'
                : 'Marked as ready. Waiting for other participants.',
            data: result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get session status controller (for polling)
 */
const getSessionStatus = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { sessionId } = req.params;
        const status = await sessionService.getSessionStatus(req.userId, sessionId);

        res.status(200).json({
            success: true,
            data: status
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get all sessions controller (for session history)
 */
const getAllSessions = async (req, res) => {
    try {
        const sessions = await sessionService.getAllSessions();

        res.status(200).json({
            success: true,
            message: 'Sessions retrieved successfully',
            data: sessions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createSession,
    joinSession,
    markReady,
    getSessionStatus,
    getAllSessions,
    createSessionValidation,
    joinSessionValidation,
    sessionIdValidation
};
