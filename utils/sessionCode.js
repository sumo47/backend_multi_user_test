/**
 * Generate a unique 6-character alphanumeric session code
 * Uses uppercase letters and numbers for easy reading
 */
const generateSessionCode = () => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';

    for (let i = 0; i < 6; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        code += characters[randomIndex];
    }

    return code;
};

/**
 * Generate a unique session code with collision check
 * @param {Model} TestSession - Mongoose TestSession model
 * @returns {Promise<string>} Unique session code
 */
const generateUniqueSessionCode = async (TestSession) => {
    let code;
    let exists = true;
    let attempts = 0;
    const maxAttempts = 10;

    while (exists && attempts < maxAttempts) {
        code = generateSessionCode();
        const session = await TestSession.findOne({ sessionCode: code });
        exists = !!session;
        attempts++;
    }

    if (attempts >= maxAttempts) {
        throw new Error('Unable to generate unique session code. Please try again.');
    }

    return code;
};

module.exports = {
    generateSessionCode,
    generateUniqueSessionCode
};
