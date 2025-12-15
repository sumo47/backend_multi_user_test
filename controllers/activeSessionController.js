const activeSessionService = require('../services/activeSessionService');

/**
 * Get user's active session controller
 */
const getActiveSession = async (req, res) => {
    try {
        const activeSession = await activeSessionService.getUserActiveSession(req.userId);

        res.status(200).json({
            success: true,
            data: activeSession // null if no active session
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getActiveSession
};
