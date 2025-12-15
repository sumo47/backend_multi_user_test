const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const userController = require('../controllers/userController');

/**
 * @route   GET /api/user/profile
 * @desc    Get current user's profile
 * @access  Protected
 */
router.get(
    '/profile',
    authMiddleware,
    userController.getProfile
);

/**
 * @route   PUT /api/user/profile
 * @desc    Update user profile (name, username)
 * @access  Protected
 */
router.put(
    '/profile',
    authMiddleware,
    userController.updateProfileValidation,
    userController.updateProfile
);

/**
 * @route   GET /api/user/count
 * @desc    Get total registered users count
 * @access  Protected
 */
router.get(
    '/count',
    authMiddleware,
    userController.getUsersCount
);

module.exports = router;
