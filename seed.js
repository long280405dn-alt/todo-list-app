// seed-complete.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Task = require('./models/Task');

const seedComplete = async() => {
    console.log('🚀 Starting seed process...');

    try {
        // Kết nối MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Xóa dữ liệu cũ
        await User.deleteMany({});
        await Task.deleteMany({});
        console.log('✅ Cleared old data');

        // Hash password trước
        console.log('\n🔐 Hashing passwords...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);
        console.log('✅ Password hashed');

        // Tạo users
        console.log('\n📝 Creating users...');

        const users = [];

        // Admin
        const admin = new User({
            username: 'admin',
            password: hashedPassword,
            fullName: 'Admin User',
            role: 'admin'
        });
        await admin.save();
        users.push(admin);
        console.log('   ✅ Created admin');

        // User A
        const userA = new User({
            username: 'nguyenvana',
            password: hashedPassword,
            fullName: 'Nguyễn Văn A',
            role: 'normal'
        });
        await userA.save();
        users.push(userA);
        console.log('   ✅ Created nguyenvana');

        // User B
        const userB = new User({
            username: 'nguyenvanb',
            password: hashedPassword,
            fullName: 'Nguyễn Văn B',
            role: 'normal'
        });
        await userB.save();
        users.push(userB);
        console.log('   ✅ Created nguyenvanb');

        // User C
        const userC = new User({
            username: 'tranthic',
            password: hashedPassword,
            fullName: 'Trần Thị C',
            role: 'normal'
        });
        await userC.save();
        users.push(userC);
        console.log('   ✅ Created tranthic');

        console.log(`\n✅ Total users created: ${users.length}`);

        // Kiểm tra password
        console.log('\n🔐 Testing passwords:');
        for (const user of users) {
            const isMatch = await bcrypt.compare('123456', user.password);
            console.log(`   - ${user.username}: ${isMatch ? '✅ OK' : '❌ FAIL'}`);
        }

        // Tạo tasks - KHÔNG dùng middleware
        console.log('\n📋 Creating tasks...');

        // Task 1
        const task1 = new Task({
            title: 'Học Node.js',
            description: 'Hoàn thành tutorial Express',
            assignedTo: [users[1]._id],
            createdBy: users[0]._id,
            dueDate: new Date(),
            status: 'pending',
            completedBy: []
        });
        await task1.save();
        console.log('   ✅ Task 1 created');

        // Task 2
        const task2 = new Task({
            title: 'Làm bài tập MongoDB',
            description: 'Thiết kế schema cho todo app',
            assignedTo: [users[1]._id, users[2]._id],
            createdBy: users[0]._id,
            dueDate: new Date(),
            status: 'pending',
            completedBy: []
        });
        await task2.save();
        console.log('   ✅ Task 2 created');

        // Task 3
        const task3 = new Task({
            title: 'Viết báo cáo',
            description: 'Hoàn thành document cho project',
            assignedTo: [users[2]._id],
            createdBy: users[0]._id,
            dueDate: new Date(Date.now() + 86400000),
            status: 'pending',
            completedBy: []
        });
        await task3.save();
        console.log('   ✅ Task 3 created');

        // Task 4
        const task4 = new Task({
            title: 'Họp nhóm',
            description: 'Discuss project progress',
            assignedTo: [users[1]._id, users[2]._id, users[3]._id],
            createdBy: users[0]._id,
            dueDate: new Date(),
            status: 'pending',
            completedBy: []
        });
        await task4.save();
        console.log('   ✅ Task 4 created');

        // Lấy danh sách tasks
        const tasks = await Task.find();
        console.log(`\n✅ Total tasks created: ${tasks.length}`);

        // Cập nhật completions
        console.log('\n✏️ Updating task completions...');

        // Task 1: A completes
        tasks[0].completedBy.push({ user: users[1]._id });
        await tasks[0].save();

        // Task 2: A completes
        tasks[1].completedBy.push({ user: users[1]._id });
        await tasks[1].save();

        // Cập nhật status thủ công
        tasks[0].status = 'pending'; // Chưa completed vì còn user khác
        tasks[1].status = 'pending';
        await tasks[0].save();
        await tasks[1].save();

        console.log('   ✅ Updated completions');

        // Hiển thị kết quả
        console.log('\n' + '='.repeat(60));
        console.log('🎉🎉🎉 SEED COMPLETED SUCCESSFULLY! 🎉🎉🎉');
        console.log('='.repeat(60));

        const finalUsers = await User.countDocuments();
        const finalTasks = await Task.countDocuments();

        console.log(`\n📊 Database statistics:`);
        console.log(`   - Users: ${finalUsers}`);
        console.log(`   - Tasks: ${finalTasks}`);

        console.log('\n🔑 Login credentials:');
        console.log('   ┌─────────────┬──────────┬──────────┐');
        console.log('   │ Username    │ Password │ Role     │');
        console.log('   ├─────────────┼──────────┼──────────┤');
        console.log('   │ admin       │ 123456   │ admin    │');
        console.log('   │ nguyenvana  │ 123456   │ normal   │');
        console.log('   │ nguyenvanb  │ 123456   │ normal   │');
        console.log('   │ tranthic    │ 123456   │ normal   │');
        console.log('   └─────────────┴──────────┴──────────┘');

        console.log('\n📋 Sample tasks:');
        console.log('   - Học Node.js (assigned to: Nguyễn Văn A)');
        console.log('   - Làm bài tập MongoDB (assigned to: A, B)');
        console.log('   - Viết báo cáo (assigned to: B)');
        console.log('   - Họp nhóm (assigned to: A, B, C)');

        console.log('\n🌐 Access the app: http://localhost:3000/login');
        console.log('='.repeat(60));

    } catch (error) {
        console.error('\n❌ ERROR:', error);
        console.error('Error message:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n📌 Disconnected from MongoDB');
    }
};

// Chạy seed
seedComplete();