const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
exports.login = async (req, res) => {
    const { email, password, institute } = req.body;

    // Simple validation
    if (!email || !password || !institute) {
        return res.status(400).json({ msg: 'Please enter all fields including Institute' });
    }

    try {
        // Check for existing user
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'User does not exist' });

        // Validate Institute
        if (user.institute !== institute) {
            return res.status(400).json({ msg: 'User does not belong to this institute' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        // Create token
        const payload = {
            user: {
                id: user.id,
                role: user.role,
                designation: user.designation,
                department: user.department,
                institute: user.institute
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: 3600 },
            (err, token) => {
                if (err) throw err;
                res.json({
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        userId: user.userId,
                        designation: user.designation,
                        department: user.department,
                        institute: user.institute,
                        phone: user.phone,
                        img: user.img
                    }
                });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/auth/user
// @desc    Get user data
// @access  Private
exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        const userObj = user.toObject();
        userObj.id = userObj._id;
        res.json(userObj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
