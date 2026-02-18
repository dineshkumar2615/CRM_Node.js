const Booking = require('../models/Booking');
const User = require('../models/User');
const Resource = require('../models/Resource');
const { sendNotification } = require('../utils/notifications');

// Priority Map
const priorityMap = {
    'Principal': 1,
    'Director': 2,
    'HOD': 3,
    'Faculty': 4,
    'Student': 5
};

// @route   POST api/bookings
// @desc    Create a booking request
// @access  Private
exports.createBooking = async (req, res) => {
    const { resource, purpose, startTime, endTime, forWhom, description, chiefGuest, coordinator } = req.body;

    try {
        // Check if resource belongs to user's institute
        const resourceDoc = await Resource.findById(resource);
        if (!resourceDoc) {
            return res.status(404).json({ msg: 'Resource not found' });
        }
        if (resourceDoc.institute !== req.user.institute) {
            return res.status(401).json({ msg: 'Unauthorized: Resource belongs to another institute' });
        }

        const start = new Date(startTime);
        const end = new Date(endTime);
        const now = new Date();

        // Lead time validation (30 minutes)
        // Only for roles lower than Admin/Principal
        if (req.user.role !== 'Admin' && req.user.role !== 'Principal') {
            const thirtyMinsFromNow = new Date(now.getTime() + 30 * 60000);
            if (start < thirtyMinsFromNow) {
                return res.status(400).json({ msg: 'Bookings must be made at least 30 minutes in advance' });
            }
        }

        // Validation
        if (start >= end) {
            return res.status(400).json({ msg: 'End time must be after start time' });
        }

        const durationHours = (end - start) / 36e5;
        const userRole = req.user.role;
        const userDesignation = req.user.designation || '';

        // --- Duration Constraints ---

        // 1. Higher than HOD (Principal, Director, Admin) -> Unlimited
        const unlimitedRoles = ['Principal', 'Director', 'Dean', 'Admin'];
        const isUnlimited = unlimitedRoles.includes(userRole) || unlimitedRoles.includes(userDesignation);

        if (!isUnlimited) {
            // 2. HOD -> Max 24 hours
            if (userDesignation === 'HOD') {
                if (durationHours > 24) {
                    return res.status(400).json({ msg: 'HOD can book for max 24 hours per booking' });
                }
            }
            // 3. Faculty -> Max 4 hours
            else if (userRole === 'Faculty') {
                if (durationHours > 4) {
                    return res.status(400).json({ msg: 'Faculty can book for max 4 hours per booking' });
                }
            }
            // 4. Student -> Max 2 hours PER DAY
            else if (userRole === 'Student') {
                // Check single booking duration first
                if (durationHours > 2) {
                    return res.status(400).json({ msg: 'Students can book for max 2 hours per day' });
                }

                // Check total duration for the day
                const startOfDay = new Date(start);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(start);
                endOfDay.setHours(23, 59, 59, 999);

                const todaysBookings = await Booking.find({
                    user: req.user.id,
                    status: { $ne: 'Rejected' },
                    startTime: { $gte: startOfDay, $lte: endOfDay }
                });

                const existingDuration = todaysBookings.reduce((acc, booking) => {
                    const bStart = new Date(booking.startTime);
                    const bEnd = new Date(booking.endTime);
                    return acc + ((bEnd - bStart) / 36e5);
                }, 0);

                if (existingDuration + durationHours > 2) {
                    return res.status(400).json({ msg: `Daily limit exceeded. You have used ${existingDuration.toFixed(1)} hours today.` });
                }
            }
        }

        // Check for overlaps (with 15-min soft overlap at the end)
        const overlappingBooking = await Booking.findOne({
            resource,
            status: { $in: ['Approved'] },
            startTime: { $lt: end },
            endTime: { $gt: new Date(start.getTime() + 15 * 60000) }
        });

        if (overlappingBooking) {
            return res.status(400).json({ msg: 'Resource is already booked (allowing for 15 min transition)' });
        }

        const newBookingData = {
            resource,
            user: req.user.id,
            purpose,
            startTime,
            endTime,
            forWhom,
            description,
            chiefGuest,
            department: req.user.department,
            status: 'Pending Admin' // Default for higher roles
        };

        // Handle Coordinator for Students
        if (userRole === 'Student') {
            if (!coordinator || coordinator === '') {
                return res.status(400).json({ msg: 'Please select a Faculty Coordinator' });
            }
            newBookingData.coordinator = coordinator;
            newBookingData.status = 'Pending Faculty';
        } else if (userRole === 'Faculty') {
            if (userDesignation === 'HOD') {
                newBookingData.status = 'Pending Admin';
            } else {
                newBookingData.status = 'Pending HOD';
            }
        }

        // Auto-approve for Admin/Principal/Director
        if (isUnlimited || userRole === 'Admin') {
            newBookingData.status = 'Approved';
        }

        const newBooking = new Booking(newBookingData);
        const booking = await newBooking.save();

        // Notification logic
        if (booking.status === 'Pending Faculty' && coordinator) {
            await sendNotification(req.app, coordinator, 'New Request', `${req.user.name} requested ${resourceDoc.name}`, 'Booking');
        } else if (booking.status === 'Pending HOD') {
            const hods = await User.find({ role: 'Faculty', designation: 'HOD', department: req.user.department, institute: req.user.institute });
            for (const hod of hods) {
                await sendNotification(req.app, hod._id, 'New Request', `${req.user.name} requested ${resourceDoc.name}`, 'Booking');
            }
        } else if (booking.status === 'Pending Admin') {
            const admins = await User.find({ role: 'Admin', institute: req.user.institute });
            for (const admin of admins) {
                await sendNotification(req.app, admin._id, 'New Request', `${req.user.name} requested ${resourceDoc.name}`, 'Booking');
            }
        }

        res.json(booking);

    } catch (err) {
        console.error(err.message);
        if (err.name === 'CastError') {
            return res.status(400).json({ msg: 'Invalid ID format provided' });
        }
        res.status(500).send('Server Error');
    }
};

