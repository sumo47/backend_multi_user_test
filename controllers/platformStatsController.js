const User = require('../models/User');

// Update user's last active timestamp
exports.heartbeat = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user.id, { lastActiveAt: new Date() });
        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Heartbeat error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get platform statistics
exports.getPlatformStats = async (req, res) => {
    try {
        // Total users count
        const totalUsers = await User.countDocuments();

        // Online users (active in last 5 minutes)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const onlineUsers = await User.find({
            lastActiveAt: { $gte: fiveMinutesAgo }
        })
            .select('name username')
            .sort({ lastActiveAt: -1 });

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                onlineUsers,
                onlineCount: onlineUsers.length
            }
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
