const Attempt = require('../models/Attempt');
const TestSession = require('../models/TestSession');

/**
 * Get individual result for an attempt
 */
const getAttemptResult = async (userId, attemptId) => {
    const attempt = await Attempt.findById(attemptId)
        .populate({
            path: 'sessionId',
            populate: {
                path: 'testId'
            }
        })
        .populate('userId', 'name email');

    if (!attempt) {
        throw new Error('Attempt not found');
    }

    // Verify user owns this attempt or is participant in session
    if (attempt.userId._id.toString() !== userId.toString()) {
        // Check if user is at least a participant in the session
        const session = await TestSession.findById(attempt.sessionId._id);
        const isParticipant = session.participants.some(
            p => p.userId.toString() === userId.toString()
        );

        if (!isParticipant) {
            throw new Error('You do not have permission to view this result');
        }
    }

    if (attempt.status !== 'SUBMITTED') {
        throw new Error('Attempt not yet submitted');
    }

    const test = attempt.sessionId.testId;

    // Format result with question details
    const detailedAnswers = attempt.answers.map(answer => {
        const question = test.questions.id(answer.questionId);
        const isUnattempted = answer.selectedOption === null || answer.selectedOption === undefined;

        return {
            questionId: answer.questionId,
            questionText: question.questionText,
            options: question.options,
            selectedOption: answer.selectedOption,
            correctOption: question.correctOption,
            isCorrect: answer.isCorrect,
            isUnattempted: isUnattempted
        };
    });

    const totalQuestions = test.questions.length;
    const correctAnswers = attempt.score;
    const unattempted = detailedAnswers.filter(a => a.isUnattempted).length;
    const wrongAnswers = totalQuestions - correctAnswers - unattempted;
    const percentage = ((correctAnswers / totalQuestions) * 100).toFixed(2);

    return {
        attemptId: attempt._id,
        sessionId: attempt.sessionId._id, // Add sessionId for navigation
        userId: attempt.userId._id, // Add userId for "You" badge matching
        user: {
            id: attempt.userId._id,
            name: attempt.userId.name,
            email: attempt.userId.email
        },
        test: {
            title: test.title,
            totalQuestions
        },
        score: correctAnswers,
        correctAnswers,
        wrongAnswers,
        unattempted,
        percentage,
        submittedAt: attempt.submittedAt,
        answers: detailedAnswers
    };
};

/**
 * Get session summary with all participants' results
 */
const getSessionSummary = async (userId, sessionId) => {
    const session = await TestSession.findById(sessionId)
        .populate('testId', 'title questions')
        .populate('participants.userId', 'name email');

    if (!session) {
        throw new Error('Session not found');
    }

    // Verify user is a participant
    const isParticipant = session.participants.some(
        p => p.userId._id.toString() === userId.toString()
    );

    if (!isParticipant) {
        throw new Error('You do not have permission to view this session summary');
    }

    // Get all attempts for this session
    const attempts = await Attempt.find({ sessionId })
        .populate('userId', 'name email');

    const totalQuestions = session.testId.questions.length;

    // Format participant results
    const participantResults = attempts.map(attempt => {
        const correctAnswers = attempt.score || 0;
        const wrongAnswers = totalQuestions - correctAnswers;
        const percentage = totalQuestions > 0
            ? ((correctAnswers / totalQuestions) * 100).toFixed(2)
            : 0;

        // Include detailed answers for comparison view
        const detailedAnswers = attempt.answers.map(answer => ({
            questionId: answer.questionId.toString(),
            selectedOption: answer.selectedOption,
            isCorrect: answer.isCorrect
        }));

        return {
            userId: attempt.userId._id,
            name: attempt.userId.name,
            email: attempt.userId.email,
            status: attempt.status,
            score: correctAnswers,
            correctAnswers,
            wrongAnswers,
            percentage: parseFloat(percentage),
            submittedAt: attempt.submittedAt,
            answers: detailedAnswers // Add answers for comparison
        };
    });

    // Sort by score (highest first)
    participantResults.sort((a, b) => b.score - a.score);

    return {
        sessionId: session._id,
        sessionCode: session.sessionCode,
        sessionStatus: session.status,
        test: {
            title: session.testId.title,
            totalQuestions
        },
        totalParticipants: session.participants.length,
        participants: participantResults,
        startTime: session.startTime,
        endTime: session.endTime
    };
};

module.exports = {
    getAttemptResult,
    getSessionSummary
};
