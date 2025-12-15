const Attempt = require('../models/Attempt');
const TestSession = require('../models/TestSession');
const Test = require('../models/Test');
const { validateSessionActive } = require('../utils/timeCalculator');

/**
 * Save or update an answer
 */
const saveAnswer = async (userId, answerData) => {
    const { sessionId, questionId, selectedOption } = answerData;

    // Get session and validate
    const session = await TestSession.findById(sessionId).populate('testId');
    const validation = validateSessionActive(session);

    if (!validation.valid) {
        throw new Error(validation.message);
    }

    // Get user's attempt
    const attempt = await Attempt.findOne({
        userId,
        sessionId
    });

    if (!attempt) {
        throw new Error('Attempt not found. Please join the session first.');
    }

    if (attempt.status === 'SUBMITTED') {
        throw new Error('Cannot save answer. Attempt already submitted.');
    }

    // Validate selected option
    if (selectedOption < 0 || selectedOption > 3) {
        throw new Error('Selected option must be between 0 and 3');
    }

    // Find the question in the test
    const test = session.testId;
    const question = test.questions.id(questionId);

    if (!question) {
        throw new Error('Question not found in this test');
    }

    // Check if answer already exists for this question
    const existingAnswerIndex = attempt.answers.findIndex(
        a => a.questionId.toString() === questionId.toString()
    );

    // Determine if answer is correct
    const isCorrect = question.correctOption === selectedOption;

    if (existingAnswerIndex !== -1) {
        // Update existing answer
        attempt.answers[existingAnswerIndex].selectedOption = selectedOption;
        attempt.answers[existingAnswerIndex].isCorrect = isCorrect;
    } else {
        // Add new answer
        attempt.answers.push({
            questionId,
            selectedOption,
            isCorrect
        });
    }

    await attempt.save();

    return {
        attempt,
        savedAnswer: {
            questionId,
            selectedOption,
            isCorrect
        }
    };
};

/**
 * Submit attempt and calculate final score
 */
const submitAttempt = async (userId, sessionId) => {
    // Get attempt
    const attempt = await Attempt.findOne({
        userId,
        sessionId
    });

    if (!attempt) {
        throw new Error('Attempt not found');
    }

    if (attempt.status === 'SUBMITTED') {
        throw new Error('Attempt already submitted');
    }

    // Calculate final score
    const score = attempt.calculateScore();

    // Update attempt
    attempt.status = 'SUBMITTED';
    attempt.score = score;
    attempt.submittedAt = new Date();

    await attempt.save();

    // Update participant status in session
    const session = await TestSession.findById(sessionId);
    const participant = session.participants.find(
        p => p.userId.toString() === userId.toString()
    );

    if (participant) {
        participant.status = 'SUBMITTED';
    }

    // AUTO-COMPLETE LOGIC: Check if ALL participants have submitted
    const allSubmitted = session.participants.every(p => p.status === 'SUBMITTED');

    if (allSubmitted && session.status === 'ACTIVE') {
        // All participants submitted before time! Mark session as COMPLETED
        session.status = 'COMPLETED';
    }

    await session.save();

    // Populate attempt with test details for response
    const populatedAttempt = await Attempt.findById(attempt._id)
        .populate({
            path: 'sessionId',
            populate: {
                path: 'testId'
            }
        });

    return {
        attempt: populatedAttempt,
        allSubmitted // Let frontend know if session auto-completed
    };
};

module.exports = {
    saveAnswer,
    submitAttempt
};
