const aiService = require('../services/aiService');

/**
 * Extract questions from image controller
 */
const extractQuestions = async (req, res) => {
    try {
        const { image } = req.body;

        if (!image) {
            return res.status(400).json({
                success: false,
                message: 'Image data is required'
            });
        }

        // Remove data URL prefix if present
        const base64Image = image.replace(/^data:image\/\w+;base64,/, '');

        const questions = await aiService.extractQuestionsFromImage(base64Image);

        res.status(200).json({
            success: true,
            data: questions
        });
    } catch (error) {
        console.error('Extract questions error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to extract questions from image'
        });
    }
};

module.exports = {
    extractQuestions
};
