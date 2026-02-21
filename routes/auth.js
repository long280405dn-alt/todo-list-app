const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// Register
router.post('/register', async(req, res) => {
    try {
        console.log('========== REGISTER ATTEMPT ==========');
        console.log('Request body:', req.body);
        console.log('Headers:', req.headers);

        const { username, password, fullName, role } = req.body;

        // Validate required fields
        const missingFields = [];
        if (!username) missingFields.push('username');
        if (!password) missingFields.push('password');
        if (!fullName) missingFields.push('fullName');

        if (missingFields.length > 0) {
            console.log('Missing fields:', missingFields);
            return res.status(400).json({
                message: `Missing required fields: ${missingFields.join(', ')}`
            });
        }

        // Check if username exists
        console.log('Checking existing user:', username);
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            console.log('Username already exists:', username);
            return res.status(400).json({ message: 'Username already exists' });
        }

        // Create user
        console.log('Creating new user:', { username, fullName, role });
        const user = new User({
            username,
            password,
            fullName,
            role: role || 'normal'
        });

        await user.save();
        console.log('User saved successfully. ID:', user._id);

        // Create token
        const token = jwt.sign({ userId: user._id, username: user.username },
            process.env.JWT_SECRET, { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: 'lax'
        });

        console.log('Registration successful for:', username);
        console.log('========== REGISTER SUCCESS ==========');

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: user._id,
                username: user.username,
                fullName: user.fullName,
                role: user.role
            }
        });

    } catch (error) {
        console.error('========== REGISTER ERROR ==========');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('=====================================');

        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ message: messages.join(', ') });
        }

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// Login
router.post('/login', async(req, res) => {
    try {
        console.log('========== LOGIN ATTEMPT ==========');
        console.log('Request body:', req.body);

        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const user = await User.findOne({ username });
        if (!user) {
            console.log('User not found:', username);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            console.log('Invalid password for:', username);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user._id, username: user.username },
            process.env.JWT_SECRET, { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: 'lax'
        });

        console.log('Login successful for:', username);
        console.log('========== LOGIN SUCCESS ==========');

        res.json({
            message: 'Login successful',
            user: {
                id: user._id,
                username: user.username,
                fullName: user.fullName,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
});

// Logout
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

// Get current user
router.get('/me', authMiddleware, (req, res) => {
    res.json(req.user);
});

module.exports = router;