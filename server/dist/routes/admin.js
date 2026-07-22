"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const RoleConst = {
    CUSTOMER: 'CUSTOMER',
    PROVIDER: 'PROVIDER',
    ADMIN: 'ADMIN',
};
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
// Middleware: restrict all routes in this file to ADMIN
router.use(auth_1.authenticateToken, (0, auth_1.requireRole)(['ADMIN']));
// GET /api/admin/stats - Platform Overview Metrics & Chart Data
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
        const totalProviders = await prisma.providerProfile.count();
        const pendingVerifications = await prisma.providerProfile.count({ where: { isVerified: false } });
        const totalBookings = await prisma.booking.count();
        const completedBookings = await prisma.booking.count({ where: { status: BookingStatus.COMPLETED } });
        const totalRevenueAgg = await prisma.booking.aggregate({
            _sum: { totalPrice: true },
            where: { status: BookingStatus.COMPLETED },
        });
        const totalRevenue = totalRevenueAgg._sum.totalPrice || 0;
        // Monthly breakdown data for charts
        const monthlyTrends = [
            { month: 'Jan', bookings: 24, revenue: 14500 },
            { month: 'Feb', bookings: 32, revenue: 19800 },
            { month: 'Mar', bookings: 45, revenue: 27000 },
            { month: 'Apr', bookings: 38, revenue: 22400 },
            { month: 'May', bookings: 54, revenue: 34100 },
            { month: 'Jun', bookings: 68, revenue: 42900 },
            { month: 'Jul', bookings: 85, revenue: 54200 },
        ];
        const categoryDistribution = await prisma.serviceCategory.findMany({
            select: {
                name: true,
                _count: { select: { services: true } },
            },
        });
        return res.json({
            totalUsers,
            totalProviders,
            pendingVerifications,
            totalBookings,
            completedBookings,
            totalRevenue,
            monthlyTrends,
            categoryDistribution,
        });
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch admin stats' });
    }
});
// GET /api/admin/providers/pending - List providers awaiting verification
router.get('/providers/pending', async (req, res) => {
    try {
        const pendingProviders = await prisma.providerProfile.findMany({
            where: { isVerified: false },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true, avatar: true, createdAt: true } },
                services: { include: { category: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return res.json(pendingProviders);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch pending providers' });
    }
});
// PUT /api/admin/providers/:id/verify - Approve or Reject verification
router.put('/providers/:id/verify', async (req, res) => {
    try {
        const { isVerified } = req.body;
        const provider = await prisma.providerProfile.update({
            where: { id: req.params.id },
            data: { isVerified: Boolean(isVerified) },
            include: { user: true },
        });
        await prisma.notification.create({
            data: {
                userId: provider.userId,
                title: isVerified ? 'Account Verified!' : 'Verification Update',
                message: isVerified
                    ? 'Congratulations! Your service provider profile has been verified by Admin.'
                    : 'Your verification status has been updated.',
            },
        });
        return res.json(provider);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to update verification status' });
    }
});
// GET /api/admin/users - Get all registered users
router.get('/users', async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                phone: true,
                avatar: true,
                isSuspended: true,
                createdAt: true,
                providerProfile: { select: { id: true, businessName: true, isVerified: true, rating: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return res.json(users);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch users' });
    }
});
// PUT /api/admin/users/:id/suspend - Toggle user suspension status
router.put('/users/:id/suspend', async (req, res) => {
    try {
        const { isSuspended } = req.body;
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { isSuspended: Boolean(isSuspended) },
        });
        return res.json({ id: user.id, isSuspended: user.isSuspended });
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to update user suspension status' });
    }
});
exports.default = router;
