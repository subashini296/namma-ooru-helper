"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
const reviewSchema = zod_1.z.object({
    bookingId: zod_1.z.string(),
    rating: zod_1.z.number().min(1).max(5),
    comment: zod_1.z.string().min(3, 'Review comment must be at least 3 characters'),
});
// POST /api/reviews - Add review for completed booking
router.post('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const { bookingId, rating, comment } = reviewSchema.parse(req.body);
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { provider: { include: { providerProfile: true } } },
        });
        if (!booking) {
            return res.status(404).json({ error: 'Booking record not found' });
        }
        if (booking.customerId !== req.user.id) {
            return res.status(403).json({ error: 'Only the customer who booked this service can leave a review' });
        }
        if (booking.status !== 'COMPLETED') {
            return res.status(400).json({ error: 'Review can only be submitted for completed services' });
        }
        // Check if review already exists
        const existingReview = await prisma.review.findUnique({
            where: { bookingId },
        });
        if (existingReview) {
            return res.status(400).json({ error: 'You have already submitted a review for this booking' });
        }
        const providerProfile = booking.provider.providerProfile;
        if (!providerProfile) {
            return res.status(400).json({ error: 'Provider profile missing' });
        }
        const review = await prisma.review.create({
            data: {
                bookingId,
                customerId: req.user.id,
                providerProfileId: providerProfile.id,
                rating,
                comment,
            },
            include: {
                customer: { select: { name: true, avatar: true } },
            },
        });
        // Recalculate provider average rating
        const allReviews = await prisma.review.findMany({
            where: { providerProfileId: providerProfile.id },
            select: { rating: true },
        });
        const totalStars = allReviews.reduce((sum, r) => sum + r.rating, 0);
        const newAverage = Math.round((totalStars / allReviews.length) * 10) / 10;
        await prisma.providerProfile.update({
            where: { id: providerProfile.id },
            data: {
                rating: newAverage,
                reviewCount: allReviews.length,
            },
        });
        return res.status(201).json(review);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: err.errors[0].message });
        }
        return res.status(500).json({ error: 'Failed to submit review' });
    }
});
// GET /api/reviews/provider/:providerId
router.get('/provider/:providerId', async (req, res) => {
    try {
        const reviews = await prisma.review.findMany({
            where: {
                OR: [
                    { providerProfileId: req.params.providerId },
                    { providerProfile: { userId: req.params.providerId } },
                ],
            },
            include: {
                customer: { select: { name: true, avatar: true } },
                booking: { select: { serviceTitle: true, date: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return res.json(reviews);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});
exports.default = router;
