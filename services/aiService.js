const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Extract questions from image using Gemini Vision
 */
const extractQuestionsFromImage = async (imageBase64) => {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

        const prompt = `Extract all multiple-choice questions from this image. 
        
For each question, provide:
1. The question text
2. All 4 options (labeled A, B, C, D or numbered 1-4)
3. The correct answer (if visible/marked)

Return ONLY a valid JSON array in this exact format:
[
  {
    "question": "question text here",
    "options": ["option 1", "option 2", "option 3", "option 4"],
    "correct": 0
  }
]

Rules:
- If correct answer is not visible/marked, default to 0
- Include all questions found in the image
- Maintain original wording
- Return ONLY the JSON array, no markdown, no extra text`;

        const imagePart = {
            inlineData: {
                data: imageBase64,
                mimeType: 'image/jpeg'
            }
        };

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        let text = response.text();

        // Clean up response - remove markdown code blocks if present
        text = text.trim();
        if (text.startsWith('```')) {
            text = text.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '');
        }

        const questions = JSON.parse(text);

        // Validate structure
        if (!Array.isArray(questions)) {
            throw new Error('Response is not an array');
        }

        return questions;
    } catch (error) {
        console.error('Gemini API Error:', error);
        throw new Error(`AI extraction failed: ${error.message}`);
    }
};

module.exports = {
    extractQuestionsFromImage
};
