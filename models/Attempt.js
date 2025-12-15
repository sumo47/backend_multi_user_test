const mongoose = require('mongoose');

// Answer sub-schema embedded in Attempt
const answerSchema = new mongoose.Schema({
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    selectedOption: {
        type: Number,
        required: true,
        min: 0,
        max: 3
    },
    isCorrect: {
        type: Boolean,
        default: false
    }
}, { _id: false });

const attemptSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TestSession',
        required: [true, 'Session ID is required']
    },
    status: {
        type: String,
        enum: ['IN_PROGRESS', 'SUBMITTED'],
        default: 'IN_PROGRESS'
    },
    answers: [answerSchema],
    score: {
        type: Number,
        default: 0
    },
    submittedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Compound unique index to prevent duplicate attempts
// One user can only have one attempt per session
attemptSchema.index({ userId: 1, sessionId: 1 }, { unique: true });

// Index for faster lookups
attemptSchema.index({ sessionId: 1 });
attemptSchema.index({ userId: 1 });
attemptSchema.index({ status: 1 });

// Method to get answer for a specific question
attemptSchema.methods.getAnswerForQuestion = function (questionId) {
    return this.answers.find(a => a.questionId.toString() === questionId.toString());
};

// Method to calculate score
attemptSchema.methods.calculateScore = function () {
    return this.answers.filter(a => a.isCorrect).length;
};

module.exports = mongoose.model('Attempt', attemptSchema);
