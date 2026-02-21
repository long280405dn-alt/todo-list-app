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

// Virtual for checking if task is fully completed
taskSchema.virtual('isFullyCompleted').get(function() {
    if (!this.assignedTo || !this.completedBy) return false;

    const assignedUserIds = this.assignedTo.map(id => id.toString());
    const completedUserIds = this.completedBy.map(c => c.user.toString());

    // Check if all assigned users have completed the task
    return assignedUserIds.every(id => completedUserIds.includes(id));
});

// TẠM THỜI COMMENT middleware này để seed chạy
// Middleware to update status when all users complete
// taskSchema.pre('save', function(next) {
//   try {
//     if (this.isFullyCompleted) {
//       this.status = 'completed';
//       if (!this.completedAt) {
//         this.completedAt = new Date();
//       }
//     } else {
//       this.status = 'pending';
//       this.completedAt = null;
//     }
//     next();
//   } catch (error) {
//     next(error);
//   }
// });

module.exports = mongoose.model('Task', taskSchema);