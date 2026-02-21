const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, async(req, res) => {
    try {
        let query = {};

        if (req.query.username) {
            const user = await User.findOne({ username: req.query.username });
            if (user) {
                query.assignedTo = user._id;
            }
        }

        if (req.query.today === 'true') {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date();
            endOfDay.setHours(23, 59, 59, 999);

            query.dueDate = {
                $gte: startOfDay,
                $lte: endOfDay
            };
        }

        if (req.query.status === 'pending') {
            query.status = 'pending';
        } else if (req.query.status === 'completed') {
            query.status = 'completed';
        }

        if (req.query.lastName === 'nguyen') {
            const nguyenUsers = await User.find({
                fullName: { $regex: '^Nguyễn', $options: 'i' }
            });
            const userIds = nguyenUsers.map(u => u._id);
            query.assignedTo = { $in: userIds };
        }

        if (req.user.role === 'normal') {
            query.assignedTo = req.user._id;
        }

        const tasks = await Task.find(query)
            .populate('assignedTo', 'username fullName')
            .populate('createdBy', 'username fullName')
            .populate('completedBy.user', 'username fullName')
            .sort({ createdAt: -1 });

        if (req.xhr || (req.path && req.path.startsWith('/api'))) {

            return res.json(tasks);
        }

        const users = await User.find().select('-password');
        res.render('index', {
            tasks,
            user: req.user,
            users,
            filter: req.query
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/:id', authMiddleware, async(req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignedTo', 'username fullName')
            .populate('createdBy', 'username fullName')
            .populate('completedBy.user', 'username fullName');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (req.user.role === 'normal' &&
            !task.assignedTo.some(u => u._id.toString() === req.user._id.toString())) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/', authMiddleware, async(req, res) => {
    try {
        const { title, description, assignedTo, dueDate } = req.body;

        let assignedUsers = [];
        if (req.user.role === 'normal') {
            assignedUsers = [req.user._id];
        } else {
            assignedUsers = assignedTo || [req.user._id];
        }

        const task = new Task({
            title,
            description,
            assignedTo: assignedUsers,
            createdBy: req.user._id,
            dueDate: dueDate || new Date()
        });

        await task.save();

        await task.populate('assignedTo', 'username fullName');
        await task.populate('createdBy', 'username fullName');

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.patch('/:id/toggle', authMiddleware, async(req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (!task.assignedTo.some(id => id.toString() === req.user._id.toString())) {
            return res.status(403).json({ message: 'You are not assigned to this task' });
        }

        const alreadyCompleted = task.completedBy.some(
            c => c.user.toString() === req.user._id.toString()
        );

        if (alreadyCompleted) {
            task.completedBy = task.completedBy.filter(
                c => c.user.toString() !== req.user._id.toString()
            );
        } else {
            task.completedBy.push({ user: req.user._id });
        }

        await task.save();

        await task.populate('assignedTo', 'username fullName');
        await task.populate('completedBy.user', 'username fullName');

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/admin/users', authMiddleware, adminMiddleware, async(req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.patch('/:id/assign', authMiddleware, adminMiddleware, async(req, res) => {
    try {
        const { userIds } = req.body;
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task.assignedTo = userIds;
        task.completedBy = task.completedBy.filter(c =>
            userIds.includes(c.user.toString())
        );

        await task.save();

        await task.populate('assignedTo', 'username fullName');
        await task.populate('completedBy.user', 'username fullName');

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/:id', authMiddleware, async(req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (req.user.role !== 'admin' &&
            task.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await task.deleteOne();
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;