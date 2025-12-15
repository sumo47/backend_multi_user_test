const { param, validationResult } = require('express-validator');
const resultService = require('../services/resultService');

/**
 * Validation for attempt ID
 */
const attemptIdValidation = [
    param('attemptId')
        .isMongoId()
        .withMessage('Invalid attempt ID format')
];

/**
 * Validation for session ID
 */
const sessionIdValidation = [
    param('sessionId')
        .isMongoId()
        .withMessage('Invalid session ID format')
];

/**
 * Get attempt result controller
 */
const getAttemptResult = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { attemptId } = req.params;
        const result = await resultService.getAttemptResult(req.userId, attemptId);

        res.status(200).json({
            success: true,
            message: 'Result retrieved successfully',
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
 * Get session summary controller
 */
const getSessionSummary = async (req, res) => {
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
        const summary = await resultService.getSessionSummary(req.userId, sessionId);

        res.status(200).json({
            success: true,
            message: 'Session summary retrieved successfully',
            data: summary
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAttemptResult,
    getSessionSummary,
    attemptIdValidation,
    sessionIdValidation
};
