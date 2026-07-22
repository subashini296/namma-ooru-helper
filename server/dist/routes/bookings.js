"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const BookingStatus = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
    ON_THE_WAY: 'ON_THE_WAY',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
};
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
const createBookingSchema = zod_1.z.object({
    providerProfileId: zod_1.z.string(),
    serviceId: zod_1.z.string().optional(),
    serviceTitle: zod_1.z.string().min(2, 'Service title required'),
    date: zod_1.z.string(),
    timeSlot: zod_1.z.string(),
    address: zod_1.z.string().min(5, 'Address is required'),
    issueDescription: zod_1.z.string().optional(),
    totalPrice: zod_1.z.number().positive(),
});
// POST /api/bookings - Create new booking (Customer)
router.post('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const body = createBookingSchema.parse(req.body);
        const providerProfile = await prisma.providerProfile.findUnique({
            where: { id: body.providerProfileId },
            include: { user: true },
        });
        if (!providerProfile) {
            return res.status(404).json({ error: 'Selected provider not found' });
        }
        const booking = await prisma.booking.create({
            data: {
                customerId: req.user.id,
                providerId: providerProfile.userId,
                serviceId: body.serviceId || null,
                serviceTitle: body.serviceTitle,
                date: body.date,
                timeSlot: body.timeSlot,
                address: body.address,
                issueDescription: body.issueDescription,
                totalPrice: body.totalPrice,
                status: 'PENDING',
            },
            include: {
                customer: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                provider: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        avatar: true,
                        providerProfile: { select: { businessName: true, area: true, rating: true } },
                    },
                },
            },
        });
        // Notify provider in DB
        await prisma.notification.create({
            data: {
                userId: providerProfile.userId,
                title: 'New Service Booking Request',
                message: `You have received a new booking request for "${body.serviceTitle}" from ${req.user.name} on ${body.date}.`,
            },
        });
        return res.status(201).json(booking);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: err.errors[0].message });
        }
        console.error('Create booking error:', err);
        return res.status(500).json({ error: 'Failed to create booking' });
    }
});
// GET /api/bookings - Get list of bookings for current user
router.get('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const userRole = req.user.role;
        const userId = req.user.id;
        let where = {};
        if (userRole === 'CUSTOMER') {
            where.customerId = userId;
        }
        else if (userRole === 'PROVIDER') {
            where.providerId = userId;
        }
        const bookings = await prisma.booking.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                customer: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                provider: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        avatar: true,
                        providerProfile: { select: { id: true, businessName: true, area: true, rating: true } },
                    },
                },
                review: true,
            },
        });
        return res.json(bookings);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});
// GET /api/bookings/:id - Single booking details
router.get('/:id', auth_1.authenticateToken, async (req, res) => {
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id },
            include: {
                customer: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                provider: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        avatar: true,
                        providerProfile: { select: { id: true, businessName: true, area: true, rating: true } },
                    },
                },
                review: true,
                messages: {
                    orderBy: { createdAt: 'asc' },
                    include: { sender: { select: { id: true, name: true, avatar: true } } },
                },
            },
        });
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        return res.json(booking);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch booking details' });
    }
});
// PUT /api/bookings/:id/status - Update booking status
router.put('/:id/status', auth_1.authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        if (!Object.values(BookingStatus).includes(status)) {
            return res.status(400).json({ error: 'Invalid booking status' });
        }
        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id },
        });
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        // Verify ownership
        const isCustomer = booking.customerId === req.user.id;
        const isProvider = booking.providerId === req.user.id;
        const isAdmin = req.user.role === 'ADMIN';
        if (!isCustomer && !isProvider && !isAdmin) {
            return res.status(403).json({ error: 'Not authorized to update this booking' });
        }
        const updatedBooking = await prisma.booking.update({
            where: { id: req.params.id },
            data: { status },
            include: {
                customer: { select: { id: true, name: true } },
                provider: { select: { id: true, name: true } },
            },
        });
        // Notify recipient
        const recipientId = isProvider ? booking.customerId : booking.providerId;
        await prisma.notification.create({
            data: {
                userId: recipientId,
                title: 'Booking Status Update',
                message: `Booking for "${booking.serviceTitle}" status changed to ${status}.`,
            },
        });
        return res.json(updatedBooking);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to update booking status' });
    }
});
exports.default = router;
