const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['Venue', 'Hall', 'Lab'], required: true },
    institute: { type: String, required: true },
    capacity: { type: Number },
    description: { type: String },
    img: { type: String } // Image of the venue
}, { timestamps: true });

module.exports = mongoose.model('Resource', ResourceSchema);
