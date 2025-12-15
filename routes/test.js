const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const testController = require('../controllers/testController');

/**
 * @route   POST /api/test/create
 * @desc    Create a new test with questions
 * @access  Protected
 */
router.post(
    '/create',
    authMiddleware,
    testController.createTestValidation,
    testController.createTest
);

/**
 * @route   GET /api/test/my-tests
 * @desc    Get all tests created by the authenticated user
 * @access  Protected
 */
router.get(
    '/my-tests',
    authMiddleware,
    testController.getMyTests
);

/**
 * @route   GET /api/test/all
 * @desc    Get all tests from all users
 * @access  Protected
 */
router.get(
    '/all',
    authMiddleware,
    testController.getAllTests
);

module.exports = router;
