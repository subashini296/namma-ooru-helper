import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

const reviewSchema = z.object({
  bookingId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(3, 'Review comment must be at least 3 characters'),
});

// POST /api/reviews - Add review for completed booking
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { bookingId, rating, comment } = reviewSchema.parse(req.body);

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { provider: { include: { providerProfile: true } } },
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking record not found' });
    }

    if (booking.customerId !== req.user!.id) {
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
        customerId: req.user!.id,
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
  } catch (err: any) {
    if (err instanceof z.ZodError) {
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
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

export default router;
