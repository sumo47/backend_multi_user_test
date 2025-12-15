const User = require('../models/User');

/**
 * Get user profile
 */
const getProfile = async (userId) => {
    const user = await User.findById(userId).select('-password');

    if (!user) {
        throw new Error('User not found');
    }

    return user;
};

/**
 * Update user profile
 */
const updateProfile = async (userId, updates) => {
    const { name, username } = updates;

    // Check if username is being changed and if it's already taken
    if (username) {
        const existingUser = await User.findOne({
            username: username.toLowerCase(),
            _id: { $ne: userId } // Exclude current user
        });

        if (existingUser) {
            throw new Error('Username already taken');
        }
    }

    // Prepare update object
    const updateData = {};
    if (name) updateData.name = name;
    if (username) updateData.username = username.toLowerCase();

    // Update user
    const user = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
        throw new Error('User not found');
    }

    return user;
};

/**
 * Get all users count
 */
const getUsersCount = async () => {
    const count = await User.countDocuments();
    return count;
};

module.exports = {
    getProfile,
    updateProfile,
    getUsersCount
};
