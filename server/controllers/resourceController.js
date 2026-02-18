const Resource = require('../models/Resource');
const Booking = require('../models/Booking');

// @route   POST api/resources
// @desc    Create a resource
// @access  Private (Admin only)
exports.createResource = async (req, res) => {
    const { name, type, institute, capacity, description, img } = req.body;

    try {
        const newResource = new Resource({
            name,
            type,
            institute,
            capacity,
            description,
            img
        });

        const resource = await newResource.save();
        res.json(resource);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/resources
// @desc    Get all resources (with optional availability check)
// @access  Public
exports.getAllResources = async (req, res) => {
    try {
        const { startTime, endTime, expectedAttendees } = req.query;
        let resources = await Resource.find({ institute: req.user.institute }).sort({ createdAt: -1 });

        // Filter by capacity if expectedAttendees is provided
        if (expectedAttendees && !isNaN(expectedAttendees)) {
            const attendeeCount = parseInt(expectedAttendees);
            resources = resources.filter(r => r.capacity && r.capacity >= attendeeCount);
        }

        if (startTime && endTime) {
            const start = new Date(startTime);
            const end = new Date(endTime);

            // Find all approved bookings for this institute in the overlap range
            const bookings = await Booking.find({
                status: 'Approved',
                startTime: { $lt: end },
                endTime: { $gt: new Date(start.getTime() + 15 * 60000) }
            });

            // Map resources to include isBooked flag and bookedUntil time
            resources = resources.map(resource => {
                const conflict = bookings.find(b => b.resource.toString() === resource._id.toString());
                const isBooked = !!conflict;
                return {
                    ...resource.toObject(),
                    isBooked,
                    bookedUntil: conflict ? conflict.endTime : null
                };
            });
        }

        res.json(resources);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET api/resources/:id
// @desc    Get resource by ID
// @access  Public
exports.getResourceById = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) {
            return res.status(404).json({ msg: 'Resource not found' });
        }
        res.json(resource);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Resource not found' });
        }
        res.status(500).send('Server Error');
    }
};
