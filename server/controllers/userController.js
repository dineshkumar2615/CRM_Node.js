const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @route   POST api/users
// @desc    Register new user
// @access  Private (Admin only)
exports.createUser = async (req, res) => {
    const { name, email, password, userId, role, designation, department, institute, phone, img } = req.body;

    // Simple validation
    if (!name || !email || !password || !userId || !role || !institute || !phone) {
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    try {
        // Check for existing user
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        user = await User.findOne({ userId });
        if (user) return res.status(400).json({ msg: 'User ID already exists' });

        user = new User({
            name,
            email,
            password,
            userId,
            role,
            designation,
            department,
            institute,
            phone,
            img
        });

        // Create salt & hash
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                userId: user.userId,
                institute: user.institute
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/users
// @desc    Get all users
// @access  Private (Admin/Faculty)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ institute: req.user.institute }).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
