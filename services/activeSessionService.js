const TestSession = require('../models/TestSession');
const Attempt = require('../models/Attempt');

/**
 * Get user's current active session (WAITING or ACTIVE)
 */
const getUserActiveSession = async (userId) => {
    // Find user's in-progress attempt
    const activeAttempt = await Attempt.findOne({
        userId,
        status: 'IN_PROGRESS'
    }).populate({
        path: 'sessionId',
        populate: {
            path: 'testId',
            select: 'title duration questions'
        }
    });

    if (!activeAttempt || !activeAttempt.sessionId) {
        return null;
    }

    const session = activeAttempt.sessionId;

    // Only return if session is WAITING or ACTIVE
    if (session.status === 'WAITING' || session.status === 'ACTIVE') {
        return {
            sessionId: session._id,
            sessionCode: session.sessionCode,
            status: session.status,
            test: {
                title: session.testId.title,
                duration: session.testId.duration,
                questionCount: session.testId.questions.length
            }
        };
    }

    return null;
};

module.exports = {
    getUserActiveSession
};
