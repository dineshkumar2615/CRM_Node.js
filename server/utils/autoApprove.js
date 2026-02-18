const Booking = require('../models/Booking');
const User = require('../models/User');

const startAutoApproveTask = () => {
    // Run every minute
    setInterval(async () => {
        try {
            const now = new Date();
            const tenMinutesFromNow = new Date(now.getTime() + 10 * 60000);

            // 1. Find all pending bookings starting within the next 10 minutes
            const pendingBookings = await Booking.find({
                status: { $in: ['Pending Faculty', 'Pending HOD', 'Pending Admin'] },
                startTime: { $lte: tenMinutesFromNow }
            }).populate('user', ['designation', 'role']);

            for (const booking of pendingBookings) {
                const userDesignation = booking.user?.designation || '';
                const isHOD = userDesignation === 'HOD';

                // 2. Conflict Check
                // We find all OTHER pending requests for the same slot
                const conflicts = await Booking.find({
                    _id: { $ne: booking._id },
                    resource: booking.resource,
                    status: { $in: ['Pending Faculty', 'Pending HOD', 'Pending Admin'] },
                    startTime: { $lt: booking.endTime },
                    endTime: { $gt: booking.startTime }
                }).populate('user', ['designation']);

                if (isHOD) {
                    // HOD Priority: Only skip if there's ANOTHER HOD request conflicting
                    const hasHODConflict = conflicts.some(c => c.user?.designation === 'HOD');
                    if (!hasHODConflict) {
                        booking.status = 'Approved';
                        await booking.save();
                        console.log(`[Auto-Approve] HOD Booking ${booking._id} approved (Priority override)`);
                    } else {
                        console.log(`[Auto-Approve] HOD Booking ${booking._id} skipped (Conflicting HOD request found)`);
                    }
                } else {
                    // Faculty/Student: Only approve if there are ZERO conflicts (same as before)
                    if (conflicts.length === 0) {
                        booking.status = 'Approved';
                        await booking.save();
                        console.log(`[Auto-Approve] Booking ${booking._id} approved (Unique request)`);
                    } else {
                        // If there are conflicts, Faculty/Student never auto-approves
                        console.log(`[Auto-Approve] Booking ${booking._id} skipped (Conflicts exist)`);
                    }
                }
            }
        } catch (err) {
            console.error('[Auto-Approve] Error:', err.message);
        }
    }, 60000); // 60 seconds
};

module.exports = startAutoApproveTask;
