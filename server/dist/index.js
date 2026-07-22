"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const categories_1 = __importDefault(require("./routes/categories"));
const providers_1 = __importDefault(require("./routes/providers"));
const bookings_1 = __importDefault(require("./routes/bookings"));
const reviews_1 = __importDefault(require("./routes/reviews"));
const messages_1 = __importDefault(require("./routes/messages"));
const admin_1 = __importDefault(require("./routes/admin"));
const favorites_1 = __importDefault(require("./routes/favorites"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
// Server & Socket setup
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
});
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// API Routes
app.use('/api/auth', auth_1.default);
app.use('/api/categories', categories_1.default);
app.use('/api/providers', providers_1.default);
app.use('/api/bookings', bookings_1.default);
app.use('/api/reviews', reviews_1.default);
app.use('/api/messages', messages_1.default);
app.use('/api/admin', admin_1.default);
app.use('/api/favorites', favorites_1.default);
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Namma Ooru Helper API', timestamp: new Date() });
});
// Socket.io Real-Time Event Handling
io.on('connection', (socket) => {
    console.log(`🔌 Client connected to Socket.io: ${socket.id}`);
    // Join a specific booking chat room
    socket.on('join_booking_room', (bookingId) => {
        socket.join(`booking_${bookingId}`);
        console.log(`Socket ${socket.id} joined room booking_${bookingId}`);
    });
    // Handle incoming live chat message
    socket.on('send_message', (data) => {
        // Broadcast message to room
        io.to(`booking_${data.bookingId}`).emit('receive_message', data.message);
    });
    // Live Booking status change event
    socket.on('update_booking_status', (data) => {
        io.to(`booking_${data.bookingId}`).emit('booking_status_changed', data);
        io.emit('global_notification', {
            type: 'BOOKING_UPDATE',
            bookingId: data.bookingId,
            status: data.status,
        });
    });
    socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
    });
});
// Start listening
server.listen(PORT, () => {
    console.log(`🚀 Namma Ooru Helper Backend running at http://localhost:${PORT}`);
});
