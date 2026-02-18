const Complaint = require('../models/Complaint');

exports.createComplaint = async (req, res) => {
    const { resource, description } = req.body;
    try {
        const newComplaint = new Complaint({
            user: req.user.id,
            resource,
            description
        });
        const complaint = await newComplaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getComplaints = async (req, res) => {
    try {
        let complaints;
        if (req.user.role === 'Admin' || req.user.role === 'Principal') {
            complaints = await Complaint.find().populate('user', ['name']).populate('resource', ['name']).sort({ createdAt: -1 });
        } else {
            complaints = await Complaint.find({ user: req.user.id }).populate('resource', ['name']).sort({ createdAt: -1 });
        }
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateComplaintStatus = async (req, res) => {
    const { status } = req.body;
    try {
        let complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ msg: 'Complaint not found' });

        if (req.user.role !== 'Admin' && req.user.role !== 'Principal') {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        complaint.status = status;
        await complaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
