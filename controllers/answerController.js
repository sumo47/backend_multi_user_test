const { body, validationResult } = require('express-validator');
const answerService = require('../services/answerService');

/**
 * Validation for saving answer
 */
const saveAnswerValidation = [
    body('sessionId')
        .notEmpty()
        .withMessage('Session ID is required')
        .isMongoId()
        .withMessage('Invalid session ID format'),
    body('questionId')
        .notEmpty()
        .withMessage('Question ID is required')
        .isMongoId()
        .withMessage('Invalid question ID format'),
    body('selectedOption')
        .notEmpty()
        .withMessage('Selected option is required')
        .isInt({ min: 0, max: 3 })
        .withMessage('Selected option must be between 0 and 3')
];

/**
 * Validation for submitting attempt
 */
const submitAttemptValidation = [
    body('sessionId')
        .notEmpty()
        .withMessage('Session ID is required')
        .isMongoId()
        .withMessage('Invalid session ID format')
];

/**
 * Save answer controller
 */
const saveAnswer = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const result = await answerService.saveAnswer(req.userId, req.body);

        res.status(200).json({
            success: true,
            message: 'Answer saved successfully',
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
 * Submit attempt controller
 */
const submitAttempt = async (req, res) => {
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
        const attempt = await answerService.submitAttempt(req.userId, sessionId);

        res.status(200).json({
            success: true,
            message: 'Attempt submitted successfully',
            data: attempt
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    saveAnswer,
    submitAttempt,
    saveAnswerValidation,
    submitAttemptValidation
};
