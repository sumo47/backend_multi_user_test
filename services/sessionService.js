const TestSession = require('../models/TestSession');
const Attempt = require('../models/Attempt');
const Test = require('../models/Test');
const { generateUniqueSessionCode } = require('../utils/sessionCode');
const { getRemainingTime, calculateEndTime, isExpired } = require('../utils/timeCalculator');

/**
 * Create a new test session
 */
const createSession = async (userId, testId) => {
    // Verify test exists
    const test = await Test.findById(testId);
    if (!test) {
        throw new Error('Test not found');
    }

    // Generate unique session code
    const sessionCode = await generateUniqueSessionCode(TestSession);

    // Create session
    const session = await TestSession.create({
        sessionCode,
        testId,
        createdBy: userId,
        participants: [{
            userId,
            status: 'JOINED',
            joinedAt: new Date()
        }]
    });

    // Create attempt for the creator
    await Attempt.create({
        userId,
        sessionId: session._id,
        status: 'IN_PROGRESS'
    });

    const populatedSession = await TestSession.findById(session._id)
        .populate('testId', 'title duration questions')
        .populate('participants.userId', 'name email');

    return populatedSession;
};

/**
 * Join an existing session
 */
const joinSession = async (userId, sessionCode) => {
    // Find session
    const session = await TestSession.findOne({ sessionCode: sessionCode.toUpperCase() });

    if (!session) {
        throw new Error('Session not found. Please check the session code.');
    }

    // Check if session is still waiting (not started or completed)
    if (session.status !== 'WAITING') {
        throw new Error(`Cannot join session. Session is already ${session.status.toLowerCase()}.`);
    }

    // Check if user already joined
    const alreadyJoined = session.participants.some(
        p => p.userId.toString() === userId.toString()
    );

    if (alreadyJoined) {
        throw new Error('You have already joined this session');
    }

    // Add user to participants
    session.participants.push({
        userId,
        status: 'JOINED',
        joinedAt: new Date()
    });

    await session.save();

    // Create attempt for the user
    await Attempt.create({
        userId,
        sessionId: session._id,
        status: 'IN_PROGRESS'
    });

    const populatedSession = await TestSession.findById(session._id)
        .populate('testId', 'title duration questions')
        .populate('participants.userId', 'name email');

    return populatedSession;
};

/**
 * Mark user as ready (AUTO-START LOGIC)
 * When ALL participants are ready, session automatically starts
 */
const markReady = async (userId, sessionId) => {
    const session = await TestSession.findById(sessionId)
        .populate('testId', 'duration');

    if (!session) {
        throw new Error('Session not found');
    }

    if (session.status !== 'WAITING') {
        throw new Error(`Session is already ${session.status.toLowerCase()}`);
    }

    // Find participant
    const participant = session.participants.find(
        p => p.userId.toString() === userId.toString()
    );

    if (!participant) {
        throw new Error('You are not a participant in this session');
    }

    if (participant.status === 'READY') {
        throw new Error('You are already marked as ready');
    }

    // Mark participant as ready
    participant.status = 'READY';

    // AUTO-START LOGIC: Check if all participants are ready
    const allReady = session.participants.every(p => p.status === 'READY');

    if (allReady) {
        // Start the session automatically
        const now = new Date();
        session.status = 'ACTIVE';
        session.startTime = now;
        session.endTime = calculateEndTime(now, session.testId.duration);
    }

    await session.save();

    const populatedSession = await TestSession.findById(session._id)
        .populate('testId', 'title duration questions')
        .populate('participants.userId', 'name email');

    return {
        session: populatedSession,
        autoStarted: allReady
    };
};

/**
 * Get session status (for polling)
 * Returns session info, participants status, and remaining time
 */
const getSessionStatus = async (userId, sessionId) => {
    const session = await TestSession.findById(sessionId)
        .populate('testId', 'title duration questions')
        .populate('participants.userId', 'name email');

    if (!session) {
        throw new Error('Session not found');
    }

    // Check if user is participant
    const isParticipant = session.participants.some(
        p => p.userId._id.toString() === userId.toString()
    );

    if (!isParticipant) {
        throw new Error('You are not a participant in this session');
    }

    // Calculate remaining time if session is active
    let remainingTime = null;
    if (session.status === 'ACTIVE') {
        remainingTime = getRemainingTime(session.endTime);

        // Auto-complete session if time expired
        if (remainingTime === 0 && session.status === 'ACTIVE') {
            session.status = 'COMPLETED';
            await session.save();

            // Auto-submit all in-progress attempts
            await Attempt.updateMany(
                {
                    sessionId: session._id,
                    status: 'IN_PROGRESS'
                },
                {
                    status: 'SUBMITTED',
                    submittedAt: new Date()
                }
            );

            // Update participant statuses
            session.participants.forEach(p => {
                if (p.status !== 'SUBMITTED') {
                    p.status = 'SUBMITTED';
                }
            });
            await session.save();
        }
    }

    // Get user's attempt
    const attempt = await Attempt.findOne({
        userId,
        sessionId: session._id
    });

    return {
        session: {
            id: session._id,
            sessionCode: session.sessionCode,
            status: session.status,
            startTime: session.startTime,
            endTime: session.endTime,
            remainingTime,
            test: session.testId,
            participants: session.participants.map(p => ({
                id: p.userId._id,
                name: p.userId.name,
                email: p.userId.email,
                status: p.status,
                joinedAt: p.joinedAt
            }))
        },
        userAttempt: attempt
    };
};

/**
 * Get all sessions (for session history dashboard)
 * Returns all sessions with test info, participant count, and status
 */
const getAllSessions = async () => {
    const sessions = await TestSession.find()
        .populate('testId', 'title duration questions')
        .populate('createdBy', 'name email')
        .populate('participants.userId', 'name email')
        .sort({ createdAt: -1 });

    // Get attempt counts for each session
    const sessionsWithDetails = await Promise.all(
        sessions.map(async (session) => {
            const attemptCount = await Attempt.countDocuments({ sessionId: session._id });
            const submittedCount = await Attempt.countDocuments({
                sessionId: session._id,
                status: 'SUBMITTED'
            });

            let remainingTime = null;
            if (session.status === 'ACTIVE') {
                remainingTime = getRemainingTime(session.endTime);
            }

            return {
                id: session._id,
                sessionCode: session.sessionCode,
                status: session.status,
                test: {
                    title: session.testId.title,
                    duration: session.testId.duration,
                    questionCount: session.testId.questions.length
                },
                createdBy: {
                    name: session.createdBy.name,
                    email: session.createdBy.email
                },
                participantCount: session.participants.length,
                submittedCount,
                startTime: session.startTime,
                endTime: session.endTime,
                remainingTime,
                createdAt: session.createdAt
            };
        })
    );

    return sessionsWithDetails;
};

module.exports = {
    createSession,
    joinSession,
    markReady,
    getSessionStatus,
    getAllSessions
};
