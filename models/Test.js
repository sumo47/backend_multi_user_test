const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: [true, 'Question text is required'],
        trim: true
    },
    options: {
        type: [String],
        required: [true, 'Options are required'],
        validate: {
            validator: function (arr) {
                return arr.length === 4;
            },
            message: 'Each question must have exactly 4 options'
        }
    },
    correctOption: {
        type: Number,
        required: [true, 'Correct option is required'],
        min: [0, 'Correct option must be between 0 and 3'],
        max: [3, 'Correct option must be between 0 and 3']
    }
});

const testSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Test title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    creatorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Creator ID is required']
    },
    duration: {
        type: Number,
        required: [true, 'Duration is required'],
        min: [1, 'Duration must be at least 1 minute'],
        max: [180, 'Duration cannot exceed 180 minutes']
    },
    questions: {
        type: [questionSchema],
        required: [true, 'Questions are required'],
        validate: {
            validator: function (arr) {
                return arr.length > 0;
            },
            message: 'Test must have at least one question'
        }
    }
}, {
    timestamps: true
});

// Index for faster creator lookups
testSchema.index({ creatorId: 1 });

module.exports = mongoose.model('Test', testSchema);
