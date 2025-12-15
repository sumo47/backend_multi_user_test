/**
 * Centralized time calculation utilities
 * Server is the single source of truth for all time-related operations
 */

/**
 * Calculate remaining time in seconds
 * @param {Date} endTime - Session end time
 * @returns {number} Remaining time in seconds (0 if expired)
 */
const getRemainingTime = (endTime) => {
    if (!endTime) return null;

    const now = new Date();
    const remainingMs = new Date(endTime).getTime() - now.getTime();
    const remainingSeconds = Math.floor(remainingMs / 1000);

    return remainingSeconds > 0 ? remainingSeconds : 0;
};

/**
 * Check if session/test has expired
 * @param {Date} endTime - Session end time
 * @returns {boolean} True if expired
 */
const isExpired = (endTime) => {
    if (!endTime) return false;
    return new Date() >= new Date(endTime);
};

/**
 * Calculate end time based on duration
 * @param {Date} startTime - Start time
 * @param {number} durationMinutes - Duration in minutes
 * @returns {Date} End time
 */
const calculateEndTime = (startTime, durationMinutes) => {
    const endTime = new Date(startTime);
    endTime.setMinutes(endTime.getMinutes() + durationMinutes);
    return endTime;
};

/**
 * Validate if session is currently active and not expired
 * @param {Object} session - TestSession object
 * @returns {Object} { valid: boolean, message: string }
 */
const validateSessionActive = (session) => {
    if (!session) {
        return { valid: false, message: 'Session not found' };
    }

    if (session.status !== 'ACTIVE') {
        return { valid: false, message: `Session is ${session.status.toLowerCase()}` };
    }

    if (isExpired(session.endTime)) {
        return { valid: false, message: 'Session has expired' };
    }

    return { valid: true, message: 'Session is active' };
};

module.exports = {
    getRemainingTime,
    isExpired,
    calculateEndTime,
    validateSessionActive
};
