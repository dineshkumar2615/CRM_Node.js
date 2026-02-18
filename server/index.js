const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketio = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:5174"],
        methods: ["GET", "POST"]
    }
});

const startAutoApproveTask = require('./utils/autoApprove');

// Socket.io logic
io.on('connection', (socket) => {
    socket.on('join', (userId) => {
        socket.join(userId);
    });
});

// Export io to be used in controllers
app.set('io', io);

// Connect Database
connectDB().then(() => {
    // Start background tasks
    startAutoApproveTask();
});

// Init Middleware
app.use(express.json());
app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true
}));

// Define Routes
app.use('/api/users', require('./routes/api/users'));
app.use('/api/auth', require('./routes/api/auth'));
app.use('/api/resources', require('./routes/api/resources'));
app.use('/api/bookings', require('./routes/api/bookings'));
app.use('/api/announcements', require('./routes/api/announcements'));
app.use('/api/complaints', require('./routes/api/complaints'));
app.use('/api/stats', require('./routes/api/stats'));
app.use('/api/notifications', require('./routes/api/notifications'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server started on port ${PORT}`));
