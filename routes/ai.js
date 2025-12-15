const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const aiController = require('../controllers/aiController');

/**
 * @route   POST /api/ai/extract-questions
 * @desc    Extract questions from image using AI
 * @access  Protected
 */
router.post(
    '/extract-questions',
    authMiddleware,
    aiController.extractQuestions
);

module.exports = router;