// @route   GET api/bookings
// @desc    Get all bookings (Admin/Faculty see relevant?)
// @access  Private
exports.getBookings = async (req, res) => {
    try {
        let bookings;

        // Populate and filter by institute
        // efficient way: find bookings where user is in institute. 
        // But better: since we want to filter by INSTITUTE, and User has institute.
        // We can find Users of this institute first? 
        // Or better: Store institute on Booking? No, normalized.

        // Admin: See all bookings for resources in their institute OR users in their institute.
        // Resources are strictly tied to institute. 
        // So we can find all Resources of institute, then find bookings for those resources.

        const userRole = req.user.role;
        const userDesignation = req.user.designation;
        const institute = req.user.institute;

        if (userRole === 'Admin' || userRole === 'Principal') {
            // Admin and Principal see everything in their institute
            const resources = await Resource.find({ institute }).select('_id');
            const resourceIds = resources.map(r => r._id);

            bookings = await Booking.find({ resource: { $in: resourceIds } })
                .populate('user', ['name', 'email', 'role', 'designation', 'institute'])
                .populate('resource', ['name', 'institute'])
                .populate('coordinator', ['name', 'department'])
                .sort({ createdAt: -1 });

        } else if (userRole === 'Faculty') {
            if (userDesignation === 'HOD') {
                // HOD sees actionable (Pending HOD) + history in their institute
                const resources = await Resource.find({ institute }).select('_id');
                const resourceIds = resources.map(r => r._id);

                bookings = await Booking.find({
                    $or: [
                        { status: 'Pending HOD', department: req.user.department, resource: { $in: resourceIds } },
                        { hodApprovedBy: req.user.id },
                        { status: 'Rejected', department: req.user.department, resource: { $in: resourceIds } }, // HOD can see rejected in their dept
                        { coordinator: req.user.id },
                        { user: req.user.id }
                    ]
                })
                    .populate('user', ['name', 'email', 'institute', 'department'])
                    .populate('resource', ['name', 'institute', 'type'])
                    .populate('coordinator', ['name', 'department'])
                    .sort({ createdAt: -1 });
            } else {
                // Regular Faculty sees their own + what they coordinated
                bookings = await Booking.find({
                    $or: [
                        { user: req.user.id },
                        { coordinator: req.user.id },
                        { facultyApprovedBy: req.user.id }
                    ]
                })
                    .populate('user', ['name', 'email', 'institute', 'department'])
                    .populate('resource', ['name', 'institute', 'type'])
                    .populate('coordinator', ['name', 'department'])
                    .sort({ createdAt: -1 });
            }
        } else {
            // Student sees their own
            bookings = await Booking.find({ user: req.user.id })
                .populate('resource', ['name', 'institute', 'type'])
                .populate('coordinator', ['name', 'department'])
                .sort({ bookedAt: -1 });
        }
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   PUT api/bookings/:id
// @desc    Update booking status (Approve/Reject)
// @access  Private (Admin/Faculty)
exports.updateBookingStatus = async (req, res) => {
    const { status, rejectionReason } = req.body;
    try {
        let booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ msg: 'Booking not found' });

        // Authorization check
        // Faculty can approve/reject Student requests assigned to them
        // Admin can approve/reject any?

        if (req.user.role !== 'Admin' && req.user.role !== 'Faculty') {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        if (status === 'Rejected') {
            booking.status = 'Rejected';
            booking.rejectionReason = rejectionReason || 'No reason provided';
        } else if (status === 'Approved') {
            // Level Transitions
            if (booking.status === 'Pending Faculty') {
                // Only coordinator can approve
                if (booking.coordinator.toString() !== req.user.id) {
                    return res.status(401).json({ msg: 'Only the assigned Faculty Coordinator can approve this step' });
                }
                booking.status = 'Pending HOD';
                booking.facultyApprovedBy = req.user.id;
            } else if (booking.status === 'Pending HOD') {
                // Only HOD can approve
                if (req.user.designation !== 'HOD') {
                    return res.status(401).json({ msg: 'Only HOD can approve this step' });
                }
                booking.status = 'Pending Admin';
                booking.hodApprovedBy = req.user.id;
            } else if (booking.status === 'Pending Admin') {
                // Only Admin can approve
                if (req.user.role !== 'Admin') {
                    return res.status(401).json({ msg: 'Only Admin can provide final approval' });
                }
                booking.status = 'Approved';
            }
        }

        await booking.save();

        // Populate to get resource name for notification
        const populatedBooking = await Booking.findById(booking._id).populate('resource');

        if (status === 'Rejected') {
            await sendNotification(req.app, booking.user, 'Booking Rejected', `Reason: ${rejectionReason}`, 'Booking');
        } else if (status === 'Approved') {
            if (booking.status === 'Approved') {
                await sendNotification(req.app, booking.user, 'Booking Approved!', `Confirmed for ${populatedBooking.resource?.name || 'Venue'}`, 'Booking');
            } else if (booking.status === 'Pending HOD') {
                const hods = await User.find({ role: 'Faculty', designation: 'HOD', department: booking.department, institute: req.user.institute });
                for (const hod of hods) {
                    await sendNotification(req.app, hod._id, 'Action Required', `New HOD approval pending for ${populatedBooking.resource?.name || 'Venue'}`, 'Booking');
                }
            } else if (booking.status === 'Pending Admin') {
                const admins = await User.find({ role: 'Admin', institute: req.user.institute });
                for (const admin of admins) {
                    await sendNotification(req.app, admin._id, 'Action Required', `Final Admin approval pending for ${populatedBooking.resource?.name || 'Venue'}`, 'Booking');
                }
            }
        }

        res.json(booking);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   PUT api/bookings/:id/nudge
// @desc    Nudge a booking (Admin only)
// @access  Private (Admin)
exports.nudgeBooking = async (req, res) => {
    try {
        if (req.user.role !== 'Admin') {
            return res.status(401).json({ msg: 'Only Admin can nudge bookings' });
        }

        let booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ msg: 'Booking not found' });

        booking.isNudged = true;
        await booking.save();

        // Notify levels pending
        if (booking.status === 'Pending Faculty') {
            await sendNotification(req.app, booking.coordinator, 'Urgent: Nudge', `Admin is nudging for your approval on a booking.`, 'Booking');
        } else if (booking.status === 'Pending HOD') {
            const hods = await User.find({ role: 'Faculty', designation: 'HOD', department: booking.department, institute: req.user.institute });
            for (const hod of hods) {
                await sendNotification(req.app, hod._id, 'Urgent: Nudge', `Admin is nudging for HOD approval in your department.`, 'Booking');
            }
        }

        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
