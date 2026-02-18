const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    img: { type: String }, // URL or path to image
    role: { type: String, enum: ['Admin', 'Faculty', 'Student', 'Principal'], required: true },
    designation: { type: String }, // For Faculty/Admin, e.g. HOD, Principal, Director
    department: { type: String }, // For Student/Faculty
    institute: { type: String, required: true },
    // events conducted/participated can be derived from bookings
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
