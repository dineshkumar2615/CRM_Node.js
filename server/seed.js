const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Resource = require('./models/Resource');
const Booking = require('./models/Booking');
const bcrypt = require('bcryptjs');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

const seedData = async () => {
    try {
        await User.deleteMany({});
        await Resource.deleteMany({});
        await Booking.deleteMany({});

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);

        const departments = ['CSE', 'IT', 'MECH'];
        // New Institute Names and Domains
        const institutes = [
            { name: 'KSRCT', domain: 'ksrct.in', prefix: 'KSRCT' },
            { name: 'KSRCE', domain: 'ksrce.in', prefix: 'KSRCE' }
        ];

        const users = [];

        institutes.forEach((instObj) => {
            const { name: inst, domain, prefix } = instObj;

            // Principal
            users.push({
                userId: `${prefix}_PRIN`, name: `${inst} Principal`, email: `principal@${domain}`,
                password: hashedPassword, role: 'Principal', designation: 'Principal', institute: inst, phone: '1234567801'
            });

            // Admin
            users.push({
                userId: `${prefix}_ADMIN`, name: `${inst} Admin`, email: `admin@${domain}`,
                password: hashedPassword, role: 'Admin', designation: 'Admin', institute: inst, phone: '1234567802'
            });

            // Per Department
            departments.forEach(dept => {
                // 1 HOD
                users.push({
                    userId: `${prefix}_${dept}_HOD`, name: `${dept} HOD (${inst})`, email: `${dept.toLowerCase()}hod@${domain}`,
                    password: hashedPassword, role: 'Faculty', designation: 'HOD', department: dept, institute: inst, phone: '1234567803'
                });

                // 3 Faculty
                for (let i = 1; i <= 3; i++) {
                    users.push({
                        userId: `${prefix}_${dept}_FAC${i}`, name: `Prof. ${dept} ${i} (${inst})`, email: `${dept.toLowerCase()}fac${i}@${domain}`,
                        password: hashedPassword, role: 'Faculty', designation: 'Assistant Professor', department: dept, institute: inst, phone: `123456781${i}`
                    });
                }

                // 3 Students
                for (let i = 1; i <= 3; i++) {
                    users.push({
                        userId: `${prefix}_${dept}_STU${i}`, name: `${dept} Student ${i} (${inst})`, email: `${dept.toLowerCase()}stu${i}@${domain}`,
                        password: hashedPassword, role: 'Student', department: dept, institute: inst, phone: `123456782${i}`
                    });
                }
            });
        });

        await User.insertMany(users);

        // Resources Setup
        const resourceTypes = [
            { name: 'Seminar Hall', type: 'Hall', capacity: 100 },
            { name: 'Auditorium', type: 'Hall', capacity: 300 },
            { name: 'Main Lab', type: 'Lab', capacity: 40 },
            { name: 'Project Room', type: 'Lab', capacity: 20 }
        ];

        const resources = [];
        institutes.forEach(instObj => {
            resourceTypes.forEach(res => {
                resources.push({
                    name: `${instObj.name} ${res.name}`,
                    type: res.type,
                    institute: instObj.name,
                    capacity: res.capacity,
                    description: `Standard ${res.type} for ${instObj.name}`
                });
            });
        });

        await Resource.insertMany(resources);

        console.log("Data Seeded Successfully");
        console.log(`Created ${users.length} users and ${resources.length} resources.`);
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();
