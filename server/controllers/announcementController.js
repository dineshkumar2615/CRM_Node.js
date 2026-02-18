const User = require('../models/User');
const Announcement = require('../models/Announcement');
const { sendNotification } = require('../utils/notifications');

// @route   POST api/announcements
// @desc    Create an announcement
// @access  Admin, Principal
exports.createAnnouncement = async (req, res) => {
    try {
        const { title, content, priority, targetRoles, venue, expiresAt } = req.body;

        const announcement = new Announcement({
            title,
            content,
            priority,
            targetRoles: targetRoles || ['All'],
            venue: venue || null, // Optional venue selection
            author: req.user.id,
            expiresAt
        });

        await announcement.save();

        // Notification logic
        const rolesToNotify = targetRoles || ['All'];
        const institute = req.user.institute ? req.user.institute.trim() : null;
        let userQuery = { institute: institute };

        console.log('DEBUG: Announcement Notification Triggered', {
            title,
            rolesToNotify,
            institute
        });

        if (!rolesToNotify.includes('All')) {
            userQuery.role = { $in: rolesToNotify };
        }

        const users = await User.find(userQuery).select('_id name');
        console.log(`DEBUG: Found ${users.length} matching users to notify.`);

        // Notify each user
        let count = 0;
        for (const targetUser of users) {
            try {
                await sendNotification(
                    req.app,
                    targetUser._id,
                    `Announcement: ${title}`,
                    content,
                    'Announcement'
                );
                count++;
            } catch (notifyErr) {
                console.error(`ERROR: Failed to notify user ${targetUser._id}:`, notifyErr.message);
            }
        }
        console.log(`DEBUG: Successfully sent ${count} notifications.`);

        res.status(201).json(announcement);
    } catch (err) {
        console.error('CRITICAL ERROR in createAnnouncement:', err);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/announcements/active
// @desc    Get announcements for current user
// @access  Protected
exports.getActiveAnnouncements = async (req, res) => {
    try {
        const { role } = req.user;

        // Principals see all announcements by default
        let query = {};
        if (role !== 'Principal' && role !== 'Admin') {
            query = {
                $or: [
                    { targetRoles: 'All' },
                    { targetRoles: role }
                ]
            };
        }

        const announcements = await Announcement.find(query)
            .sort({ createdAt: -1 })
            .populate('author', 'name designation')
            .populate('venue', 'name type institute');

        res.json(announcements);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   DELETE api/announcements/:id
// @desc    Delete an announcement
// @access  Admin, Principal
exports.deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id);

        if (!announcement) {
            return res.status(404).json({ msg: 'Announcement not found' });
        }

        // Only author or Principal can delete (simplified for now to Admin/Principal)
        await announcement.deleteOne();
        res.json({ msg: 'Announcement removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
