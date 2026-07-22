import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { Role } from '../middleware/auth';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'namma_ooru_super_secret_jwt_key_2026';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['CUSTOMER', 'PROVIDER', 'ADMIN']).default('CUSTOMER'),
  phone: z.string().optional(),
  // Provider fields
  businessName: z.string().optional(),
  bio: z.string().optional(),
  area: z.string().optional(),
  address: z.string().optional(),
  categorySlug: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password required'),
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const body = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email: body.email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(body.name)}`;

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: hashedPassword,
        role: body.role as Role,
        phone: body.phone,
        avatar,
      },
    });

    // If registering as provider, create ProviderProfile
    if (body.role === 'PROVIDER') {
      const category = body.categorySlug
        ? await prisma.serviceCategory.findUnique({ where: { slug: body.categorySlug } })
        : null;

      const profile = await prisma.providerProfile.create({
        data: {
          userId: user.id,
          businessName: body.businessName || body.name,
          bio: body.bio || 'New service provider on Namma Ooru Helper.',
          address: body.address || 'Chennai Central',
          area: body.area || 'T. Nagar',
          city: 'Chennai',
          lat: 13.0827,
          lng: 80.2707,
          isVerified: false, // requires admin approval
          isAvailable: true,
          rating: 5.0,
          reviewCount: 0,
        },
      });

      if (category) {
        await prisma.service.create({
          data: {
            providerProfileId: profile.id,
            categoryId: category.id,
            title: `General ${category.name} Service`,
            description: `Professional ${category.name} assistance and inspection.`,
            price: 350,
            durationEstimate: '1 hour',
          },
        });
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
      include: { providerProfile: true },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        providerProfile: user.providerProfile,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    return res.status(500).json({ error: 'Server error during login' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { providerProfile: { include: { services: { include: { category: true } } } } },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    return res.json({ user: userWithoutPassword });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch current user' });
  }
});

export default router;
