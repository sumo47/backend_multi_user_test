const Test = require('../models/Test');

/**
 * Create a new test
 */
const createTest = async (userId, testData) => {
    const { title, duration, questions } = testData;

    // Validate questions format
    if (!questions || questions.length === 0) {
        throw new Error('Test must have at least one question');
    }

    // Validate each question
    questions.forEach((q, index) => {
        if (!q.questionText || q.questionText.trim() === '') {
            throw new Error(`Question ${index + 1} must have text`);
        }
        if (!q.options || q.options.length !== 4) {
            throw new Error(`Question ${index + 1} must have exactly 4 options`);
        }
        if (q.correctOption === undefined || q.correctOption < 0 || q.correctOption > 3) {
            throw new Error(`Question ${index + 1} must have a valid correct option (0-3)`);
        }
    });

    // Create test
    const test = await Test.create({
        title,
        creatorId: userId,
        duration,
        questions
    });

    return test;
};

/**
 * Get all tests created by a user
 */
const getMyTests = async (userId) => {
    const tests = await Test.find({ creatorId: userId })
        .sort({ createdAt: -1 })
        .select('-__v');

    return tests;
};

/**
 * Get a specific test by ID
 */
const getTestById = async (testId) => {
    const test = await Test.findById(testId);
    if (!test) {
        throw new Error('Test not found');
    }
    return test;
};

/**
 * Get all tests (from all users)
 */
const getAllTests = async () => {
    const tests = await Test.find()
        .populate('creatorId', 'name email')
        .sort({ createdAt: -1 })
        .select('-__v');

    return tests;
};

module.exports = {
    createTest,
    getMyTests,
    getTestById,
    getAllTests
};
