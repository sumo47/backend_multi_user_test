const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const answerController = require('../controllers/answerController');

/**
 * @route   POST /api/answer/save
 * @desc    Save or update an answer for a question
 * @access  Protected
 */
router.post(
    '/save',
    authMiddleware,
    answerController.saveAnswerValidation,
    answerController.saveAnswer
);

/**
 * @route   POST /api/attempt/submit
 * @desc    Submit attempt and calculate score
 * @access  Protected
 */
router.post(
    '/submit',
    authMiddleware,
    answerController.submitAttemptValidation,
    answerController.submitAttempt
);

module.exports = router;
