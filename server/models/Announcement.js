const mongoose = require('mongoose');

const AnnouncementSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    priority: {
        type: String,
        enum: ['Info', 'Important', 'Critical'],
        default: 'Info'
    },
    targetRoles: [{
        type: String,
        enum: ['Student', 'Faculty', 'All'],
        default: 'All'
    }],
    venue: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: false
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    expiresAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Announcement', AnnouncementSchema);
