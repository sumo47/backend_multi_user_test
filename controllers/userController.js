const { body, validationResult } = require('express-validator');
const userService = require('../services/userService');

/**
 * Validation for profile update
 */
const updateProfileValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters'),
    body('username')
        .optional()
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters')
        .matches(/^[a-z0-9_]+$/)
        .withMessage('Username can only contain lowercase letters, numbers, and underscores')
];

/**
 * Get user profile controller
 */
const getProfile = async (req, res) => {
    try {
        const user = await userService.getProfile(req.userId);

        res.status(200).json({
            success: true,
            message: 'Profile retrieved successfully',
            data: user
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Update user profile controller
 */
const updateProfile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const user = await userService.updateProfile(req.userId, req.body);

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get users count controller
 */
const getUsersCount = async (req, res) => {
    try {
        const count = await userService.getUsersCount();

        res.status(200).json({
            success: true,
            data: { count }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getUsersCount,
    updateProfileValidation
};
