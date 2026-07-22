import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.serviceCategory.findMany({
      orderBy: { popularOrder: 'asc' },
      include: {
        _count: {
          select: { services: true },
        },
      },
    });
    return res.json(categories);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST /api/categories (Admin only)
router.post('/', authenticateToken, requireRole(['ADMIN']), async (req: AuthRequest, res) => {
  try {
    const { name, slug, description, iconName, image } = req.body;
    const category = await prisma.serviceCategory.create({
      data: {
        name,
        slug,
        description,
        iconName: iconName || 'Wrench',
        image,
      },
    });
    return res.status(201).json(category);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create category' });
  }
});

export default router;
