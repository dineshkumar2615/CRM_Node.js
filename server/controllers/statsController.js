const Booking = require('../models/Booking');
const Resource = require('../models/Resource');
const User = require('../models/User');
const mongoose = require('mongoose');

// @route   GET api/stats/admin
// @desc    Get dashboard statistics for admin/principal
exports.getAdminStats = async (req, res) => {
    try {
        const institute = req.user.institute;

        // Total Counts
        const totalBookings = await Booking.countDocuments({
            resource: { $in: await Resource.find({ institute }).distinct('_id') }
        });
        const totalUsers = await User.countDocuments({ institute });
        const totalResources = await Resource.countDocuments({ institute });

        // Status Breakdown
        const statusBreakdown = await Booking.aggregate([
            {
                $lookup: {
                    from: 'resources',
                    localField: 'resource',
                    foreignField: '_id',
                    as: 'resourceInfo'
                }
            },
            { $unwind: '$resourceInfo' },
            { $match: { 'resourceInfo.institute': institute } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Venue Utilization (Top 5)
        const venueUtilization = await Booking.aggregate([
            {
                $lookup: {
                    from: 'resources',
                    localField: 'resource',
                    foreignField: '_id',
                    as: 'resourceInfo'
                }
            },
            { $unwind: '$resourceInfo' },
            { $match: { 'resourceInfo.institute': institute, status: 'Approved' } },
            {
                $group: {
                    _id: '$resourceInfo.name',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        // Department Utilization
        const deptUtilization = await Booking.aggregate([
            {
                $lookup: {
                    from: 'resources',
                    localField: 'resource',
                    foreignField: '_id',
                    as: 'resourceInfo'
                }
            },
            { $unwind: '$resourceInfo' },
            { $match: { 'resourceInfo.institute': institute, status: 'Approved' } },
            {
                $group: {
                    _id: '$department',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        res.json({
            totals: {
                bookings: totalBookings,
                users: totalUsers,
                venues: totalResources
            },
            statusBreakdown,
            venueUtilization,
            deptUtilization
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/stats/hod
// @desc    Get dashboard statistics for HOD
exports.getHODStats = async (req, res) => {
    try {
        const { institute, department } = req.user;

        // Department Status Breakdown
        const statusBreakdown = await Booking.aggregate([
            {
                $lookup: {
                    from: 'resources',
                    localField: 'resource',
                    foreignField: '_id',
                    as: 'resourceInfo'
                }
            },
            { $unwind: '$resourceInfo' },
            { $match: { 'resourceInfo.institute': institute, department: department } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Faculty workload (Approvals by faculty)
        const facultyWorkload = await Booking.aggregate([
            {
                $lookup: {
                    from: 'resources',
                    localField: 'resource',
                    foreignField: '_id',
                    as: 'resourceInfo'
                }
            },
            { $unwind: '$resourceInfo' },
            { $match: { 'resourceInfo.institute': institute, department: department } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'facultyApprovedBy',
                    foreignField: '_id',
                    as: 'facultyInfo'
                }
            },
            { $unwind: { path: '$facultyInfo', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$facultyInfo.name',
                    count: { $sum: 1 }
                }
            },
            { $match: { _id: { $ne: null } } }
        ]);

        res.json({
            statusBreakdown,
            facultyWorkload
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/stats/student
// @desc    Get personal statistics for student
exports.getStudentStats = async (req, res) => {
    try {
        const studentId = new mongoose.Types.ObjectId(req.user.id);

        // Total events organized
        const totalEvents = await Booking.countDocuments({ user: studentId });

        // Status breakdown
        const statusBreakdown = await Booking.aggregate([
            { $match: { user: studentId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Most used venues
        const mostUsedVenues = await Booking.aggregate([
            { $match: { user: studentId, status: 'Approved' } },
            {
                $lookup: {
                    from: 'resources',
                    localField: 'resource',
                    foreignField: '_id',
                    as: 'resourceInfo'
                }
            },
            { $unwind: '$resourceInfo' },
            {
                $group: {
                    _id: '$resourceInfo.name',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 3 }
        ]);

        res.json({
            totals: {
                events: totalEvents
            },
            statusBreakdown,
            mostUsedVenues
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
