const { body, validationResult } = require('express-validator');
const testService = require('../services/testService');

/**
 * Validation rules for test creation
 */
const createTestValidation = [
    body('title')
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Title must be between 3 and 100 characters'),
    body('duration')
        .isInt({ min: 1, max: 180 })
        .withMessage('Duration must be between 1 and 180 minutes'),
    body('questions')
        .isArray({ min: 1 })
        .withMessage('Test must have at least one question')
];

/**
 * Create test controller
 */
const createTest = async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const test = await testService.createTest(req.userId, req.body);

        res.status(201).json({
            success: true,
            message: 'Test created successfully',
            data: test
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get my tests controller
 */
const getMyTests = async (req, res) => {
    try {
        const tests = await testService.getMyTests(req.userId);

        res.status(200).json({
            success: true,
            message: 'Tests retrieved successfully',
            data: tests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get all tests controller (from all users)
 */
const getAllTests = async (req, res) => {
    try {
        const tests = await testService.getAllTests();

        res.status(200).json({
            success: true,
            message: 'All tests retrieved successfully',
            data: tests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createTest,
    getMyTests,
    getAllTests,
    createTestValidation
};
