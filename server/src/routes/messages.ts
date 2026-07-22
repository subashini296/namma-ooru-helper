import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// GET /api/messages/booking/:bookingId - Get chat history for booking
router.get('/booking/:bookingId', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { bookingId } = req.params;

    const messages = await prisma.message.findMany({
      where: { bookingId },
      include: {
        sender: { select: { id: true, name: true, avatar: true, role: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch chat messages' });
  }
});

// POST /api/messages - Send chat message
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { bookingId, receiverId, content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content cannot be empty' });
    }

    const message = await prisma.message.create({
      data: {
        bookingId,
        senderId: req.user!.id,
        receiverId,
        content,
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true, role: true } },
      },
    });

    return res.status(201).json(message);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
