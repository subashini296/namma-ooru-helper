import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import categoryRoutes from './routes/categories';
import providerRoutes from './routes/providers';
import bookingRoutes from './routes/bookings';
import reviewRoutes from './routes/reviews';
import messageRoutes from './routes/messages';
import adminRoutes from './routes/admin';
import favoriteRoutes from './routes/favorites';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Server & Socket setup
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/favorites', favoriteRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Namma Ooru Helper API', timestamp: new Date() });
});

// Socket.io Real-Time Event Handling
io.on('connection', (socket) => {
  console.log(`🔌 Client connected to Socket.io: ${socket.id}`);

  // Join a specific booking chat room
  socket.on('join_booking_room', (bookingId: string) => {
    socket.join(`booking_${bookingId}`);
    console.log(`Socket ${socket.id} joined room booking_${bookingId}`);
  });

  // Handle incoming live chat message
  socket.on('send_message', (data: { bookingId: string; senderId: string; content: string; message: any }) => {
    // Broadcast message to room
    io.to(`booking_${data.bookingId}`).emit('receive_message', data.message);
  });

  // Live Booking status change event
  socket.on('update_booking_status', (data: { bookingId: string; status: string; updatedBy: string }) => {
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
