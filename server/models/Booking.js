const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    purpose: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    forWhom: { type: String }, // e.g., Department, Club
    description: { type: String },
    chiefGuest: String,
    department: String,
    expectedAttendees: { type: Number },
    status: { type: String, enum: ['Pending Faculty', 'Pending HOD', 'Pending Admin', 'Approved', 'Rejected'], default: 'Pending Faculty' },
    coordinator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Faculty coordinator
    facultyApprovedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    hodApprovedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isNudged: { type: Boolean, default: false },
    rejectionReason: { type: String },
    bookedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
