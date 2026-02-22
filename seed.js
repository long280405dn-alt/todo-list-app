require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Task = require('./models/Task');

const seedComplete = async() => {
    console.log('🚀 Starting seed process...');
    
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        await User.deleteMany({});
        await Task.deleteMany({});
        console.log('✅ Cleared old data');

        console.log('\n🔐 Hashing passwords...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);
        console.log('✅ Password hashed');

        console.log('\n📝 Creating users...');
        const users = [];

        // Admin
        const admin = new User({
            username: 'admin',
            password: hashedPassword,
            fullName: 'Trần Văn Hùng',
            role: 'admin'
        });
        await admin.save();
        users.push(admin);
        console.log('   ✅ Created admin');

        // User A
        const userA = new User({
            username: 'thaovy',
            password: hashedPassword,
            fullName: 'Lê Thị Thảo Vy',
            role: 'normal'
        });
        await userA.save();
        users.push(userA);
        console.log('   ✅ Created thaovy');

        // User B
        const userB = new User({
            username: 'minhtri',
            password: hashedPassword,
            fullName: 'Phạm Minh Trí',
            role: 'normal'
        });
        await userB.save();
        users.push(userB);
        console.log('   ✅ Created minhtri');

        // User C
        const userC = new User({
            username: 'baotran',
            password: hashedPassword,
            fullName: 'Nguyễn Bảo Trân',
            role: 'normal'
        });
        await userC.save();
        users.push(userC);
        console.log('   ✅ Created baotran');

        // User D
        const userD = new User({
            username: 'hoanganh',
            password: hashedPassword,
            fullName: 'Vũ Hoàng Anh',
            role: 'normal'
        });
        await userD.save();
        users.push(userD);
        console.log('   ✅ Created hoanganh');

        console.log(`\n✅ Total users created: ${users.length}`);

        console.log('\n🔐 Testing passwords:');
        for (const user of users) {
            const isMatch = await bcrypt.compare('123456', user.password);
            console.log(`   - ${user.username}: ${isMatch ? '✅ OK' : '❌ FAIL'}`);
        }

        console.log('\n📋 Creating tasks...');
        
        // Task 1
        const task1 = new Task({
            title: 'Thiết kế giao diện website bán hàng',
            description: 'Hoàn thành bản thiết kế Figma cho trang chủ',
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
            title: 'Xây dựng API cho module đặt hàng',
            description: 'Viết API CRUD cho giỏ hàng và thanh toán',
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
            title: 'Kiểm thử ứng dụng mobile',
            description: 'Test các chức năng chính và ghi nhận bug',
            assignedTo: [users[2]._id, users[3]._id],
            createdBy: users[0]._id,
            dueDate: new Date(Date.now() + 86400000),
            status: 'pending',
            completedBy: []
        });
        await task3.save();
        console.log('   ✅ Task 3 created');

        // Task 4
        const task4 = new Task({
            title: 'Viết tài liệu hướng dẫn sử dụng',
            description: 'Soạn thảo user manual cho khách hàng',
            assignedTo: [users[3]._id],
            createdBy: users[0]._id,
            dueDate: new Date(),
            status: 'pending',
            completedBy: []
        });
        await task4.save();
        console.log('   ✅ Task 4 created');

        // Task 5
        const task5 = new Task({
            title: 'Tối ưu tốc độ tải trang',
            description: 'Giảm thời gian load xuống dưới 2 giây',
            assignedTo: [users[1]._id, users[4]._id],
            createdBy: users[0]._id,
            dueDate: new Date(Date.now() + 172800000),
            status: 'pending',
            completedBy: []
        });
        await task5.save();
        console.log('   ✅ Task 5 created');

        // Task 6
        const task6 = new Task({
            title: 'Họp review sprint',
            description: 'Tổng kết công việc tuần và lên kế hoạch mới',
            assignedTo: [users[1]._id, users[2]._id, users[3]._id, users[4]._id],
            createdBy: users[0]._id,
            dueDate: new Date(),
            status: 'pending',
            completedBy: []
        });
        await task6.save();
        console.log('   ✅ Task 6 created');

        const tasks = await Task.find();
        console.log(`\n✅ Total tasks created: ${tasks.length}`);

        console.log('\n✏️ Updating task completions...');

        tasks[0].completedBy.push({ user: users[1]._id });
        await tasks[0].save();

        tasks[1].completedBy.push({ user: users[1]._id });
        await tasks[1].save();

        tasks[3].completedBy.push({ user: users[3]._id });
        tasks[3].status = 'completed';
        await tasks[3].save();

        tasks[4].completedBy.push({ user: users[4]._id });
        await tasks[4].save();

        console.log('   ✅ Updated completions');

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
        console.log('   │ thaovy      │ 123456   │ normal   │');
        console.log('   │ minhtri     │ 123456   │ normal   │');
        console.log('   │ baotran     │ 123456   │ normal   │');
        console.log('   │ hoanganh    │ 123456   │ normal   │');
        console.log('   └─────────────┴──────────┴──────────┘');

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

seedComplete();