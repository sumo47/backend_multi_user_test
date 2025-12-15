const mongoose = require('mongoose');

// Participant sub-schema for tracking user status in session
const participantSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['JOINED', 'READY', 'SUBMITTED'],
        default: 'JOINED'
    },
    joinedAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const testSessionSchema = new mongoose.Schema({
    sessionCode: {
        type: String,
        required: [true, 'Session code is required'],
        unique: true,
        uppercase: true,
        length: 6
    },
    testId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Test',
        required: [true, 'Test ID is required']
    },
    status: {
        type: String,
        enum: ['WAITING', 'ACTIVE', 'COMPLETED'],
        default: 'WAITING'
    },
    participants: [participantSchema],
    startTime: {
        type: Date,
        default: null
    },
    endTime: {
        type: Date,
        default: null
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Indexes for performance
testSessionSchema.index({ sessionCode: 1 });
testSessionSchema.index({ status: 1 });
testSessionSchema.index({ testId: 1 });

// Method to check if all participants are ready
testSessionSchema.methods.areAllParticipantsReady = function () {
    if (this.participants.length === 0) return false;
    return this.participants.every(p => p.status === 'READY' || p.status === 'SUBMITTED');
};

// Method to get participant by user ID
testSessionSchema.methods.getParticipant = function (userId) {
    return this.participants.find(p => p.userId.toString() === userId.toString());
};

module.exports = mongoose.model('TestSession', testSessionSchema);
