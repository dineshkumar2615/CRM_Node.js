const Notification = require('../models/Notification');

/**
 * Sends a notification to a user both via persistent DB and real-time Socket.io
 * @param {Object} app - Express app instance to get 'io'
 * @param {String} userId - ID of the user to notify
 * @param {String} title - Notification title
 * @param {String} message - Notification message content
 * @param {String} type - Type of notification ('Booking', 'Complaint', 'System')
 */
const sendNotification = async (app, userId, title, message, type = 'Booking') => {
    try {
        console.log(`[Notification] Saving to DB for user ${userId}...`);
        // Save to DB
        const notification = new Notification({
            user: userId,
            title,
            message,
            type
        });
        await notification.save();
        console.log(`[Notification] DB Save Success. ID: ${notification._id}`);

        // Emit via socket
        const io = app.get('io');
        if (io) {
            console.log(`[Notification] Emitting to room ${userId}...`);
            io.to(userId.toString()).emit('notification', {
                ...notification._doc,
                createdAt: notification.createdAt
            });
        } else {
            console.warn('[Notification] Socket.io instance not found on app.');
        }
    } catch (err) {
        console.error('[Notification] Error sending notification:', err.message);
    }
};

module.exports = { sendNotification };
