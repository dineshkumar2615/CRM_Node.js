const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Announcement = require('./models/Announcement');
const Notification = require('./models/Notification');

dotenv.config();

const diagnose = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const userCount = await User.countDocuments();
        console.log('Total Users:', userCount);

        const institutes = await User.distinct('institute');
        console.log('Institutes:', institutes);

        const sampleUser = await User.findOne();
        if (sampleUser) {
            console.log('Sample User:', {
                id: sampleUser._id,
                institute: sampleUser.institute,
                role: sampleUser.role
            });
        }

        const announcements = await Announcement.find().sort({ createdAt: -1 }).limit(5);
        console.log('Recent Announcements:', announcements.map(a => ({
            title: a.title,
            targetRoles: a.targetRoles,
            createdAt: a.createdAt
        })));

        const notifications = await Notification.find().sort({ createdAt: -1 }).limit(10);
        console.log('Recent Notifications:', notifications.map(n => ({
            title: n.title,
            type: n.type,
            user: n.user,
            createdAt: n.createdAt
        })));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

diagnose();
