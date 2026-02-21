const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    fullName: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'normal'],
        default: 'normal'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// TẠM THỜI COMMENT middleware này để seed chạy
// Hash password before saving
// userSchema.pre('save', function(next) {
//   if (!this.isModified('password')) {
//     return next();
//   }

//   console.log('Hashing password for:', this.username);

//   const user = this;

//   bcrypt.genSalt(10, function(err, salt) {
//     if (err) return next(err);

//     bcrypt.hash(user.password, salt, function(err, hash) {
//       if (err) return next(err);

//       user.password = hash;
//       console.log('Password hashed successfully for:', user.username);
//       next();
//     });
//   });
// });

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        console.error('Error comparing password:', error);
        return false;
    }
};

module.exports = mongoose.model('User', userSchema);