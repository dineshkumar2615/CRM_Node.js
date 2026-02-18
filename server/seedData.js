const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });
const Booking = require('./models/Booking');
const Complaint = require('./models/Complaint');
const User = require('./models/User');
const Resource = require('./models/Resource');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing test data if needed (optional)
        // await Booking.deleteMany({});
        // await Complaint.deleteMany({});

        const users = await User.find({});
        const resources = await Resource.find({});

        if (users.length === 0 || resources.length === 0) {
            console.log('No users or resources found. Please run individual setup first.');
            process.exit(1);
        }

        const findUser = (email) => users.find(u => u.email === email);
        const findRes = (name) => resources.find(r => r.name.toLowerCase().includes(name.toLowerCase()));

        const ksrctAdmin = findUser('admin@ksrct.in');
        const ksrctPrincipal = findUser('principal@ksrct.in');
        const cseHod = findUser('csehod@ksrct.in');
        const cseFac = findUser('csefac1@ksrct.in');
        const cseStu = findUser('csestu1@ksrct.in');

        const itHod = findUser('ithod@ksrct.in');
        const itFac = findUser('itfac1@ksrct.in');
        const itStu = findUser('itstu1@ksrct.in');

        const mainAudi = findRes('Auditorium') || resources[0];
        const seminarHall = findRes('Seminar') || resources[1];
        const cseLab = findRes('Lab') || resources[2];

        const now = new Date();

        const bookings = [
            // Realistic Bookings
            {
                resource: mainAudi._id,
                user: ksrctPrincipal._id,
                purpose: 'Annual Day Celebrations 2026',
                startTime: new Date(now.getTime() + 86400000 * 2), // 2 days from now
                endTime: new Date(now.getTime() + 86400000 * 2 + 14400000),
                description: 'Full college event with guest speakers.',
                status: 'Approved',
                department: 'Administration'
            },
            {
                resource: seminarHall._id,
                user: cseHod._id,
                purpose: 'National Level Symposium - TECH-X 2026',
                startTime: new Date(now.getTime() + 86400000), // tomorrow
                endTime: new Date(now.getTime() + 86400000 + 10800000),
                description: 'Inaugural ceremony for CSE symposium.',
                status: 'Pending Admin',
                department: 'CSE'
            },
            {
                resource: cseLab._id,
                user: cseStu._id,
                purpose: 'Final Year Project Development',
                startTime: new Date(now.getTime() + 3600000), // 1 hour from now
                endTime: new Date(now.getTime() + 10800000),
                description: 'Team project work for campus management system.',
                coordinator: cseFac._id,
                status: 'Pending Faculty',
                department: 'CSE'
            },
            {
                resource: seminarHall._id,
                user: itStu._id,
                purpose: 'Workshops on Cyber Security',
                startTime: new Date(now.getTime() + 7200000),
                endTime: new Date(now.getTime() + 14400000),
                description: 'Student organized guest lecture.',
                coordinator: itFac._id,
                status: 'Pending HOD',
                department: 'IT',
                facultyApprovedBy: itFac._id
            },
            {
                resource: mainAudi._id,
                user: ksrctAdmin._id,
                purpose: 'Placement Drive - Tech Giants Inc',
                startTime: new Date(now.getTime() - 86400000), // yesterday (History)
                endTime: new Date(now.getTime() - 72000000),
                description: 'Campus placement for 2026 batch.',
                status: 'Approved',
                department: 'Placement'
            }
        ];

        const complaints = [
            {
                user: cseStu._id,
                resource: cseLab._id,
                description: 'System number 14 monitor is flickering constantly.',
                status: 'Pending'
            },
            {
                user: itFac._id,
                resource: seminarHall._id,
                description: 'Projector remote is missing from the podium.',
                status: 'Resolved'
            },
            {
                user: cseHod._id,
                resource: mainAudi._id,
                description: 'AC cooling is insufficient in the front rows.',
                status: 'Pending'
            }
        ];

        await Booking.insertMany(bookings);
        console.log('Inserted sample bookings.');

        await Complaint.insertMany(complaints);
        console.log('Inserted sample complaints.');

        console.log('Seeding completed successfully!');
        process.exit(0);

    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
};

seedData();
