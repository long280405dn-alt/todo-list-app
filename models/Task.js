const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    assignedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    completedBy: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        completedAt: {
            type: Date,
            default: Date.now
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'pending'
    },
    dueDate: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

taskSchema.virtual('isFullyCompleted').get(function() {
    if (!this.assignedTo || !this.completedBy) return false;

    const assignedUserIds = this.assignedTo.map(id => id.toString());
    const completedUserIds = this.completedBy.map(c => c.user.toString());

    return assignedUserIds.every(id => completedUserIds.includes(id));
});

module.exports = mongoose.model('Task', taskSchema);